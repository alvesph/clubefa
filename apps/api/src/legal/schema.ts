import {sql} from 'drizzle-orm';
import {check,foreignKey,integer,pgSchema,text,timestamp,unique,uuid,boolean,bigint} from 'drizzle-orm/pg-core';
import {userAccounts} from '../identity/schema.js';

export const legal=pgSchema('legal_privacy');
const id=()=>uuid('id').defaultRandom().primaryKey();
const time=(name:string)=>timestamp(name,{withTimezone:true}).notNull().defaultNow();

export const documents=legal.table('document',{
  id:id(), key:text('key').notNull().unique(), scope:text('scope').notNull().default('global'),
},t=>[check('global_document',sql`${t.scope}='global' AND ${t.key} IN ('terms','privacy_notice')`)]);

export const releases=legal.table('document_release',{
  id:id(), documentId:uuid('document_id').notNull().references(()=>documents.id),
  revision:integer('revision').notNull(), materiality:text('materiality').notNull(),
  status:text('status').notNull().default('published'),
  publishedAt:time('published_at'), effectiveAt:time('effective_at'),
},t=>[
  unique('document_revision').on(t.documentId,t.revision),
  unique('document_release_pair').on(t.documentId,t.id),
  check('published_only',sql`${t.status}='published' AND ${t.revision}>0 AND ${t.materiality} IN ('material','editorial') AND ${t.effectiveAt}>=${t.publishedAt}`),
]);

export const texts=legal.table('document_text',{
  id:id(), releaseId:uuid('release_id').notNull().references(()=>releases.id),
  locale:text('locale').notNull(), content:text('content').notNull(),
  hash:text('hash').notNull(),
},t=>[
  unique('release_locale').on(t.releaseId,t.locale),
  check('plain_document',sql`${t.locale} IN ('pt-BR','en-US') AND length(trim(${t.content}))>0 AND ${t.content} NOT LIKE '%<%'`),
]);

export const requirements=legal.table('document_requirement',{
  documentId:uuid('document_id').primaryKey().references(()=>documents.id),
  currentId:uuid('current_id').notNull(), minimumId:uuid('minimum_id').notNull(),
},t=>[t.currentId,t.minimumId].map(column=>foreignKey({
  columns:[t.documentId,column],foreignColumns:[releases.documentId,releases.id],
  name:'requirement_'+column.name,
})));

export const purposes=legal.table('consent_purpose_version',{
  id:id(), purposeKey:text('purpose_key').notNull(), revision:integer('revision').notNull(),
  labelPt:text('label_pt').notNull(), labelEn:text('label_en').notNull(),
  descriptionPt:text('description_pt').notNull(), descriptionEn:text('description_en').notNull(),
  active:boolean('active').notNull().default(false),
},t=>[unique('purpose_revision').on(t.purposeKey,t.revision),check('positive_revision',sql`${t.revision}>0`)]);

const event=()=>({
  id:id(), accountId:uuid('account_id').notNull().references(()=>userAccounts.id),
  action:text('action').notNull(), idempotencyKey:uuid('idempotency_key').notNull(),
  occurredAt:timestamp('occurred_at',{withTimezone:true}).notNull().default(sql`clock_timestamp()`),
});
export const acceptances=legal.table('acceptance_event',{
  ...event(), documentTextId:uuid('document_text_id').notNull().references(()=>texts.id),
},t=>[
  unique('acceptance_once').on(t.accountId,t.documentTextId),
  unique('acceptance_request').on(t.accountId,t.idempotencyKey),
  check('acceptance_action',sql`${t.action} IN ('terms_accepted','notice_acknowledged')`),
]).enableRLS();
export const consents=legal.table('consent_event',{
  ...event(), purposeVersionId:uuid('purpose_version_id').notNull().references(()=>purposes.id),
  sequence:bigint('sequence',{mode:'bigint'}).generatedAlwaysAsIdentity().unique(),
},t=>[unique('consent_request').on(t.accountId,t.idempotencyKey),
  check('consent_action',sql`${t.action} IN ('grant','revoke')`),
]).enableRLS();
