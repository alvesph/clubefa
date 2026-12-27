'use client';
import {useEffect,useState} from 'react';
import Link from 'next/link';
import {Button,Skeleton,StatusNotice,useTheme} from '@clubefa/ui-web';
import {AuthLayout,useLanguage} from './auth-layout';
import {labels} from '../legal/labels';

export default function Login(){
  const locale=useLanguage();
  const {theme}=useTheme();
  const [session,show]=useState<{authenticated:boolean;csrf:string}>();
  const [error,fail]=useState<'accessError'|'error'|'wrongOrigin'>();
  const [message,notify]=useState<'confirmed'|'signedOut'>();
  const [start,simulate]=useState(false);
  const [identify,proceed]=useState(false);
  useEffect(()=>{
    let current=true;
    const load=async()=>{
      const signup=location.pathname==='/cadastro';
      simulate(signup);
      try{
        const result=await fetch('/auth/session',{cache:'no-store'});
        if(!result.ok)throw Error();
        const data=await result.json();
        if(!current)return;
        if(location.origin!=='https://app.localhost:8443'){fail('wrongOrigin');return;}
        if(location.search.includes('erro='))fail('accessError');
        if(!data.authenticated&&location.pathname==='/signed-out')notify('signedOut');
        if(data.authenticated){
          const status=await fetch('/api/v1/legal/me/status',{cache:'no-store'});
          if(!current)return;
          if(!status.ok)fail('error');
          else if(!(await status.json()).complete){location.replace('/legal?view=review');return;}
          else if(signup){location.replace('/entrar');return;}
        }
        show(data);
      }catch{if(current){show(undefined);fail('error');}}
    };
    void load();
    const restore=(event:PageTransitionEvent)=>{if(event.persisted)void load();};
    window.addEventListener('pageshow',restore);
    window.addEventListener('focus',load);
    return ()=>{current=false;window.removeEventListener('focus',load);window.removeEventListener('pageshow',restore);};
  },[]);
  if(!locale)return null;
  const t=labels[locale];
  const active=session?.authenticated;
  const intro=start&&!identify;
  return <AuthLayout locale={locale}>
    <h1>{active?t.active:start?(intro?t.simulation:t.identify):t.welcome}</h1>
    <p className="secondary">{active?t.done:intro?t.intro:t.credentials}</p>
    {error&&<StatusNotice kind="error">{t[error]}</StatusNotice>}
    {message&&!error&&<StatusNotice kind="success">{t[message]}</StatusNotice>}
    {session?intro?<Button onClick={()=>proceed(true)}>{t.start}</Button>:
      <form action={active?'/auth/logout':'/auth/login'} method="post">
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
        <Button type="submit">{active?t.logout:t.login}</Button>
      </form>:error?error!=='wrongOrigin'&&<Button onClick={()=>location.reload()}>{t.retry}</Button>:<Skeleton/>}
    {start&&<p className="auth-return"><Link href="/entrar">{t.back}</Link></p>}
  </AuthLayout>;
}
