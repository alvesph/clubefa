import type {ReactNode} from 'react';
import {Surface,ThemeToggle} from '@clubefa/ui-web';

export function AuthLayout({theme,toggle,children}:{
  theme:'light'|'dark';
  toggle:()=>void;
  children:ReactNode;
}){
  return <div className="cf-theme-root auth-screen" data-theme={theme}>
    <div className="auth-tools"><ThemeToggle theme={theme} toggle={toggle}/></div>
    <main>
      <strong className="auth-brand">ClubeFã</strong>
      <Surface>{children}</Surface>
    </main>
  </div>;
}
