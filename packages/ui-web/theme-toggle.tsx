'use client';
import {useState,useSyncExternalStore} from 'react';
import {Moon,Sun} from 'lucide-react';

const key='cf-theme';
const query='(prefers-color-scheme: dark)';
type Theme='light'|'dark';

function preference():Theme {
  try {
    const saved=localStorage.getItem(key);
    if(saved==='light'||saved==='dark')return saved;
  } catch { /* Private browsing may restrict storage. */ }
  return window.matchMedia?.(query).matches?'dark':'light';
}
function subscribe(update:()=>void){
  const media=window.matchMedia?.(query);
  media?.addEventListener('change',update);
  window.addEventListener('storage',update);
  window.addEventListener('pageshow',update);
  window.addEventListener(key,update);
  return ()=>{
    media?.removeEventListener('change',update);
    window.removeEventListener('storage',update);
    window.removeEventListener('pageshow',update);
    window.removeEventListener(key,update);
  };
}
export function useTheme(){
  const preferred=useSyncExternalStore(subscribe,preference,()=>'light' as const);
  const [temporary,setTemporary]=useState<Theme>();
  const theme=temporary??preferred;
  function toggle(){
    const next=theme==='dark'?'light':'dark';
    try {
      localStorage.setItem(key,next);
      setTemporary(undefined);
      window.dispatchEvent(new Event(key));
    } catch { setTemporary(next); }
  }
  return {theme,toggle};
}

export function ThemeToggle({theme,toggle,locale}:{locale?:string;theme:Theme;toggle:()=>void}){
  const Icon=theme==='dark'?Sun:Moon;
  const label=locale==='en-US'?(theme==='dark'?'Switch to light theme':'Switch to dark theme'):theme==='dark'?'Ativar tema claro':'Ativar tema escuro';
  return <button type="button" className="cf-button cf-button--secondary cf-theme-toggle"
    title={label} aria-label={label} onClick={toggle}>
    <Icon key={theme} size={20} aria-hidden="true" focusable="false"/>
  </button>;
}
