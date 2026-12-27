export type Health = { status: 'ok' | 'unavailable'; version: string };
export function parseHealth(value: unknown): Health;
export const buildId: string;

export type LegalLocale='pt-BR'|'en-US';
export type LegalKey='terms'|'privacy_notice';
export type LegalAction='terms_accepted'|'notice_acknowledged'|'grant'|'revoke';
export interface LegalDocument {
  key:LegalKey; revision:number; minimum:number; effective_at:string;
  materiality:'editorial'|'material'; locales:LegalLocale[];
}
export interface LegalText extends Pick<LegalDocument,'key'|'revision'|'effective_at'|'materiality'> {
  locale:LegalLocale; document_text_id:string; hash:string; content:string;
}
export type LegalStatus={complete:boolean;documents:(LegalDocument & {accepted:boolean})[]};
export interface Preference {
  purpose_version_id:string; revision:number; label:string; description:string; granted:boolean;
}
export interface LegalHistory {
  action:LegalAction; occurred_at:string; revision:number; key:LegalKey|null; locale:LegalLocale|null;
  label:string|null; hash:string|null;
}
export type LegalDecision={idempotency_key:string} & (
  {document_text_id:string;action:'terms_accepted'|'notice_acknowledged'} |
  {purpose_version_id:string;action:'grant'|'revoke'}
);
