'use client';
import {useEffect,useState,type ReactNode} from 'react';
import type {LegalLocale} from '@clubefa/contracts';
import {Surface,ThemeToggle,useTheme} from '@clubefa/ui-web';
import {labels} from '../legal/labels';
import './login.css';

function preferred(account?:LegalLocale):LegalLocale{
  const selected=new URLSearchParams(location.search).get('locale');
  if(selected==='en-US'||selected==='pt-BR'){
    try{localStorage.setItem('cf-locale',selected);}catch{/* URL preference only. */}
    return selected;
  }
  try{
    const saved=localStorage.getItem('cf-locale');
    if(saved==='pt-BR'||saved==='en-US')return saved;
  }catch{/* Storage can be unavailable. */}
  if(account)return account;
  for(const tag of navigator.languages){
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
  const {theme,toggle}=useTheme();
  const t=labels[locale];
  return <div className="cf-theme-root auth-screen" data-theme={theme} lang={locale}>
    <div className="auth-tools">
      <select aria-label={t.language} value={locale} onChange={e=>{
        const value=e.target.value;
        const url=new URL(location.href);
        try{localStorage.setItem('cf-locale',value);url.searchParams.delete('locale');}
        catch{url.searchParams.set('locale',value);}
        location.replace(url);
      }}>
        <option lang="pt-BR" value="pt-BR">Português</option>
        <option lang="en-US" value="en-US">English</option>
      </select>
      <ThemeToggle theme={theme} toggle={toggle} locale={locale}/>
    </div>
    <main className={wide?'auth-wide':''}>
      <strong className="auth-brand">ClubeFã</strong>
      <Surface>{children}</Surface>
      <footer className="legal-links">
        <a href="/legal?view=terms">{t.terms}</a>
        <a href="/legal?view=privacy_notice">{t.privacy_notice}</a>
        <a href="/legal?view=rights">{t.rights}</a>
      </footer>
      <small className="auth-caption">{t.fixture}</small>
    </main>
  </div>;
}
