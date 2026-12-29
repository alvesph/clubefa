package clubefa;

import java.nio.charset.StandardCharsets;
import java.security.*;
import java.util.*;
import org.keycloak.Config;
import org.keycloak.authentication.*;
import org.keycloak.email.*;
import org.keycloak.models.*;
import org.keycloak.provider.ProviderConfigProperty;

public final class FanRegistration implements AuthenticatorFactory, Authenticator {
    private static final SecureRandom RANDOM = new SecureRandom();
    private static final int TTL = 900;
    private static final Set<String> RESERVED = Set.of("admin","api","auth","login","logout","signup",
        "register","clubefa","www","app","assets","static","explorar","jogos","perfil","meu_clube",
        "suporte","support","oficial","official","root","cadastro","legal","privacidade","staff","moderador");
    public String getId(){return "clubefa-registration";}
    public String getDisplayType(){return "ClubeFã synthetic registration";}
    public String getReferenceCategory(){return null;}
    public String getHelpText(){return getDisplayType();}
    public boolean isConfigurable(){return false;}
    public boolean isUserSetupAllowed(){return false;}
    public AuthenticationExecutionModel.Requirement[] getRequirementChoices(){return new AuthenticationExecutionModel.Requirement[]{AuthenticationExecutionModel.Requirement.REQUIRED};}
    public List<ProviderConfigProperty> getConfigProperties(){return List.of();}
    public Authenticator create(KeycloakSession session){return this;}
    public void init(Config.Scope scope){}
    public void postInit(KeycloakSessionFactory factory){}
    public void close(){}
    public boolean requiresUser(){return false;}
    public boolean configuredFor(KeycloakSession s,RealmModel r,UserModel u){return false;}
    public void setRequiredActions(KeycloakSession s,RealmModel r,UserModel u){}

    private static String hash(String value){
        try{return HexFormat.of().formatHex(MessageDigest.getInstance("SHA-256").digest(value.getBytes(StandardCharsets.UTF_8)));}
        catch(NoSuchAlgorithmException e){throw new IllegalStateException();}
    }
    private static boolean allowed(AuthenticationFlowContext c){
        return "1".equals(System.getenv("CF_SYNTHETIC_REGISTRATION")) && c.getRealm().isRegistrationAllowed()
            && "clubefa".equals(c.getRealm().getName()) && "clubefa-web".equals(c.getAuthenticationSession().getClient().getClientId())
            && "smtp".equals(c.getRealm().getSmtpConfig().get("host"))
            && c.getRealm().getPasswordPolicy().getPolicies().contains("clubefaIdentity");
    }
    private static void form(AuthenticationFlowContext c,String step,boolean invalid){
        String csrf=UUID.randomUUID().toString();
        c.getAuthenticationSession().setAuthNote("cf.csrf",csrf);
        c.challenge(c.form().setAttribute("cfCsrf",csrf).setAttribute("step",step).setAttribute("invalid",invalid).createForm("fan.ftl"));
    }
    private static String value(AuthenticationFlowContext c,String key){
        var values=c.getHttpRequest().getDecodedFormParameters().get(key);
        return values!=null&&values.size()==1?values.get(0).strip():"";
    }
    public void authenticate(AuthenticationFlowContext c){
        if(!allowed(c)){c.failure(AuthenticationFlowError.ACCESS_DENIED);return;}
        var session=c.getAuthenticationSession();
        form(c,session.getAuthNote("cf.proof")!=null?"profile":session.getAuthNote("cf.challenge")!=null?"code":"email",false);
    }
    public void action(AuthenticationFlowContext c){
        if(!allowed(c)){c.failure(AuthenticationFlowError.ACCESS_DENIED);return;}
        var headers=c.getHttpRequest().getHttpHeaders();
        String origin=headers.getHeaderString("Origin");
        if(!"same-origin".equals(headers.getHeaderString("Sec-Fetch-Site"))
            || !("https://id.localhost:8443".equals(origin)||"null".equals(origin))
            || !value(c,"csrf").equals(c.getAuthenticationSession().getAuthNote("cf.csrf"))){
            c.failure(AuthenticationFlowError.ACCESS_DENIED);return;
        }
        var s=c.getAuthenticationSession();
        var once=c.getSession().singleUseObjects();
        String email=s.getAuthNote("cf.email"),challenge=s.getAuthNote("cf.challenge"),proof=s.getAuthNote("cf.proof");
        String binding=s.getParentSession().getId()+":"+s.getTabId()+":";
        if(proof!=null){
            String handle=value(c,"username"),name=value(c,"firstName");
            if(!handle.matches("[A-Za-z0-9_]{3,24}") || RESERVED.contains(handle.toLowerCase(Locale.ROOT))
                || name.isBlank() || name.codePointCount(0,name.length())>80 || name.codePoints().anyMatch(Character::isISOControl)){
                form(c,"profile",true);return;
            }
            handle=handle.toLowerCase(Locale.ROOT);
            if(c.getSession().users().getUserByUsername(c.getRealm(),handle)!=null){form(c,"profile",true);return;}
            if(once.remove(proof)==null){c.failure(AuthenticationFlowError.EXPIRED_CODE);return;}
            if(c.getSession().users().getUserByEmail(c.getRealm(),email)!=null){form(c,"existing",false);return;}
            var user=c.getSession().users().addUser(c.getRealm(),handle);
            user.setFirstName(name);
            user.setEmail(email);
            user.setEmailVerified(true);
            user.setEnabled(true);
            user.addRequiredAction(UserModel.RequiredAction.UPDATE_PASSWORD);
            s.setUserSessionNote("cf_enrollment",s.getClientNote("nonce"));
            c.setUser(user);
            c.success();return;
        }
        if(challenge==null || "resend".equals(value(c,"operation"))){
            if(challenge==null)email=value(c,"email").toLowerCase(Locale.ROOT);
            if(!email.matches("[a-z0-9_]{1,64}@example[.]invalid")){form(c,"email",true);return;}
            String address=hash(email);
            String source="cf.source."+hash(c.getConnection().getRemoteAddr())+".";
            boolean available=false;
            for(int slot=0;slot<40;slot++){
                if(once.putIfAbsent(source+slot,60)){available=true;break;}
            }
            if(available && once.putIfAbsent("cf.cooldown."+address,60)){
                byte[] bytes=new byte[16];RANDOM.nextBytes(bytes);
                String code=HexFormat.of().formatHex(bytes);
                String key="cf.register."+hash(binding+email+":"+code);
                if(challenge!=null)once.remove(challenge);
                once.put(key,TTL,Map.of("purpose","registration"));
                s.setAuthNote("cf.email",email);
                s.setAuthNote("cf.challenge",key);
                try{
                    c.getSession().getProvider(EmailSenderProvider.class).send(c.getRealm().getSmtpConfig(),email,
                        "ClubeFã · Cadastro / Registration","ClubeFã · 15 min\n"+code,null);
                }catch(EmailException e){once.remove(key);}
            }else if(challenge==null){
                s.setAuthNote("cf.email",email);
                s.setAuthNote("cf.challenge","cf.none."+UUID.randomUUID());
            }
            form(c,"code",false);return;
        }
        String code=value(c,"code");
        String key="cf.register."+hash(binding+email+":"+code);
        if(!code.matches("[a-f0-9]{32}") || !key.equals(challenge) || once.remove(key)==null){
            form(c,"code",true);return;
        }
        if(c.getSession().users().getUserByEmail(c.getRealm(),email)!=null){
            form(c,"existing",false);return;
        }
        String ticket="cf.profile."+UUID.randomUUID();
        once.put(ticket,TTL,Map.of("purpose","profile"));
        s.setAuthNote("cf.proof",ticket);
        form(c,"profile",false);
    }
}
