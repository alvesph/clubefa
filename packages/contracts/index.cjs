'use strict';
function parseHealth(value) {
  if (!value || typeof value !== 'object' || !['ok','unavailable'].includes(value.status) || typeof value.version !== 'string') {
    throw new Error('invalid_health_contract');
  }
  return {status:value.status, version:value.version};
}
module.exports={parseHealth};
