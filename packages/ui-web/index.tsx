'use client';
import { useId, type ButtonHTMLAttributes, type InputHTMLAttributes, type ReactNode } from 'react';
import { AlertCircle, CheckCircle2, Info } from 'lucide-react';
type Variant='primary'|'secondary'|'ghost'|'destructive';
export function Button({variant='primary',loading=false,children,disabled,...props}:ButtonHTMLAttributes<HTMLButtonElement>&{variant?:Variant;loading?:boolean}) {
  return <button {...props} type={props.type??'button'} disabled={disabled||loading} aria-busy={loading} className={`cf-button cf-button--${variant}`}>{children}{loading&&<span className="cf-visually-hidden" role="status">Carregando</span>}</button>;
}
export function Surface({children}: {children:ReactNode}) {return <section className="cf-surface">{children}</section>}
export function StatusNotice({kind='info',children}:{kind?:'success'|'error'|'info';children:ReactNode}) {
  const Icon=kind==='success'?CheckCircle2:kind==='error'?AlertCircle:Info;
  return <div className={`cf-notice cf-notice--${kind}`} role={kind==='error'?'alert':'status'}><Icon size={20} aria-hidden="true"/><span>{children}</span></div>;
}
export function TextField({label,error,id,...props}: InputHTMLAttributes<HTMLInputElement>&{label:string;error?:string}) {
  const generated=useId(); const inputId=id??generated;
  return <div className="cf-field"><label htmlFor={inputId}>{label}</label><input {...props} id={inputId} aria-invalid={!!error} aria-describedby={error?`${inputId}-error`:undefined}/>{error&&<span id={`${inputId}-error`} className="cf-error">{error}</span>}</div>;
}
export function Skeleton() {return <div className="cf-skeleton" role="status"><span className="cf-visually-hidden">Carregando</span></div>}
export function EmptyState({title,description,action}:{title:string;description:string;action?:ReactNode}) {
  return <div className="cf-empty"><strong>{title}</strong><p>{description}</p>{action}</div>;
}
