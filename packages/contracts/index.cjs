'use strict';
function parseHealth(value) {
  if (!value || typeof value !== 'object' || !['ok','unavailable'].includes(value.status) || typeof value.version !== 'string') {
    throw new Error('invalid_health_contract');
  }
  return {status:value.status, version:value.version};
}
const buildId = require('./build-id.json');
if (!/^[a-f0-9]{20}$/.test(buildId)) throw new Error('invalid_build_id');
module.exports={parseHealth, buildId};
