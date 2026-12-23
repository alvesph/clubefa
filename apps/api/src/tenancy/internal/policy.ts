export type Action = 'select' | 'insert' | 'update' | 'delete';
export type Scope = Readonly<{ actorId: string; tenantId: string; action: Action }>;

// Both lookups belong to trusted server adapters, never request DTOs.
export interface Authority {
  authenticatedActor(): Promise<string | null>;
  effectiveBinding(actorId: string, tenantId: string): Promise<{
    actorId: string; tenantId: string; role: string; enabled: boolean;
  } | null>;
}

const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;
const actions = new Set<Action>(['select','insert','update','delete']);

export class TenantPolicy {
  constructor(
    private readonly authority: Authority,
    private readonly grants: ReadonlyMap<string, ReadonlySet<Action>>,
  ) {}

  async resolve(tenantId: string, action: Action): Promise<Scope | null> {
    if (typeof tenantId !== 'string' || !uuid.test(tenantId) || !actions.has(action)) return null;
    try {
      const actorId = await this.authority.authenticatedActor();
      if (typeof actorId !== 'string' || !uuid.test(actorId)) return null;
      const binding = await this.authority.effectiveBinding(actorId, tenantId);
      if (binding?.enabled !== true || binding.actorId !== actorId || binding.tenantId !== tenantId
        || !this.grants.get(binding.role)?.has(action)) return null;
      return Object.freeze({ actorId, tenantId, action });
    } catch {
      return null;
    }
  }
}
