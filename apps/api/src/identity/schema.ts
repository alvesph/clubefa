import { sql } from 'drizzle-orm';
import { check, index, pgSchema, text, timestamp, unique, uuid } from 'drizzle-orm/pg-core';

const identity = pgSchema('identity');
export const accountStates = ['active', 'suspended', 'deletion_requested'] as const;

function timestamps() {
  return {
    createdAt: timestamp('created_at', { withTimezone: true, precision: 3 }).defaultNow().notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true, precision: 3 }).defaultNow().notNull(),
  };
}

export const userAccounts = identity.table('user_account', {
  id: uuid('id').primaryKey().defaultRandom(),
  displayName: text('display_name').notNull(),
  contactEmail: text('contact_email'),
  status: text('status', { enum: accountStates }).notNull().default('active'),
  ...timestamps(),
}, t => [
  check('account_name_present', sql`${t.displayName} ~ '[^[:space:]]'`),
  check('account_email_present', sql`${t.contactEmail} IS NULL OR ${t.contactEmail} ~ '[^[:space:]]'`),
  check('account_status_valid', sql`${t.status} IN ('active', 'suspended', 'deletion_requested')`),
]);

export const externalIdentities = identity.table('external_identity', {
  id: uuid('id').primaryKey().defaultRandom(),
  userId: uuid('user_id').notNull().references(() => userAccounts.id),
  issuer: text('issuer').notNull(),
  subject: text('subject').notNull(),
  verifiedAt: timestamp('verified_at', { withTimezone: true, precision: 3 }),
  ...timestamps(),
}, t => [
  unique('external_identity_key').on(t.issuer, t.subject),
  index('external_identity_user_idx').on(t.userId),
  check('identity_issuer_present', sql`${t.issuer} ~ '[^[:space:]]'`),
  check('identity_subject_present', sql`${t.subject} ~ '[^[:space:]]'`),
]);

// Retain reservations even after account deletion. No application role can release one.
export const fanHandles=identity.table('fan_handle',{
  handle:text('handle').primaryKey(),
  accountId:uuid('account_id').unique('fan_handle_account').references(()=>userAccounts.id,{onDelete:'set null'}),
},t=>[
  check('fan_handle_format',sql`${t.handle} COLLATE "C" ~ '^[a-z0-9_]{3,24}$'`),
  check('fan_handle_reserved',sql`${t.handle} NOT IN ('admin','api','auth','login','logout','signup','register','clubefa','www','app','assets','static','explorar','jogos','perfil','meu_clube','suporte','support','oficial','official','root','cadastro','legal','privacidade','staff','moderador')`),
]);
