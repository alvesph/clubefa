// Executed by the isolated bootstrap job only. No administrative user in the running service.
const {randomBytes}=require('node:crypto');
const fs=require('node:fs');
const password=randomBytes(24).toString('base64url');
const origin='https://app.localhost:8443';
const realm={
  realm:'clubefa',enabled:true,displayName:'ClubeFã',sslRequired:'all',
  loginTheme:'clubefa',internationalizationEnabled:true,supportedLocales:['pt-BR'],defaultLocale:'pt-BR',
  registrationAllowed:false,resetPasswordAllowed:false,verifyEmail:true,editUsernameAllowed:false,
  rememberMe:false,bruteForceProtected:true,failureFactor:5,waitIncrementSeconds:60,maxFailureWaitSeconds:900,
  accessTokenLifespan:300,ssoSessionIdleTimeout:1800,ssoSessionMaxLifespan:43200,
  clientSessionIdleTimeout:1800,clientSessionMaxLifespan:43200,revokeRefreshToken:true,refreshTokenMaxReuse:0,
  otpPolicyType:'totp',otpPolicyAlgorithm:'HmacSHA1',otpPolicyDigits:6,otpPolicyPeriod:30,otpPolicyLookAheadWindow:1,
  smtpServer:{host:'smtp',port:'1025',from:'lab@example.invalid',auth:'false',ssl:'false'},
  clients:[{clientId:'clubefa-web',enabled:true,protocol:'openid-connect',publicClient:false,
    secret:process.env.CLIENT_SECRET,clientAuthenticatorType:'client-secret',
    standardFlowEnabled:true,implicitFlowEnabled:false,directAccessGrantsEnabled:false,
    serviceAccountsEnabled:false,fullScopeAllowed:false,redirectUris:[origin+'/auth/callback'],webOrigins:[],
    protocolMappers:[{name:'BFF audience',protocol:'openid-connect',protocolMapper:'oidc-audience-mapper',
      config:{'included.client.audience':'clubefa-web','id.token.claim':'false','access.token.claim':'true','introspection.token.claim':'true'}}],
    defaultClientScopes:['profile','email','basic'],optionalClientScopes:[],
    attributes:{'pkce.code.challenge.method':'S256','post.logout.redirect.uris':origin+'/signed-out',
      'backchannel.logout.url':'http://api:3001/api/v1/auth/backchannel-logout','backchannel.logout.session.required':'true'}}],
  users:[{id:'ba9b1da4-ff85-46e5-950e-33dca367a411',username:'torcedor-lab',enabled:true,
    firstName:'Conta',lastName:'Fictícia',email:'torcedor@example.invalid',emailVerified:true,
    credentials:[{type:'password',value:password,temporary:false}]}]
};
// Synthetic second-factor challenge only. This identity has no application privileges.
const otp=randomBytes(24).toString('hex');
const second=randomBytes(24).toString('base64url');
realm.users.push({...realm.users[0],id:'ba9b1da4-ff85-46e5-950e-33dca367a413',
  username:'fator-lab',email:'fator@example.invalid',emailVerified:false,totp:true,
  credentials:[{type:'password',value:second,temporary:false},
    {type:'otp',userLabel:'Teste',secretData:JSON.stringify({value:otp}),
      credentialData:JSON.stringify({subType:'totp',digits:6,counter:0,period:30,algorithm:'HmacSHA1'})}]});
if(!process.env.CLIENT_SECRET)throw Error('missing secret');
fs.writeFileSync('/out/fator.json',JSON.stringify({user:'fator-lab',password:second,otp}),{flag:'wx',mode:0o600});
fs.writeFileSync('/out/acesso.txt','torcedor-lab\n'+password+'\n',{flag:'wx',mode:0o600});
fs.writeFileSync('/out/import/clubefa-realm.json',JSON.stringify(realm),{flag:'wx',mode:0o644});
