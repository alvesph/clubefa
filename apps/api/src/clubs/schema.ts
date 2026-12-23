import { sql } from 'drizzle-orm';
import { check, pgSchema, text, timestamp, unique, uuid } from 'drizzle-orm/pg-core';

const clubs = pgSchema('clubs');
const instant = (key: string) => timestamp(key, { withTimezone: true, precision: 3 });
const timestamps = () => ({
  createdAt: instant('created_at').defaultNow().notNull(),
  updatedAt: instant('updated_at').defaultNow().notNull(),
});

export const registry = clubs.table('registry_entry', {
  id: uuid('id').primaryKey().defaultRandom(),
  canonicalKey: text('canonical_key').notNull().unique('registry_key_unique'),
  name: text('name').notNull(),
  aliases: text('aliases').array().notNull().default(sql`'{}'::text[]`),
  city: text('city').notNull(),
  region: text('region').notNull(),
  country: text('country').notNull(),
  sport: text('sport').notNull(),
  sourceRef: text('source_ref').notNull(),
  sourceReviewedAt: instant('source_reviewed_at'),
  state: text('state', { enum: ['cataloged', 'retired'] }).notNull().default('cataloged'),
  ...timestamps(),
}, t => [
  check('registry_state', sql`${t.state} IN ('cataloged','retired')`),
  check('registry_key', sql`${t.canonicalKey} ~ '^[^[:space:]]+$'`),
  check('registry_aliases', sql`coalesce(array_ndims(${t.aliases}),1) = 1 AND array_position(${t.aliases}, NULL) IS NULL`),
  ...[t.name,t.city,t.region,t.country,t.sport,t.sourceRef].map(c =>
    check('registry_present_' + c.name, sql`${c} ~ '[^[:space:]]'`)),
]);

export const tenants = clubs.table('club', {
  id: uuid('id').primaryKey().defaultRandom(),
  registryEntryId: uuid('registry_entry_id').notNull().references(() => registry.id),
  slugNormalized: text('slug_normalized').notNull(),
  status: text('status', { enum: ['provisioned', 'active', 'suspended'] }).notNull().default('provisioned'),
  verifiedAt: instant('verified_at'),
  ...timestamps(),
}, t => [
  unique('club_registry_unique').on(t.registryEntryId),
  unique('club_slug_unique').on(t.slugNormalized),
  check('club_status', sql`${t.status} IN ('provisioned','active','suspended')`),
  check('club_verification', sql`${t.status} <> 'active' OR ${t.verifiedAt} IS NOT NULL`),
  check('club_slug_format', sql`length(${t.slugNormalized}) BETWEEN 3 AND 63 AND
    ${t.slugNormalized} COLLATE "C" ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'`),
  check('club_slug_reserved', sql`${t.slugNormalized} NOT IN
    ('admin','api','auth','login','logout','signup','register','clubefa','www','app',
     'assets','static','explorar','jogos','perfil','meu-clube')`),
]);

// No licensed assets or custom accents approved in P03-002.
export const branding = clubs.table('club_branding', {
  clubId: uuid('club_id').primaryKey().references(() => tenants.id),
  placeholder: text('placeholder').notNull().default('neutral'),
  updatedAt: instant('updated_at').defaultNow().notNull(),
}, t => [check('branding_neutral', sql`${t.placeholder} = 'neutral'`)]);
