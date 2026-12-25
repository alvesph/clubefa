'use client';
import {useEffect,useState} from 'react';
import {Button,Surface,Skeleton,StatusNotice} from '@clubefa/ui-web';
import './login.css';

export default function Login(){
  const [dark,theme]=useState(false);
  const [session,show]=useState<{authenticated:boolean;csrf:string}>();
  const [error,fail]=useState('');
  const [message,notify]=useState('');
  useEffect(()=>{
    const load=async()=>{
      try{
        const result=await fetch('/auth/session',{cache:'no-store'});
        if(!result.ok)throw Error();
        const data=await result.json();
        theme(localStorage.getItem('cf-theme')==='dark');
        if(location.search.includes('erro='))fail('Não foi possível concluir a operação. Tente novamente.');
        if(!data.authenticated)notify(location.pathname==='/signed-out'?'Você saiu da sua conta.':'');
        show(data);
      }catch{show(undefined);fail('Serviço temporariamente indisponível.');}
    };
    void load();
    const restore=(event:PageTransitionEvent)=>{if(event.persisted)void load();};
    window.addEventListener('pageshow',restore);
    window.addEventListener('focus',load);
    return ()=>{window.removeEventListener('focus',load);window.removeEventListener('pageshow',restore);};
  },[]);
  const active=session?.authenticated;
  return <div className="auth-screen" data-theme={dark?'dark':'light'}>
    <main>
      <header><strong>ClubeFã</strong><Button variant="secondary" onClick={()=>{
        localStorage.setItem('cf-theme',dark?'light':'dark');theme(!dark);
      }}>{dark?'Tema Light':'Tema Dracula'}</Button></header>
      <Surface>
        <p className="auth-label">AMBIENTE DE TESTE</p>
        <h1>{active?'Sessão ativa':'Entre no ClubeFã'}</h1>
        <p className="secondary">{active?'Você está usando uma conta fictícia, sem acesso à gestão de clubes.':'Use somente a conta fictícia fornecida para esta validação. O cadastro está desativado.'}</p>
        {error && <StatusNotice kind="error">{error}</StatusNotice>}
        {message && !error && <StatusNotice kind="success">{message}</StatusNotice>}
        {session?<form action={active?'/auth/logout':'/auth/login'} method="post">
          <input type="hidden" name="csrf" value={session.csrf}/>
          {active && <Button variant="secondary" onClick={async()=>{
            try{
              const result=await fetch('/auth/check',{method:'POST',body:new URLSearchParams({csrf:session.csrf})});
              if(!result.ok)throw Error();
              fail('');notify('Sessão confirmada pelo servidor.');
            }catch{fail('Sessão indisponível. Recarregue a página.');show(undefined);}
          }}>Verificar sessão</Button>}
          <Button type="submit">{active?'Sair':'Entrar com Keycloak'}</Button>
        </form>:error?<Button onClick={()=>location.reload()}>Tentar novamente</Button>:<Skeleton/>}
      </Surface>
    </main>
  </div>;
}
