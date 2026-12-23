import { Injectable } from '@nestjs/common';
import { eq } from 'drizzle-orm';
import { drizzle } from 'drizzle-orm/node-postgres';
import { RuntimePool } from '../database.module.js';
import { branding, registry, tenants } from './schema.js';

type Entry = typeof registry.$inferSelect;
type Facts = Pick<Entry, 'name' | 'aliases' | 'city' | 'region' | 'country' | 'sport' | 'sourceRef'>;

function fold(value: string) {
  return value.normalize('NFKD').replace(/\p{M}/gu, '').toLowerCase().trim().replace(/\s+/g, ' ');
}

// Advisory only. Never derive a canonical key, tenant or slug from these matches.
export function reviewCandidates(input: Facts, entries: Entry[]) {
  const names = new Set([input.name, ...input.aliases].map(fold).filter(Boolean));
  return entries.filter(entry => {
    if (input.sourceRef.trim() && entry.sourceRef === input.sourceRef) return true;
    const context = ['city', 'region', 'country', 'sport'] as const;
    return context.every(key => fold(input[key]) === fold(entry[key]))
      && [entry.name, ...entry.aliases].some(name => names.has(fold(name)));
  }).map(entry => entry.id);
}

// Internal reads only. No routes, public exports or runtime grants in P03-002.
@Injectable()
export class ClubsRepository {
  private readonly db;
  constructor(pool: RuntimePool) { this.db = drizzle(pool); }

  async findEntry(id: string) {
    const [entry] = await this.db.select().from(registry).where(eq(registry.id,id));
    return entry ?? null;
  }

  async findTenant(registryEntryId: string) {
    const [row] = await this.db.select({
      id: tenants.id, status: tenants.status, slug: tenants.slugNormalized,
      placeholder: branding.placeholder,
    }).from(tenants).leftJoin(branding,eq(branding.clubId,tenants.id))
      .where(eq(tenants.registryEntryId, registryEntryId));
    return row ? { ...row, placeholder: row.placeholder ?? 'neutral' } : null;
  }
}
