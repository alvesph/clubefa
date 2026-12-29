package clubefa;

import java.util.List;
import org.keycloak.models.*;
import org.keycloak.protocol.oidc.mappers.*;
import org.keycloak.provider.ProviderConfigProperty;
import org.keycloak.representations.IDToken;

public final class RememberMapper extends AbstractOIDCProtocolMapper
        implements OIDCIDTokenMapper, OIDCAccessTokenMapper, TokenIntrospectionTokenMapper {
    public String getId() { return "clubefa-remember"; }
    public String getDisplayCategory() { return "ClubeFã"; }
    public String getDisplayType() { return "Authenticated session mode"; }
    public String getHelpText() { return "Keycloak session choice for the ClubeFã web client."; }
    public List<ProviderConfigProperty> getConfigProperties() { return List.of(); }

    @Override
    protected void setClaim(IDToken token, ProtocolMapperModel model, UserSessionModel session,
                            KeycloakSession kc, ClientSessionContext context) {
        if (session != null && context != null && "clubefa".equals(session.getRealm().getName())
                && "clubefa-web".equals(context.getClientSession().getClient().getClientId())) {
            String enrollment=session.getNote("cf_enrollment");
            if(enrollment!=null && enrollment.equals(token.getNonce())){
                token.getOtherClaims().put("cf_enrollment",true);
                token.getOtherClaims().put("cf_handle",session.getUser().getUsername());
                token.getOtherClaims().put("cf_display",session.getUser().getFirstName());
            }
            token.getOtherClaims().put("cf_started", session.getStarted());
            token.getOtherClaims().put("cf_remember", session.isRememberMe());
        }
    }
}
