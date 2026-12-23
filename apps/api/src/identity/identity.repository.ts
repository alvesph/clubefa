import { Injectable } from '@nestjs/common';
import { and, eq } from 'drizzle-orm';
import { drizzle } from 'drizzle-orm/node-postgres';
import { RuntimePool } from '../database.module.js';
import { externalIdentities, userAccounts } from './schema.js';

const accountFields = {
  id: userAccounts.id,
  displayName: userAccounts.displayName,
  status: userAccounts.status,
  createdAt: userAccounts.createdAt,
  updatedAt: userAccounts.updatedAt,
};

@Injectable()
export class IdentityRepository {
  private readonly db;
  constructor(pool: RuntimePool) {
    this.db = drizzle(pool);
  }

  // Drizzle errors may include query parameters. Keep them inside this adapter.
  private async lookup<T>(query: PromiseLike<T[]>): Promise<T | null> {
    try {
      return (await query)[0] ?? null;
    } catch {
      throw new Error('identity_lookup_failed');
    }
  }

  async findById(id: string) {
    if (typeof id !== 'string' || !/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i.test(id)) {
      throw new TypeError('invalid_account_id');
    }
    return this.lookup(this.db.select(accountFields).from(userAccounts)
      .where(eq(userAccounts.id, id)).limit(1));
  }

  async findByExternalIdentity(issuer: string, subject: string) {
    for (const value of [issuer, subject]) {
      if (typeof value !== 'string' || !value.trim() || value.includes('\0')) {
        throw new TypeError('invalid_external_identity');
      }
    }
    return this.lookup(this.db.select(accountFields).from(userAccounts)
      .innerJoin(externalIdentities, eq(userAccounts.id, externalIdentities.userId))
      .where(and(eq(externalIdentities.issuer, issuer), eq(externalIdentities.subject, subject)))
      .limit(1));
  }
}
