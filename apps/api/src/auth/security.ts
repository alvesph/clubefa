import {randomBytes,createHash,createHmac,createCipheriv,createDecipheriv} from 'node:crypto';

export const origin='https://app.localhost:8443';
export const issuer='https://id.localhost:8443/realms/clubefa';
export const clientId='clubefa-web';
export const random=()=>randomBytes(32).toString('base64url');
export const digest=(value:string)=>createHash('sha256').update(value).digest('hex');

export function sessionVault(secret:string){
  if(!/^[a-f0-9]{64}$/.test(secret)) throw Error('invalid_vault_key');
  const key=Buffer.from(secret,'hex');
  return {
    csrf:(cookie:string)=>createHmac('sha256',key).update('csrf:'+cookie).digest('base64url'),
    seal(value:unknown,context:string){
      const nonce=randomBytes(12);
      const cipher=createCipheriv('aes-256-gcm',key,nonce);
      cipher.setAAD(Buffer.from(context));
      const bytes=Buffer.concat([cipher.update(JSON.stringify(value)),cipher.final()]);
      return Buffer.concat([nonce,cipher.getAuthTag(),bytes]).toString('base64url');
    },
    open(value:string,context:string){
      const data=Buffer.from(value,'base64url');
      const cipher=createDecipheriv('aes-256-gcm',key,data.subarray(0,12));
      cipher.setAAD(Buffer.from(context));
      cipher.setAuthTag(data.subarray(12,28));
      return JSON.parse(Buffer.concat([cipher.update(data.subarray(28)),cipher.final()]).toString());
    },
  };
}

export const ttl={normal:{idle:1800,absolute:43200},privileged:{idle:600,absolute:7200},stepUp:300} as const;
export function validWindow(start:number,last:number,now:number,level:keyof typeof ttl & ('normal'|'privileged')){
  return start<=last && last<=now && now-start<ttl[level].absolute && now-last<ttl[level].idle;
}
