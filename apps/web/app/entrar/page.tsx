'use client';
import {useEffect,useState} from 'react';
import {ClubChoice} from '../cadastro/club-choice';
import Link from 'next/link';
import {Button,Skeleton,StatusNotice,useTheme} from '@clubefa/ui-web';
import {AuthLayout,useLanguage} from './auth-layout';
import {labels} from '../legal/labels';

export default function Login(){
  const locale=useLanguage();
  const {theme}=useTheme();
  const [session,show]=useState<{authenticated:boolean;csrf:string;registration?:boolean}>();
  const [legal,setLegal]=useState<'loading'|'complete'|'unavailable'>('loading');
  const [error,fail]=useState<'accessError'|'error'|'wrongOrigin'>();
  const [message,notify]=useState<'confirmed'|'signedOut'>();
  const [start,simulate]=useState(false);
  const [identify,proceed]=useState(false);
  useEffect(()=>{
    let generation=0;
    const load=async()=>{
      const request=++generation;
      setLegal('loading');
      notify(undefined);
      const signup=location.pathname==='/cadastro';
      simulate(signup);
      try{
        const result=await fetch('/auth/session',{cache:'no-store'});
        if(!result.ok)throw Error();
        const data=await result.json();
        if(request!==generation)return;
        if(location.origin!=='https://app.localhost:8443'){fail('wrongOrigin');return;}
        if(location.search.includes('erro='))fail('accessError');
        if(!data.authenticated&&location.pathname==='/signed-out')notify('signedOut');
        show(data);
        if(!data.authenticated)return;
        try{
          const status=await fetch('/api/v1/legal/me/status',{cache:'no-store'});
          if(!status.ok)throw Error();
          const {complete}=await status.json();
          if(request!==generation)return;
          if(complete===false){location.replace('/legal?view=review');return;}
          if(complete!==true)throw Error();
          if(signup&&(!data.registration||!new URLSearchParams(location.search).has('club'))){location.replace('/entrar');return;}
          setLegal('complete');
        }catch{if(request===generation)setLegal('unavailable');}
      }catch{if(request===generation){show(undefined);fail('error');}}
    };
    void load();
    const restore=(event:PageTransitionEvent)=>{if(event.persisted)void load();};
    window.addEventListener('pageshow',restore);
    window.addEventListener('focus',load);
    return ()=>{generation++;window.removeEventListener('focus',load);window.removeEventListener('pageshow',restore);};
  },[]);
  if(!locale)return null;
  const t=labels[locale];
  const active=session?.authenticated;
  const register=start&&session?.registration&&!active;
  const create=locale==='pt-BR'?'Criar conta':'Create account';
  if(start&&session?.registration&&active&&legal==='complete')
    return <AuthLayout locale={locale}><ClubChoice csrf={session.csrf} locale={locale}/></AuthLayout>;
  const intro=!register&&!active&&start&&!identify;
  return <AuthLayout locale={locale}>
    <h1>{register?create:active?t.active:start?(intro?t.simulation:t.identify):t.welcome}</h1>
    {active&&legal==='unavailable'?<StatusNotice kind="error">{t.legalUnavailable}</StatusNotice>:
      <p className="secondary">{register?(locale==='pt-BR'?'Use um e-mail fictício @example.invalid. Consulte os Termos e o Aviso de Privacidade antes de continuar.':'Use a fictional @example.invalid email. Read the Terms and Privacy Notice before continuing.'):active?(legal==='complete'?t.done:t.loading):intro?t.intro:t.credentials}</p>}
    {error&&<StatusNotice kind="error">{t[error]}</StatusNotice>}
    {message&&!error&&<StatusNotice kind="success">{t[message]}</StatusNotice>}
    {session?intro?<Button onClick={()=>proceed(true)}>{t.start}</Button>:
      <form action={active?'/auth/logout':register?'/auth/register':'/auth/login'} method="post">
        <input type="hidden" name="csrf" value={session.csrf}/>
        <input type="hidden" name="theme" value={theme}/>
        <input type="hidden" name="locale" value={locale}/>
        {active&&<>
          <Link href="/legal">{t.privacy}</Link>
          <Button variant="secondary" onClick={async()=>{
            try{
              const result=await fetch('/auth/check',{method:'POST',body:new URLSearchParams({csrf:session.csrf})});
              if(!result.ok)throw Error();
              fail(undefined);notify('confirmed');
            }catch{fail('error');show(undefined);}
          }}>{t.check}</Button>
        </>}
        <Button type="submit">{active?t.logout:register?t.start:t.login}</Button>
      </form>:error?error!=='wrongOrigin'&&<Button onClick={()=>location.reload()}>{t.retry}</Button>:<Skeleton/>}
    {!active&&!start&&session?.registration&&<Link href="/cadastro">{create}</Link>}
    {start&&<p className="auth-return"><Link href="/entrar">{t.back}</Link></p>}
  </AuthLayout>;
}
