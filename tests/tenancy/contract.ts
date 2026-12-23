import type { TenantExecutor, TenantTransactions } from '../../apps/api/src/tenancy/transaction.js';
import type { RuntimePool } from '../../apps/api/src/database.module.js';

type Equal<A,B> = [A,B] extends [B,A] ? true : false;
type Check<T extends true> = T;
export type ScopeKeys = Check<Equal<keyof TenantExecutor, 'tenantId' | 'action'>>;
export type ServiceKeys = Check<Equal<keyof TenantTransactions, 'run'>>;
export type Dependencies = Check<Equal<ConstructorParameters<typeof TenantTransactions>, [RuntimePool]>>;
export type CallbackScope = Check<Equal<Parameters<Parameters<TenantTransactions['run']>[2]>[0], TenantExecutor>>;
