'use client';
import {useEffect,useRef,useState} from 'react';
import Link from 'next/link';
import {Button,Skeleton,StatusNotice,useTheme} from '@clubefa/ui-web';
import type {LegalDecision,LegalDocument,LegalHistory,LegalKey,LegalLocale,LegalStatus,LegalText,Preference} from '@clubefa/contracts';
import {AuthLayout} from '../entrar/auth-layout';
import {labels} from './labels';
import '../entrar/login.css';

type HistoryPage={items:LegalHistory[];next:number|null};
type Screen={partial?:boolean;texts:LegalText[];status?:LegalStatus;csrf?:string;preferences?:Preference[];history?:HistoryPage};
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
    return {texts:[await read(view,Number(revision),locale)]};
  }
  const session=await api<{authenticated:boolean;csrf:string}>('/auth/session');
  if(!session.authenticated)throw Error();
  const result:Screen={texts:[],csrf:session.csrf};
  try{
    const status=await api<LegalStatus>(own+'status');
    result.texts=await Promise.all(status.documents.map(d=>read(d.key,d.revision,locale)));
    result.status=status;
  }catch{result.partial=true;}
  // Failure to read legal requirements must not prevent withdrawal or logout.
  try{result.preferences=await api<Preference[]>(own+'consents?locale='+locale);}
  catch{result.partial=true;}
  try{result.history=await api<HistoryPage>(own+'history?locale='+locale);}
  catch{result.partial=true;}
  return result;
}
export default function Legal(){
  const {theme,toggle}=useTheme();
  const [locale,setLocale]=useState<LegalLocale>('pt-BR');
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
      const language=params.get('locale')==='en-US'?'en-US':'pt-BR';
      setLocale(language);
      setView(params.get('view')??'me');
      try{const data=await load(params,language);if(current){setScreen(data);if(data.partial)notify('error');}}
      catch{if(current)notify('error');}
    };
    void start();
    const restore=(event:PageTransitionEvent)=>{if(event.persisted)location.reload();};
    window.addEventListener('pageshow',restore);
    return ()=>{current=false;window.removeEventListener('pageshow',restore);};
  },[reload]);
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
  const alternate=locale==='pt-BR'?'en-US':'pt-BR';
  const title=view==='rights'?t.rights:view==='terms'||view==='privacy_notice'?t[view]:t.privacy;
  return <AuthLayout theme={theme} toggle={toggle}>
    <div className="legal" lang={locale}>
      <p className="auth-label">{t.fixture}</p>
      <h1>{title}</h1>
      <Button variant="ghost" onClick={()=>{
        const url=new URL(location.href);url.searchParams.set('locale',alternate);location.assign(url);
      }}>{alternate==='en-US'?'English':'Português'}</Button>
      {message&&<div ref={alert} tabIndex={-1}><StatusNotice kind={message==='error'?'error':message==='saved'?'success':'info'}>{t[message]}</StatusNotice></div>}
      {message==='error'&&<Button onClick={()=>{notify(undefined);retry();}}>{t.retry}</Button>}
      {(!screen && !message || busy) && <div role="status">{t.loading}<Skeleton/></div>}
      {view==='rights'&&<p>{t.guide}</p>}
      {screen?.status&&<StatusNotice>{screen.status.complete?t.done:t.pending}</StatusNotice>}
      {screen?.texts.map(doc=>{
        const terms=doc.key==='terms';
        const accepted=screen.status?.documents.find(d=>d.key===doc.key)?.accepted;
        return <article key={doc.document_text_id}>
          {screen.status&&<h2>{t[doc.key]}</h2>}
          <p className="secondary">{t.version} {doc.revision} · {doc.locale} · {t[doc.materiality]}<br/>
            {t.effective} {new Date(doc.effective_at).toLocaleDateString(locale)}</p>
          {locale!==doc.locale&&<p>{t.fallback}</p>}
          <p lang={doc.locale} className="legal-copy">{doc.content}</p>
          {!terms&&<p>{t.separate}</p>}
          {screen.status&&(accepted?<strong>{terms?t.terms_accepted:t.notice_acknowledged}</strong>:
            <div className="legal-actions">
              <Button variant="secondary" disabled={busy} onClick={()=>decide({action:terms?'terms_accepted':'notice_acknowledged',document_text_id:doc.document_text_id,idempotency_key:crypto.randomUUID()})}>{terms?t.accept:t.ack}</Button>
              <Button variant="secondary" disabled={busy} onClick={()=>notify('declined')}>{t.refuse}</Button>
            </div>)}
        </article>;
      })}
      {screen?.preferences&&<article><h2>{t.preferences}</h2>
        {!screen.preferences.length&&<p>{t.empty}</p>}
        {screen.preferences.map(p=><div key={p.purpose_version_id}>
          <strong>{p.label} · {p.granted?t.on:t.off}</strong><p>{p.description}</p>
          <Button variant="secondary" disabled={busy} onClick={()=>decide({action:p.granted?'revoke':'grant',purpose_version_id:p.purpose_version_id,idempotency_key:crypto.randomUUID()})}>{p.granted?t.withdraw:t.allow}</Button>
        </div>)}</article>}
      {screen?.history&&<article><h2>{t.history}</h2>
        {!screen.history.items.length&&<p>{t.empty}</p>}
        {screen.history.items.map((entry,i)=><p key={i}>
          {t[entry.action]} · {entry.key?<a href={'/legal?view='+entry.key+'&revision='+entry.revision+'&locale='+entry.locale}>{t[entry.key]} · {entry.locale}</a>:entry.label}
          {' · v'+entry.revision}<br/><time dateTime={entry.occurred_at}>{new Date(entry.occurred_at).toLocaleString(locale)}</time>
        </p>)}
        {screen.history.next!==null&&<Button disabled={busy} onClick={more}>{t.more}</Button>}
      </article>}
      {view!=='rights'&&<a href={'/legal?view=rights&locale='+locale}>{t.rights}</a>}
      <Link href="/entrar">{t.back}</Link>
      {screen?.csrf&&<form action="/auth/logout" method="post"><input type="hidden" name="csrf" value={screen.csrf}/><Button type="submit" variant="secondary">{t.logout}</Button></form>}
    </div>
  </AuthLayout>;
}
