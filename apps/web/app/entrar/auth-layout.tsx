'use client';
import {useEffect,useState,type ReactNode} from 'react';
import type {LegalLocale} from '@clubefa/contracts';
import {Surface,useTheme} from '@clubefa/ui-web';
import {labels} from '../legal/labels';
import './login.css';

function preferred():LegalLocale{
  const selected=new URLSearchParams(location.search).get('locale');
  if(selected==='en-US'||selected==='pt-BR'){
    try{
      localStorage.setItem('cf-locale',selected);
      const url=new URL(location.href);
      url.searchParams.delete('locale');
      history.replaceState(history.state,'',url);
    }catch{/* URL preference only. */}
    return selected;
  }
  try{
    const saved=localStorage.getItem('cf-locale');
    if(saved==='pt-BR'||saved==='en-US')return saved;
  }catch{/* Storage can be unavailable. */}
  for(const tag of navigator.languages?.length?navigator.languages:[navigator.language]){
    if(/^pt(-|$)/i.test(tag))return 'pt-BR';
    if(/^en(-|$)/i.test(tag))return 'en-US';
  }
  return 'pt-BR';
}
export function useLanguage(){
  const [locale,set]=useState<LegalLocale>();
  useEffect(()=>{
    const sync=()=>{const value=preferred();document.documentElement.lang=value;set(value);};
    sync();
    const update=(event:StorageEvent)=>{
      if(event.key==='cf-locale')location.reload();
    };
    window.addEventListener('storage',update);
    return ()=>window.removeEventListener('storage',update);
  },[]);
  return locale;
}
export function AuthLayout({locale,children,wide=false}:{locale:LegalLocale;children:ReactNode;wide?:boolean}){
  const {theme}=useTheme();
  const alternate=locale==='pt-BR'?'en-US':'pt-BR';
  const params=new URLSearchParams(location.search);
  params.set('locale',alternate);
  const t=labels[locale];
  return <div className="cf-theme-root auth-screen" data-theme={theme} lang={locale}>
    <main className={wide?'auth-wide':''}>
      <strong className="auth-brand">ClubeFã</strong>
      <Surface>{children}</Surface>
      <footer className="legal-links">
        <a href="/legal?view=terms">{t.terms}</a>
        <a href="/legal?view=privacy_notice">{t.privacy_notice}</a>
        <a href="/legal?view=rights">{t.rights}</a>
        <a href={'?'+params.toString()} hrefLang={alternate} lang={alternate}>
          {alternate==='en-US'?'English':'Português'}
        </a>
      </footer>
      <small className="auth-caption">{t.fixture}</small>
    </main>
  </div>;
}
