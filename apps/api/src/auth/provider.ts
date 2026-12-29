import * as oidc from 'openid-client';
import {createRemoteJWKSet,jwtVerify} from 'jose';
import {origin,issuer,clientId,random,sessionStart} from './security.js';

const protocol=issuer+'/protocol/openid-connect/';
const callback=origin+'/auth/callback';
export type Tokens={access:string;refresh:string;until:number};
export class Provider {
  private config?:oidc.Configuration;
  private readonly keys=createRemoteJWKSet(new URL(protocol+'certs'),{timeoutDuration:4000});
  private async get(){
    if(this.config)return this.config;
    const secret=process.env.CLIENT_SECRET;
    if(!secret)throw Error('oidc_unconfigured');
    const config=await oidc.discovery(new URL(issuer),clientId,
      {client_secret:secret,id_token_signed_response_alg:'RS256'},
      oidc.ClientSecretBasic(secret),{timeout:5,execute:[oidc.enableNonRepudiationChecks]});
    const m=config.serverMetadata();
    if(m.issuer!==issuer || m.jwks_uri!==protocol+'certs' || m.authorization_endpoint!==protocol+'auth'
      || m.token_endpoint!==protocol+'token' || m.introspection_endpoint!==protocol+'token/introspect'
      || m.end_session_endpoint!==protocol+'logout') throw Error('invalid_discovery');
    config.timeout=5;
    this.config=config;
    return config;
  }
  async start(theme:'light'|'dark',locale:'pt-BR'|'en-US'='pt-BR',registration=false){
    const config=await this.get();
    const verifier=oidc.randomPKCECodeVerifier(),nonce=random(),state=random();
    const target=oidc.buildAuthorizationUrl(config,{
      redirect_uri:callback,scope:'openid profile email',response_type:'code',state,nonce,
      code_challenge_method:'S256',code_challenge:await oidc.calculatePKCECodeChallenge(verifier),
      cf_theme:theme,ui_locales:locale,prompt:registration?'create':'login',max_age:'0',
    });
    return {target:target.href,pending:{verifier,nonce,state,registration}};
  }
  private tokens(response:oidc.TokenEndpointResponse):Tokens{
    if(!response.refresh_token || !response.access_token || response.token_type.toLowerCase()!=='bearer'
      || !response.expires_in || response.expires_in>300)throw Error('invalid_tokens');
    return {access:response.access_token,refresh:response.refresh_token,until:Date.now()+response.expires_in*1000};
  }
  async finish(params:URLSearchParams,pending:{state:string;nonce:string;verifier:string;registration?:boolean}){
    if(params.get('iss')!==issuer || params.get('state')!==pending.state || !params.get('code')
      || [...params.keys()].some(k=>params.getAll(k).length!==1))throw Error('bad_callback');
    const response=await oidc.authorizationCodeGrant(await this.get(),new URL(callback+'?'+params),{
      pkceCodeVerifier:pending.verifier,expectedNonce:pending.nonce,expectedState:pending.state,idTokenExpected:true,
    });
    const claims=response.claims();
    if(!claims || claims.iss!==issuer || claims.aud!==clientId || claims.azp!==clientId ||
      claims.email_verified!==true || typeof claims.sid!=='string' || !claims.sid || !claims.sub ||
      claims.iat>Date.now()/1000+30 || claims.exp<=Date.now()/1000)throw Error('identity_not_verified');
    let enrollment;
    if(pending.registration){
      if(claims.cf_enrollment!==true || claims.cf_remember!==false ||
         typeof claims.email!=='string' || !/^[a-z0-9_]{1,64}@example[.]invalid$/.test(claims.email) ||
         typeof claims.cf_handle!=='string' || !/^[a-z0-9_]{3,24}$/.test(claims.cf_handle) ||
         typeof claims.cf_display!=='string' || !claims.cf_display.trim() || [...claims.cf_display].length>80)
        throw Error('invalid_enrollment');
      enrollment={handle:claims.cf_handle,display:claims.cf_display};
    }
    return {enrollment,...sessionStart(claims,Math.floor(Date.now()/1000)),tokens:this.tokens(response),subject:claims.sub,sid:claims.sid};
  }
  async active(tokens:Tokens,subject:string,sid:string,persistent:boolean){
    const data=await oidc.tokenIntrospection(await this.get(),tokens.access);
    return data.active===true && data.iss===issuer && data.client_id===clientId &&
      (data.aud===clientId || (Array.isArray(data.aud) && data.aud.includes(clientId))) &&
      (persistent?data.cf_remember===true:data.cf_remember===false||data.cf_remember===undefined) &&
      data.sub===subject && data.sid===sid && typeof data.exp==='number' && data.exp>Date.now()/1000;
  }
  async refresh(tokens:Tokens){
    const next=this.tokens(await oidc.refreshTokenGrant(await this.get(),tokens.refresh));
    if(next.refresh===tokens.refresh)throw Error('refresh_not_rotated');
    return next;
  }
  async logout(tokens:Tokens){
    const result=await fetch(protocol+'logout',{method:'POST',redirect:'error',signal:AbortSignal.timeout(5000),
      headers:{Authorization:'Basic '+Buffer.from(clientId+':'+process.env.CLIENT_SECRET).toString('base64')},
      body:new URLSearchParams({refresh_token:tokens.refresh})});
    if(!result.ok)throw Error('logout_failed');
  }
  async logoutClaims(token:string){
    const {payload}=await jwtVerify(token,this.keys,{issuer,audience:clientId,algorithms:['RS256'],
      maxTokenAge:'5m',requiredClaims:['iat','jti','events']});
    const events=payload.events as Record<string,unknown>;
    const event=events?.['http://schemas.openid.net/event/backchannel-logout'];
    if(!event || typeof event!=='object' || Array.isArray(event) || 'nonce' in payload ||
      typeof payload.jti!=='string' || !payload.jti ||
      !(typeof payload.sid==='string' && payload.sid || typeof payload.sub==='string' && payload.sub))throw Error('bad_logout');
    return payload;
  }
}
