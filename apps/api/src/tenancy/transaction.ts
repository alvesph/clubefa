import { Injectable, Module } from '@nestjs/common';
import type { QueryResultRow } from 'pg';
import { DatabaseModule, RuntimePool } from '../database.module.js';
import { TenantPolicy, type Action } from './policy.js';

export interface TenantExecutor {
  readonly tenantId: string;
  readonly action: Action;
  query<Row extends QueryResultRow>(sql: string, values: unknown[]): Promise<Row[]>;
}

function audit(outcome: 'denied' | 'committed' | 'failed') {
  process.stdout.write(JSON.stringify({ event: 'tenant.transaction', outcome }) + '\n');
}

@Injectable()
export class TenantTransactions {
  constructor(private readonly pool: RuntimePool, private readonly policy: TenantPolicy) {}

  async run<T>(tenantId: string, action: Action, work: (tx: TenantExecutor) => Promise<T>): Promise<T> {
    const scope = await this.policy.resolve(tenantId, action);
    if (!scope) {
      audit('denied');
      throw new Error('tenant_access_denied');
    }

    let client;
    let discard = false;
    try {
      client = await this.pool.connect();
      const connection = client;
      await connection.query('BEGIN');
      await connection.query(`SELECT set_config('clubefa.actor', $1, true),
        set_config('clubefa.tenant', $2, true), set_config('clubefa.action', $3, true)`,
        [scope.actorId, scope.tenantId, scope.action]);

      let open = true;
      const executor: TenantExecutor = {
        tenantId: scope.tenantId,
        action: scope.action,
        async query<Row extends QueryResultRow>(sql: string, values: unknown[]) {
          if (!open) throw new Error('tenant_scope_closed');
          try {
            return (await connection.query<Row>(sql, values)).rows;
          } catch {
            throw new Error('tenant_query_failed');
          }
        },
      };
      let result: T;
      try {
        result = await work(Object.freeze(executor));
      } finally {
        open = false;
      }
      // PostgreSQL can acknowledge COMMIT as ROLLBACK after a swallowed statement error.
      if ((await connection.query('COMMIT')).command !== 'COMMIT') throw new Error();
      audit('committed');
      return result;
    } catch {
      if (client) {
        try { await client.query('ROLLBACK'); } catch { discard = true; }
      }
      audit('failed');
      throw new Error('tenant_transaction_failed');
    } finally {
      client?.release(discard);
    }
  }
}

// No authenticated source or approved domain permissions in P03-003.
@Module({
  imports: [DatabaseModule],
  providers: [
    { provide: TenantPolicy, useFactory: () => new TenantPolicy({
      authenticatedActor: async () => null,
      effectiveBinding: async () => null,
    }, new Map()) },
    TenantTransactions,
  ],
  exports: [TenantTransactions],
})
export class TenancyModule {}
