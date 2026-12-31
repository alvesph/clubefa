import {Injectable, type OnModuleDestroy} from '@nestjs/common';
import {setTimeout as delay} from 'node:timers/promises';
import {Pool} from 'pg';
import {IdentityRepository} from '../identity/identity.repository.js';
import {Provider, type Tokens} from './provider.js';
import {digest,issuer,random,sessionVault,ttl,validWindow} from './security.js';

const absolute="make_interval(secs=>CASE WHEN persistent THEN "+ttl.persistent.absolute+" ELSE "+ttl.normal.absolute+" END)";
const idle="make_interval(secs=>CASE WHEN persistent THEN "+ttl.persistent.idle+" ELSE "+ttl.normal.idle+" END)";

@Injectable()
export class Sessions implements OnModuleDestroy {
  private readonly db=new Pool({
    connectionString:process.env.SESSION_DATABASE_URL,max:4,connectionTimeoutMillis:2500,query_timeout:3000,
    async onConnect(client){
      const result=await client.query(`SELECT 1 FROM pg_roles WHERE rolname=current_user AND rolname='clubefa_bff'
        AND NOT (rolsuper OR rolbypassrls OR rolcreatedb OR rolcreaterole)
        AND NOT pg_has_role('clubefa_migrator','MEMBER')
        AND NOT has_schema_privilege('auth_session','CREATE')`);
      if(!result.rowCount)throw Error('unsafe_role');
    },
  });
  private readonly vault=sessionVault(process.env.VAULT_KEY??'');
  constructor(private readonly accounts:IdentityRepository,private readonly provider:Provider){
    if(!process.env.SESSION_DATABASE_URL || !process.env.CLIENT_SECRET)throw Error('missing_configuration');
    this.db.on('error',()=>process.stderr.write('session_pool_error\n'));
  }
  async onModuleDestroy(){await this.db.end();}
  csrf(key:string){return this.vault.csrf(key);}
  async limit(bucket:string,maximum:number){
    const result=await this.db.query(`INSERT INTO auth_session.limits AS l VALUES ($1,1,now()+interval '10 minutes')
      ON CONFLICT(hash) DO UPDATE SET hits=CASE WHEN l.expires<=now() THEN 1 ELSE l.hits+1 END,
      expires=CASE WHEN l.expires<=now() THEN excluded.expires ELSE l.expires END RETURNING hits`,[this.csrf('limit:'+bucket)]);
    return result.rows[0].hits<=maximum;
  }
  async begin(theme:'light'|'dark',locale:'pt-BR'|'en-US'='pt-BR',registration=false){
    const key=random(),hash=digest(key);
    const {target,pending}=await this.provider.start(theme,locale,registration);
    await this.db.query('DELETE FROM auth_session.pending WHERE expires<=now(); DELETE FROM auth_session.replay WHERE expires<=now(); DELETE FROM auth_session.limits WHERE expires<=now()');
    await this.db.query(`UPDATE auth_session.sessions SET revoked=now(),sealed=NULL WHERE revoked IS NULL
      AND (issued<=now()-${absolute} OR touched<=now()-${idle})`);
    await this.db.query("INSERT INTO auth_session.pending VALUES ($1,$2,now()+make_interval(secs=>$3))",[hash,this.vault.seal(pending,hash),registration?900:300]);
    return {target,key};
  }
  private async account(subject:string){
    const account=await this.accounts.findByExternalIdentity(issuer,subject);
    if(account?.status!=='active')return null;
    return account.id;
  }
  async login(key:string,params:URLSearchParams){
    const handle=digest(key);
    const pending=await this.db.query('DELETE FROM auth_session.pending WHERE hash=$1 RETURNING sealed, expires>now() AS valid',[handle]);
    if(!pending.rows[0]?.valid)throw Error('invalid_attempt');
    const {tokens,sid,subject,persistent,issued,enrollment}=await this.provider.finish(params,this.vault.open(pending.rows[0].sealed,handle));
    if(!await this.provider.active(tokens,subject,sid,persistent))throw Error('inactive');
    if(enrollment){
      if(process.env.CF_SYNTHETIC_REGISTRATION!=='1'||persistent)throw Error('denied');
      await this.db.query('SELECT auth_session.enroll($1,$2,$3,$4)',[issuer,subject,enrollment.handle,enrollment.display]);
    }
    const id=await this.account(subject);
    if(!id)throw Error('denied');
    const cookie=random(),hash=digest(cookie);
    if(persistent&&process.env.CF_REMEMBER_LAB!=='1')throw Error('denied');
    const stored=await this.db.query(`INSERT INTO auth_session.sessions(hash,account,issuer,subject,sid,sealed,persistent,issued)
      SELECT $1,$2,$3,$4,$5,$6,$7,least(to_timestamp($8),now())
      WHERE to_timestamp($8)>now()-make_interval(secs=>$9)
      RETURNING floor(extract(epoch FROM issued+${absolute}-now()))::int AS remaining`,
      [hash,id,issuer,subject,sid,this.vault.seal(tokens,hash),persistent,issued,ttl[persistent?'persistent':'normal'].absolute]);
    if(!stored.rowCount)throw Error('expired_session');
    return {cookie,maxAge:persistent?stored.rows[0].remaining:undefined};
  }
  private async revoke(hash:string){
    await this.db.query('UPDATE auth_session.sessions SET revoked=now(),sealed=NULL WHERE hash=$1 AND revoked IS NULL',[hash]);
  }
  async check(key:string,touch=false){
    const hash=digest(key);
    const deadline=performance.now()+6000;
    // A competing request owns refresh. Reread committed state, never reuse its token.
    do {
      const result=await this.checkOnce(hash,touch);
      if(result!==undefined)return result;
      await delay(150);
    } while(performance.now()<deadline);
    throw Error('refresh_busy');
  }
  private async checkOnce(hash:string,touch:boolean){
    const result=await this.db.query(`SELECT *,now() AS clock FROM auth_session.sessions WHERE hash=$1
      AND issuer=$2 AND revoked IS NULL`,[hash,issuer]);
    const row=result.rows[0];
    if(!row)return null;
    if((row.persistent&&process.env.CF_REMEMBER_LAB!=='1')||!validWindow(+row.issued/1000,+row.touched/1000,+row.clock/1000,row.persistent?'persistent':'normal')){
      await this.revoke(hash);
      return null;
    }
    let tokens:Tokens=this.vault.open(row.sealed,hash);
    if(row.refreshing){
      if(+row.clock-Number(row.refreshing)>15000){
        await this.db.query(`UPDATE auth_session.sessions SET revoked=now(),sealed=NULL
          WHERE hash=$1 AND version=$2 AND refreshing<now()-interval '15 seconds' AND revoked IS NULL`,[hash,row.version]);
      }
      return undefined;
    }
    if(tokens.until<=Date.now()+15000){
      const claim=await this.db.query(`UPDATE auth_session.sessions SET refreshing=now()
        WHERE hash=$1 AND revoked IS NULL AND version=$2 AND refreshing IS NULL`,[hash,row.version]);
      if(!claim.rowCount)return undefined;
      try {
        tokens=await this.provider.refresh(tokens);
        const updated=await this.db.query(`UPDATE auth_session.sessions SET refreshing=NULL,version=version+1,sealed=$3
          WHERE hash=$1 AND revoked IS NULL AND version=$2`,[hash,row.version,this.vault.seal(tokens,hash)]);
        if(!updated.rowCount)return null;
        row.version++;
      } catch {
        await this.revoke(hash);
        return null;
      }
    }
    if(!await this.provider.active(tokens,row.subject,row.sid,row.persistent) || await this.account(row.subject)!==row.account){
      await this.revoke(hash);
      return null;
    }
    const checked=await this.db.query(`UPDATE auth_session.sessions SET touched=CASE WHEN $3 THEN now() ELSE touched END
      WHERE hash=$1 AND version=$2 AND revoked IS NULL AND refreshing IS NULL
        AND issued>now()-${absolute} AND touched>now()-${idle}
      RETURNING account, persistent, floor(extract(epoch FROM issued+${absolute}-now())) AS remaining`,[hash,row.version,touch]);
    return checked.rows[0];
  }
  async logout(key:string){
    const hash=digest(key);
    const result=await this.db.query(`WITH prior AS MATERIALIZED (
      SELECT sid,sealed FROM auth_session.sessions WHERE hash=$1 AND issuer=$2 AND revoked IS NULL FOR UPDATE
    ) UPDATE auth_session.sessions s SET revoked=now(),sealed=NULL FROM prior
      WHERE s.sid=prior.sid AND s.issuer=$2 AND s.revoked IS NULL RETURNING prior.sealed`,[hash,issuer]);
    if(result.rowCount)await this.provider.logout(this.vault.open(result.rows[0].sealed,hash));
  }
  async backchannel(token:string){
    const claims=await this.provider.logoutClaims(token);
    await this.db.query(`WITH seen AS (
      INSERT INTO auth_session.replay VALUES ($1,now()+interval '10 minutes') ON CONFLICT DO NOTHING RETURNING hash
    ) UPDATE auth_session.sessions SET revoked=now(),sealed=NULL
      WHERE issuer=$2 AND revoked IS NULL AND EXISTS (SELECT FROM seen)
      AND ($3::text IS NULL OR sid=$3) AND ($4::text IS NULL OR subject=$4)`,
      [digest(String(claims.jti)),issuer,claims.sid??null,claims.sub??null]);
  }
}
