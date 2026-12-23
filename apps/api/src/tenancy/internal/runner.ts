import type { QueryResultRow } from 'pg';
import type { RuntimePool } from '../../database.module.js';
import type { TenantPolicy, Action } from './policy.js';

// Only reviewed internal repositories may consume this port. Never export it
// through Nest or pass it to application callbacks, controllers or DTOs.
interface RepositorySql {
  readonly tenantId: string;
  readonly action: Action;
  // SQL structure is fixed by repository code. Bind external values separately.
  query<Row extends QueryResultRow>(sql: string, values: unknown[]): Promise<Row[]>;
}

function audit(outcome: 'denied' | 'committed' | 'failed') {
  process.stdout.write(JSON.stringify({ event: 'tenant.transaction', outcome }) + '\n');
}

export class TransactionRunner<Repositories extends object> {
  constructor(
    private readonly pool: RuntimePool,
    private readonly policy: TenantPolicy,
    private readonly bind: (sql: RepositorySql) => Repositories,
  ) {}

  async run<T>(tenantId: string, action: Action, work: (tx: Readonly<Repositories>) => Promise<T>): Promise<T> {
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
      const executor: RepositorySql = {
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
        const repositories = this.bind(Object.freeze(executor));
        result = await work(Object.freeze(repositories));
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
