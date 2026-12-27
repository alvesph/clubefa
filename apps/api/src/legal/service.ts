import {BadRequestException,ConflictException,ForbiddenException,HttpException,Injectable,
  NotFoundException,ServiceUnavailableException,UnauthorizedException} from '@nestjs/common';
import type {PoolClient} from 'pg';
import type {LegalDecision,LegalDocument,LegalHistory,LegalLocale,LegalStatus,LegalText,Preference} from '@clubefa/contracts';
import {authenticatedActor,validActorMutation} from '../auth/auth.module.js';
import {RuntimePool} from '../database.module.js';

const catalog=`SELECT d.key,r.revision,r.materiality,r.effective_at,m.revision AS minimum,
  ARRAY(SELECT locale FROM legal_privacy.document_text WHERE release_id=r.id ORDER BY locale) locales
  FROM legal_privacy.document_requirement q JOIN legal_privacy.document d ON d.id=q.document_id
  JOIN legal_privacy.document_release r ON r.id=q.current_id
  JOIN legal_privacy.document_release m ON m.id=q.minimum_id
  WHERE r.effective_at<=now() ORDER BY d.key DESC`;
const uuid=/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/;
export function decision(body:unknown,consent:boolean):LegalDecision {
  if(!body || typeof body!=='object' || Array.isArray(body))throw new BadRequestException();
  const data=body as Record<string,unknown>;
  const target=consent?'purpose_version_id':'document_text_id';
  const actions=consent?['grant','revoke']:['terms_accepted','notice_acknowledged'];
  if(Object.keys(data).some(k=>!['csrf','idempotency_key','action',target].includes(k)) ||
    typeof data.action!=='string' || !actions.includes(data.action) ||
    typeof data[target]!=='string' || !uuid.test(data[target]) ||
    typeof data.idempotency_key!=='string' || !uuid.test(data.idempotency_key))throw new BadRequestException();
  return body as LegalDecision;
}
const changed=()=>new ConflictException({code:'legal_version_or_request_conflict'});
async function safe<T>(operation:()=>Promise<T>){
  try{return await operation();}
  catch(error){
    if(error instanceof HttpException)throw error;
    throw new ServiceUnavailableException({code:'legal_unavailable'});
  }
}
async function status(db:PoolClient,actor:string):Promise<LegalStatus>{
  const {rows}=await db.query<LegalStatus['documents'][number]>(`
    SELECT c.*,EXISTS(SELECT FROM legal_privacy.acceptance_event a
      JOIN legal_privacy.document_text t ON a.document_text_id=t.id
      JOIN legal_privacy.document_release r ON r.id=t.release_id
      JOIN legal_privacy.document d ON r.document_id=d.id
      WHERE a.account_id=$1 AND d.key=c.key AND r.revision BETWEEN c.minimum AND c.revision
      AND a.action=CASE d.key WHEN 'terms' THEN 'terms_accepted' ELSE 'notice_acknowledged' END) accepted
    FROM (${catalog}) c`,[actor]);
  if(rows.length!==2 || rows.some(r=>!r.locales.includes('pt-BR')))throw Error('missing_requirement');
  return {complete:rows.every(r=>r.accepted),documents:rows};
}

@Injectable()
export class LegalService {
  constructor(private readonly pool:RuntimePool){}

  documents(){
    return safe(async()=> (await this.pool.query<LegalDocument>(catalog)).rows);
  }

  text(key:string,revision:number,locale:LegalLocale){
    return safe(async()=>{
      const {rows}=await this.pool.query<LegalText>(`SELECT d.key,r.revision,r.effective_at,r.materiality,
        t.id document_text_id,t.content,t.hash,t.locale FROM legal_privacy.document d
        JOIN legal_privacy.document_release r ON r.document_id=d.id
        JOIN legal_privacy.document_text t ON t.release_id=r.id
        WHERE d.key=$1 AND r.revision=$2 AND r.published_at<=now() AND r.effective_at<=now()
        AND t.locale IN ($3,'pt-BR') ORDER BY (t.locale=$3) DESC LIMIT 1`,[key,revision,locale]);
      if(!rows[0])throw new NotFoundException();
      return rows[0];
    });
  }

  private own<T>(work:(db:PoolClient,actor:string)=>Promise<T>,mutation=false){
    return safe(async()=>{
      const actor=await authenticatedActor();
      if(!actor)throw new UnauthorizedException();
      if(mutation && !validActorMutation())throw new ForbiddenException();
      const db=await this.pool.connect();
      let discard=false;
      try{
        await db.query('BEGIN');
        await db.query("SELECT set_config('clubefa.legal_actor',$1,true)",[actor]);
        // Same transaction and lock order as publication. Read requirements only after the wait.
        await db.query('SELECT pg_advisory_xact_lock_shared(40300401)');
        if(mutation)await db.query('SELECT pg_advisory_xact_lock(40300402,hashtext($1))',[actor]);
        const result=await work(db,actor);
        await db.query('COMMIT');
        return result;
      }catch(error){
        try{await db.query('ROLLBACK');}catch{discard=true;}
        throw error;
      }finally{db.release(discard);}
    });
  }

  status(){return this.own(status);}

  // Internal repository boundary only. A legal pass never supplies a business grant.
  protectedOperation<T>(repository:(tx:PoolClient,actor:string)=>Promise<T>){
    return this.own(async(db,actor)=>{
      if(!(await status(db,actor)).complete)throw new ForbiddenException({code:'legal_pending'});
      return repository(db,actor);
    },true);
  }

  history(offset:number,locale:LegalLocale){
    return this.own(async(db,actor)=>{
      const {rows}=await db.query<LegalHistory>(`
        SELECT action,occurred_at,revision,key,locale,label,hash FROM (
          SELECT a.id,a.action,a.occurred_at,r.revision,d.key,t.locale,NULL::text label,t.hash
          FROM legal_privacy.acceptance_event a JOIN legal_privacy.document_text t ON t.id=a.document_text_id
          JOIN legal_privacy.document_release r ON r.id=t.release_id JOIN legal_privacy.document d ON d.id=r.document_id WHERE a.account_id=$3
          UNION ALL
          SELECT e.id,e.action,e.occurred_at,p.revision,NULL,NULL,
            CASE WHEN $2='en-US' THEN p.label_en ELSE p.label_pt END,NULL
          FROM legal_privacy.consent_event e JOIN legal_privacy.consent_purpose_version p ON e.purpose_version_id=p.id WHERE e.account_id=$3
        ) h ORDER BY occurred_at DESC,id DESC LIMIT 21 OFFSET $1`,[offset,locale,actor]);
      return {items:rows.slice(0,20),next:rows.length>20?offset+20:null};
    });
  }

  preferences(locale:LegalLocale){
    return this.own(async(db,actor)=>(await db.query<Preference>(`
      SELECT p.id purpose_version_id,p.revision,
        CASE WHEN $1='en-US' THEN label_en ELSE label_pt END label,
        CASE WHEN $1='en-US' THEN description_en ELSE description_pt END description,
        COALESCE((SELECT action='grant' FROM legal_privacy.consent_event e
          WHERE e.account_id=$2 AND e.purpose_version_id=p.id ORDER BY sequence DESC LIMIT 1),false) granted
      FROM legal_privacy.consent_purpose_version p WHERE active ORDER BY purpose_key`,[locale,actor])).rows);
  }

  record(body:unknown,consent:boolean){
    return this.own(async(db,actor)=>{
      const data=decision(body,consent);
      const target='document_text_id' in data?data.document_text_id:data.purpose_version_id;
      const prior=await db.query(`SELECT action,document_text_id target FROM legal_privacy.acceptance_event
        WHERE account_id=$2 AND idempotency_key=$1 UNION ALL SELECT action,purpose_version_id FROM legal_privacy.consent_event
        WHERE account_id=$2 AND idempotency_key=$1`,[data.idempotency_key,actor]);
      const args=[actor,data.action,target,data.idempotency_key];
      if(consent){
        const live=await db.query('SELECT FROM legal_privacy.consent_purpose_version WHERE active AND id=$1',[target]);
        if(!live.rowCount)throw changed();
      }else{
        const current=await db.query(`SELECT d.key FROM legal_privacy.document_requirement q
          JOIN legal_privacy.document d ON d.id=q.document_id
          JOIN legal_privacy.document_text t ON t.release_id=q.current_id WHERE t.id=$1`,[target]);
        if(!current.rowCount)throw changed();
        if((current.rows[0].key==='terms')!==(data.action==='terms_accepted'))throw new BadRequestException();
      }
      if(prior.rowCount){
        if(prior.rows[0].target!==target || prior.rows[0].action!==data.action)throw changed();
        return {recorded:true};
      }
      if(consent){
        const latest=await db.query(`SELECT action FROM legal_privacy.consent_event
          WHERE account_id=$1 AND purpose_version_id=$2 ORDER BY sequence DESC LIMIT 1`,[actor,target]);
        // Two tabs proposing the same transition must not append duplicate evidence.
        if(latest.rows[0]?.action===data.action)throw changed();
        await db.query(`INSERT INTO legal_privacy.consent_event(account_id,action,purpose_version_id,idempotency_key)
          VALUES ($1,$2,$3,$4)`,args);
      }else{
        await db.query(`INSERT INTO legal_privacy.acceptance_event(account_id,action,document_text_id,idempotency_key)
          VALUES ($1,$2,$3,$4) ON CONFLICT (account_id,document_text_id) DO NOTHING`,args);
      }
      return {recorded:true};
    },true);
  }
}
