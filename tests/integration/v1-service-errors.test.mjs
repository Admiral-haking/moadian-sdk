import test from 'node:test';
import assert from 'node:assert/strict';
import { generateKeyPairSync } from 'node:crypto';
import { MoadianV1Client } from '../../dist/esm/v1/index.js';
const { privateKey } = generateKeyPairSync('rsa', { modulusLength: 2048 });

test('V1 error codes filter malformed entries and preserve HTTP-only failure status', async () => {
  const { V1ServiceError } = await import('../../dist/esm/v1/index.js');
  assert.deepEqual(new V1ServiceError(400, [null, {}, { code: 'secret' }, { code: '04111' }]).errorCodes, ['04111']);
  const client = new MoadianV1Client({ fiscalId: 'ABCDEF', privateKey, fetch: async () => new Response(JSON.stringify({ result: { data: {} } }), { status: 503 }) });
  await assert.rejects(client.getToken(), e => e instanceof V1ServiceError && e.httpStatus === 503);
});

test('V1 exposes HTTP status and service error codes while redacting response messages', async () => {
  for (const status of [200, 401]) {
    for (const payload of [{ errors: [{ code: '4101', message: 'sensitive-response' }] }, { result: { errors: [{ code: '4101', message: 'sensitive-response' }], data: {} } }]) {
      const client = new MoadianV1Client({ fiscalId: 'ABCDEF', privateKey, fetch: async () => new Response(JSON.stringify(payload), { status }) });
      await assert.rejects(client.getToken(), error => {
        assert.equal(error.name, 'V1ServiceError');
        assert.equal(error.httpStatus, status);
        assert.deepEqual(error.errorCodes, ['4101']);
        assert.equal(JSON.stringify(error).includes('sensitive-response'), false);
        return true;
      });
    }
  }
});
