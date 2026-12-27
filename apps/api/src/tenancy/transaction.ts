import { authenticatedActor } from '../auth/auth.module.js';
import { Injectable, Module } from '@nestjs/common';
import { DatabaseModule, RuntimePool } from '../database.module.js';
import { TenantPolicy, type Action } from './internal/policy.js';
import { TransactionRunner } from './internal/runner.js';

// Future additions must be reviewed domain operations, never SQL or a client.
export interface TenantExecutor {
  readonly tenantId: string;
  readonly action: Action;
}

@Injectable()
export class TenantTransactions {
  readonly #runner: TransactionRunner<TenantExecutor>;

  constructor(pool: RuntimePool) {
    // No injectable authority, permission matrix or repository factory.
    const policy = new TenantPolicy({
      authenticatedActor,
      effectiveBinding: async () => null,
    }, new Map());
    this.#runner = new TransactionRunner(pool, policy, ({ tenantId, action }) => ({ tenantId, action }));
  }

  run<T>(tenantId: string, action: Action, work: (tx: TenantExecutor) => Promise<T>): Promise<T> {
    return this.#runner.run(tenantId, action, work);
  }
}

@Module({
  imports: [DatabaseModule],
  providers: [TenantTransactions],
  exports: [TenantTransactions],
})
export class TenancyModule {}
