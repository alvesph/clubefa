'use client';
import {useEffect,useRef,useState} from 'react';
import Link from 'next/link';
import {Button,Skeleton,StatusNotice,DocumentReader} from '@clubefa/ui-web';
import type {LegalDecision,LegalDocument,LegalHistory,LegalKey,LegalLocale,LegalStatus,LegalText,Preference} from '@clubefa/contracts';
import {AuthLayout,useLanguage} from '../entrar/auth-layout';
import {labels} from './labels';


type HistoryPage={items:LegalHistory[];next:number|null};
type Screen={registration?:boolean;requestedLocale?:LegalLocale;partial?:boolean;texts:LegalText[];status?:LegalStatus;csrf?:string;preferences?:Preference[];history?:HistoryPage};
async function api<T,>(path:string,body?:object):Promise<T>{
  const response=await fetch(path,{cache:'no-store',...(body?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)}:{})});
  if(!response.ok)throw new Error(String(response.status));
  return response.json();
}
const root='/api/v1/legal/';
const own=root+'me/';
const read=(key:LegalKey,revision:number,locale:LegalLocale)=>api<LegalText>(root+'documents/'+key+'/'+revision+'?locale='+locale);
async function load(params:URLSearchParams,locale:LegalLocale):Promise<Screen>{
  const view=params.get('view');
  if(view==='rights')return {texts:[]};
  if(view==='terms'||view==='privacy_notice'){
    const revision=params.get('revision')??(await api<LegalDocument[]>(root+'documents')).find(d=>d.key===view)?.revision;
    if(!revision || !/^\d+$/.test(String(revision)))throw Error();
    const variant=params.get('variant');
    const requestedLocale=variant==='en-US'||variant==='pt-BR'?variant:locale;
    return {requestedLocale,texts:[await read(view,Number(revision),requestedLocale)]};
  }
  const session=await api<{authenticated:boolean;csrf:string;registration?:boolean}>('/auth/session');
  if(!session.authenticated)throw Error();
  const result:Screen={texts:[],registration:session.registration,csrf:session.csrf};
  try{
    const status=await api<LegalStatus>(own+'status');
    if(view==='review'){
      result.texts=await Promise.all(status.documents.map(d=>read(d.key,d.revision,locale)));
    }
    result.status=status;
  }catch{result.partial=true;}
  if(view==='review')return result;
  // Failure to read legal requirements must not prevent withdrawal or logout.
  try{result.preferences=await api<Preference[]>(own+'consents?locale='+locale);}
  catch{result.partial=true;}
  if(view==='options')return result;
  try{result.history=await api<HistoryPage>(own+'history?locale='+locale);}
  catch{result.partial=true;}
  return result;
}
export default function Legal(){
  const language=useLanguage();
  const locale=language??'pt-BR';
  const [confirmed,setConfirmed]=useState<string>();
  const [screen,setScreen]=useState<Screen>();
  const [view,setView]=useState('me');
  const [message,notify]=useState<'saved'|'changed'|'declined'|'error'>();
  const [busy,setBusy]=useState(false);
  const [reload,refresh]=useState(0);
  const alert=useRef<HTMLDivElement>(null);
  const t=labels[locale];
  useEffect(()=>{
    let current=true;
    const start=async()=>{
      const params=new URLSearchParams(location.search);
      if(!language)return;
      setView(params.get('view')??'me');
      try{const data=await load(params,language);if(current){setScreen(data);if(data.partial)notify('error');}}
      catch{if(current)notify('error');}
    };
    void start();
    const restore=(event:PageTransitionEvent)=>{if(event.persisted)location.reload();};
    window.addEventListener('pageshow',restore);
    return ()=>{current=false;window.removeEventListener('pageshow',restore);};
  },[reload,language]);
  useEffect(()=>{if(message)alert.current?.focus();},[message]);
  function retry(){
    setScreen(undefined);
    refresh(n=>n+1);
  }
  async function decide(choice:LegalDecision){
    if(!screen?.csrf || busy)return;
    setBusy(true);
    try{
      await api(own+('document_text_id' in choice?'acceptances':'consents'),{...choice,csrf:screen.csrf});
      if('document_text_id' in choice)setConfirmed(choice.document_text_id);
      notify('saved');
    }catch(error){notify(error instanceof Error && error.message==='409'?'changed':'error');}
    finally{setBusy(false);retry();}
  }
  async function more(){
    if(!screen?.history || busy)return;
    setBusy(true);
    try{
      const next=await api<HistoryPage>(own+'history?locale='+locale+'&offset='+screen.history.next);
      setScreen({...screen,history:{items:[...screen.history.items,...next.items],next:next.next}});
    }catch{notify('error');}
    finally{setBusy(false);}
  }
  if(!language)return null;
  const review=view==='review';
  const options=view==='options';
  const preferences=options||view==='me';
  const accepted=(doc:LegalText)=>screen?.status?.documents.find(d=>d.key===doc.key)?.accepted;
  const pending=screen?.texts.find(d=>!accepted(d));
  const last=screen?.texts.find(d=>d.document_text_id===confirmed && accepted(d));
  const doc=review?last??pending:screen?.texts[0];
  const terms=doc?.key==='terms';
  const complete=screen?.status?.complete;
  return <AuthLayout locale={locale} wide>
    <div className="legal">
      {message&&<div ref={alert} tabIndex={-1}>
        {message==='saved'&&review?<span className="cf-visually-hidden" role="status">{t.saved}</span>:
          <StatusNotice kind={message==='error'?'error':message==='saved'?'success':'info'}>{t[message]}</StatusNotice>}
      </div>}
      {message==='error'&&<Button onClick={()=>{notify(undefined);retry();}}>{t.retry}</Button>}
      {(!screen&&!message||busy)&&<div role="status">{t.loading}<Skeleton/></div>}
      {view==='rights'&&<><h1>{t.rights}</h1><p>{t.guide}</p></>}
      {doc&&<>
        {review&&<span className="legal-kicker">{t.reviewStep} · {terms?'1':'2'} / 2</span>}
        {(screen?.requestedLocale??locale)!==doc.locale&&<StatusNotice>{t.fallback}</StatusNotice>}
        <DocumentReader key={doc.document_text_id} title={t[doc.key]} content={doc.content} language={doc.locale}
          metadata={t.version+' '+doc.revision+' · '+doc.locale+' · '+t.effective+' '+new Date(doc.effective_at).toLocaleDateString(locale)+' · '+t[doc.materiality]}
          confirmed={last?(terms?t.terms_accepted:t.notice_acknowledged):undefined}/>
        {!terms&&<p className="secondary">{t.separate}</p>}
        {review&&<div className="legal-actions">
          {last&&complete?<form action="/legal" method="get">
            <input type="hidden" name="view" value="options"/><Button type="submit">{t.next}</Button>
          </form>:last?<Button onClick={()=>{
            setConfirmed(undefined);notify(undefined);window.scrollTo(0,0);
            requestAnimationFrame(()=>document.querySelector<HTMLElement>('.cf-reading')?.focus());
          }}>{t.next}</Button>:<>
            <Button disabled={busy} onClick={()=>decide({action:terms?'terms_accepted':'notice_acknowledged',document_text_id:doc.document_text_id,idempotency_key:crypto.randomUUID()})}>{terms?t.accept:t.ack}</Button>
            <Button variant="secondary" disabled={busy} onClick={()=>notify('declined')}>{t.refuse}</Button>
          </>}
        </div>}
      </>}
      {review&&complete&&!doc&&<StatusNotice kind="success">{t.done}</StatusNotice>}
      {preferences&&screen&&<>
        <h1>{options?t.preferences:t.privacy}</h1>
        {!options&&screen.status&&!complete&&<Link href="/legal?view=review">{t.reviewStep}</Link>}
        {screen.preferences&&<article>
          {!options&&<h2>{t.preferences}</h2>}
          <p className="secondary">{t.optional}</p>
          {!screen.preferences.length&&<p>{t.empty}</p>}
          {screen.preferences.map(p=><div className="legal-group" key={p.purpose_version_id}>
            <strong>{p.label} · {p.granted?t.on:t.off}</strong><p>{p.description}</p>
            <Button variant="secondary" disabled={busy} onClick={()=>decide({action:p.granted?'revoke':'grant',purpose_version_id:p.purpose_version_id,idempotency_key:crypto.randomUUID()})}>{p.granted?t.withdraw:t.allow}</Button>
          </div>)}
        </article>}
        {options&&<form action={screen.registration?'/cadastro':'/entrar'} method="get">
          {screen.registration&&<input type="hidden" name="club" value="1"/>}
          <Button type="submit">{screen.preferences?.some(p=>p.granted)?t.finishGranted:t.finish}</Button>
        </form>}
      </>}
      {screen?.history&&<article className="legal-group"><h2>{t.history}</h2>
        {!screen.history.items.length&&<p>{t.empty}</p>}
        {screen.history.items.map((entry,i)=><p key={i}>
          {t[entry.action]} · {entry.key?<a href={'/legal?view='+entry.key+'&revision='+entry.revision+'&variant='+entry.locale}>{t[entry.key]} · {entry.locale}</a>:entry.label}
          {' · v'+entry.revision}<br/><time dateTime={entry.occurred_at}>{new Date(entry.occurred_at).toLocaleString(locale)}</time>
        </p>)}
        {screen.history.next!==null&&<Button disabled={busy} onClick={more}>{t.more}</Button>}
      </article>}
      <div className="legal-actions">
        {review&&<a href="/legal">{t.privacy}</a>}
        {(!review||complete||message==='error')&&<Link href="/entrar">{t.back}</Link>}
      </div>
      {screen?.csrf&&<form action="/auth/logout" method="post"><input type="hidden" name="csrf" value={screen.csrf}/><Button type="submit" variant="ghost">{t.logout}</Button></form>}
    </div>
  </AuthLayout>;
}
