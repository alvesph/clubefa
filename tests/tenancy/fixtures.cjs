const { TenantPolicy } = require('../../apps/api/dist/tenancy/internal/policy.js');
const [actorA,actorB,a,b] = [1,2,3,4].map(n=>'90000000-0000-4000-8000-00000000000'+n);
const grants = new Map([
  ['writer',new Set(['select','insert','update','delete'])],
  ['reader',new Set(['select'])],
]);
function policy(actorId, overrides={}) {
  return new TenantPolicy({
    authenticatedActor: async()=>actorId,
    effectiveBinding: async(id,tenantId)=>{
      if ((id===actorA && tenantId===a) || (id===actorB && tenantId===b)) {
        return {actorId:id,tenantId,role:'writer',enabled:true};
      }
      return null;
    },
    ...overrides,
  },grants);
}
module.exports={actorA,actorB,a,b,policy};
