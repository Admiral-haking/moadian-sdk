import test from 'node:test';
import assert from 'node:assert/strict';
import { createAuthorityContext, createAuthorityContextFromSource, loadAuthorityContext } from '../../dist/esm/index.js';

const snapshot = (overrides = {}) => ({
  version: 'products-2026-01',
  effectiveFrom: '2026-01-01T00:00:00Z',
  effectiveTo: '2027-01-01T00:00:00Z',
  products: [{ sstid: '0000000000000', service: true, vatRate: '10.00' }],
  currencies: ['IRR', 'USD'],
  customs: { currency: 'USD', rate: '500000', value: '1000000', foreignValue: '2.0000' },
  contractNumbers: ['123456'],
  ...overrides,
});

test('[Tables29,36,43,52] versioned authority snapshots bind copied control facts', () => {
  const context = createAuthorityContextFromSource(snapshot(), new Date('2026-06-01T00:00:00Z'));
  assert.equal(context.productBankCheck('0000000000000', {}, 0), true);
  assert.equal(context.productIsService('0000000000000', {}, 0), true);
  assert.equal(context.vatRateCheck('0000000000000', '10', {}, 0), true);
  assert.equal(context.currencyCodes.has('USD'), true);
  assert.equal(context.customs.value, '1000000');
  assert.equal(context.thirdPartyContractCheck('123456', {}, 0), true);
  assert.equal(context.thirdPartyContractCheck('654321', {}, 0), false);
});

test('[Tables29,36–39] a source may omit optional interval/customs/contract records', () => {
  const context = createAuthorityContextFromSource({
    version: 'minimal',
    effectiveFrom: '2026-01-01T00:00:00Z',
    products: [{ sstid: '0000000000001', service: false, vatRate: '0' }],
    currencies: ['IRR'],
  }, new Date('2026-06-01T00:00:00Z'));
  assert.equal(context.productIsService('0000000000001', {}, 0), false);
  assert.equal(context.customs, undefined);
  assert.equal(context.thirdPartyContractCheck, undefined);
});

test('[UG-11] authority snapshot requires a valid effective interval and strict source records', () => {
  for (const [bad, field] of [
    [snapshot({ version: '' }), 'authority.version'],
    [snapshot({ effectiveFrom: '2026-01-01' }), 'authority.effectiveFrom'],
    [snapshot({ effectiveTo: '2025-01-01T00:00:00Z' }), 'authority.effectiveTo'],
    [snapshot({ products: 'not-an-array' }), 'authority'],
    [snapshot({ products: [null] }), 'products'],
    [snapshot({ currencies: 'not-an-array' }), 'authority'],
    [snapshot({ currencies: ['IRR', 'bad'] }), 'currencies'],
    [snapshot({ contractNumbers: ['not-numeric'] }), 'authority.contractNumbers'],
    [snapshot({ contractNumbers: 'not-an-array' }), 'authority.contractNumbers'],
    [snapshot({ customs: { rate: '0' } }), 'customs.rate'],
    [snapshot({ customs: [] }), 'customs'],
    [snapshot({ customs: { currency: 'bad' } }), 'customs.currency'],
    [snapshot({ customs: { rate: 'bad' } }), 'decimal'],
    [snapshot({ effectiveFrom: '2026-13-01T00:00:00Z' }), 'authority.effectiveFrom'],
  ]) {
    assert.throws(() => createAuthorityContextFromSource(bad, new Date('2026-06-01T00:00:00Z')), error => error.field === field);
  }
  assert.throws(() => createAuthorityContextFromSource(snapshot(), new Date('2027-01-01T00:00:00Z')), error => error.field === 'authority.asOf');
  assert.throws(() => createAuthorityContextFromSource(snapshot(), 'not-a-date'), error => error.field === 'authority.asOf');
});

test('[Tables29,36,43] direct authority binding rejects malformed runtime records', () => {
  assert.throws(() => createAuthorityContext(undefined), error => error.field === 'authority');
  assert.throws(() => createAuthorityContext({ products: [{ sstid: '0000000000000', service: true, vatRate: '101' }], currencies: ['IRR'] }), error => error.field === 'vatRate');
});

test('[UG-11] explicit source loader fetches only the caller-selected HTTPS URL', async () => {
  const calls = [];
  const context = await loadAuthorityContext({
    url: 'https://authority.invalid/snapshot',
    headers: { authorization: 'caller-owned' },
    asOf: new Date('2026-06-01T00:00:00Z'),
    fetch: async (url, init) => {
      calls.push({ url, init });
      return new Response(JSON.stringify({ payload: snapshot() }), { status: 200 });
    },
    decoder: value => value.payload,
  });
  assert.equal(context.currencyCodes.has('IRR'), true);
  assert.equal(calls[0].init.method, 'GET');
  assert.equal(calls[0].init.headers.authorization, 'caller-owned');
});

test('[UG-11] source loader rejects endpoint, transport, status, JSON and decoder failures', async () => {
  const base = { url: 'https://authority.invalid/snapshot', decoder: value => value };
  await assert.rejects(loadAuthorityContext({ ...base, url: 'not-a-url' }), error => error.field === 'authority.url');
  await assert.rejects(loadAuthorityContext({ ...base, url: 'http://authority.invalid/snapshot' }), error => error.field === 'authority.url');
  await assert.rejects(loadAuthorityContext({ ...base, url: 'https://u:p@authority.invalid/snapshot' }), error => error.field === 'authority.url');
  await assert.rejects(loadAuthorityContext({ ...base, url: 'https://authority.invalid/snapshot#fragment' }), error => error.field === 'authority.url');
  await assert.rejects(loadAuthorityContext({ ...base, decoder: undefined }), error => error.field === 'authority.decoder');
  await assert.rejects(loadAuthorityContext({ ...base, fetch: async () => { throw new Error('private response'); } }), error => error.field === 'authority.url');
  await assert.rejects(loadAuthorityContext({ ...base, fetch: async () => new Response('', { status: 503 }) }), error => error.field === 'authority.url');
  await assert.rejects(loadAuthorityContext({ ...base, fetch: async () => new Response('not-json') }), error => error.field === 'authority.response');
  await assert.rejects(loadAuthorityContext({ ...base, fetch: async () => new Response(JSON.stringify({}), { status: 200 }), decoder: () => { throw new Error('decoder'); } }), error => error.field === 'authority.decoder');
});

test('[UG-11] the loader also supports a default fetch and default clock without adding endpoints', async () => {
  const previous = globalThis.fetch;
  globalThis.fetch = async () => new Response(JSON.stringify(snapshot({ effectiveTo: undefined, customs: undefined, contractNumbers: undefined })), { status: 200 });
  try {
    const context = await loadAuthorityContext({ url: 'https://authority.invalid/snapshot', decoder: value => value });
    assert.equal(context.currencyCodes.has('IRR'), true);
  }
  finally { globalThis.fetch = previous; }
});
