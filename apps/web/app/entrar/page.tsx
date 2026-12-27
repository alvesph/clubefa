'use client';
import {useEffect,useState} from 'react';
import {AuthLayout} from './auth-layout';
import {useTheme,Button,Skeleton,StatusNotice} from '@clubefa/ui-web';
import Link from 'next/link';
import {labels} from '../legal/labels';
import './login.css';
const copy=labels['pt-BR'];

export default function Login(){
  const {theme,toggle}=useTheme();
  const [session,show]=useState<{authenticated:boolean;csrf:string}>();
  const [legal,describe]=useState('');
  const [error,fail]=useState('');
  const [message,notify]=useState('');
  useEffect(()=>{
    const load=async()=>{
      try{
        const result=await fetch('/auth/session',{cache:'no-store'});
        if(!result.ok)throw Error();
        const data=await result.json();
        if(location.search.includes('erro='))fail('Não foi possível concluir a operação. Tente novamente.');
        if(!data.authenticated)notify(location.pathname==='/signed-out'?'Você saiu da sua conta.':'');
        show(data);
        if(data.authenticated){
          describe(copy.loading);
          try{
            const result=await fetch('/api/v1/legal/me/status',{cache:'no-store'});
            if(!result.ok)throw Error();
            describe((await result.json()).complete?copy.done:copy.pending);
          }catch{describe('Não foi possível verificar os documentos. Você ainda pode sair ou consultar seus direitos.');}
        }
      }catch{show(undefined);fail('Serviço temporariamente indisponível.');}
    };
    void load();
    const restore=(event:PageTransitionEvent)=>{if(event.persisted)void load();};
    window.addEventListener('pageshow',restore);
    window.addEventListener('focus',load);
    return ()=>{window.removeEventListener('focus',load);window.removeEventListener('pageshow',restore);};
  },[]);
  const active=session?.authenticated;
  return <AuthLayout theme={theme} toggle={toggle}>
        <p className="auth-label">AMBIENTE DE TESTE</p>
        <h1>{active?'Sessão ativa':'Acesse sua conta'}</h1>
        <p className="secondary">{active?'Você está usando uma conta fictícia, sem acesso à gestão de clubes.':'Use a conta fictícia fornecida para o teste. O cadastro está desativado.'}</p>
        {!active&&<p className="secondary">{copy.summary}</p>}
        {active&&legal&&<StatusNotice>{legal}</StatusNotice>}
        <div className="legal-links">
          <Link href="/legal?view=terms">{copy.terms}</Link>
          <Link href="/legal?view=privacy_notice">{copy.privacy_notice}</Link>
          {active&&<Link href="/legal">{copy.review}</Link>}
        </div>
        {error && <StatusNotice kind="error">{error}</StatusNotice>}
        {message && !error && <StatusNotice kind="success">{message}</StatusNotice>}
        {session?<form action={active?'/auth/logout':'/auth/login'} method="post">
          <input type="hidden" name="csrf" value={session.csrf}/>
          <input type="hidden" name="theme" value={theme}/>
          {active && <Button variant="secondary" onClick={async()=>{
            try{
              const result=await fetch('/auth/check',{method:'POST',body:new URLSearchParams({csrf:session.csrf})});
              if(!result.ok)throw Error();
              fail('');notify('Sessão confirmada pelo servidor.');
            }catch{fail('Sessão indisponível. Recarregue a página.');show(undefined);}
          }}>Verificar sessão</Button>}
          <Button type="submit">{active?'Sair':'Entrar'}</Button>
        </form>:error?<Button onClick={()=>location.reload()}>Tentar novamente</Button>:<Skeleton/>}
        <div className="legal-links"><Link href="/legal?view=rights">{copy.rights}</Link></div>
  </AuthLayout>;
}
