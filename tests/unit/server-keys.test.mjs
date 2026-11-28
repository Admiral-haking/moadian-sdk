import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as sdk from '../../dist/esm/index.js';
import {credentials} from '../fixtures/helpers.mjs';

const key = (id, purpose = 1) => ({id, key: `PUBLIC-${id}`, algorithm: 'RSA', purpose});

test('[RC_TICS §6 pp.17–18] malformed key collections produce a field diagnostic', () => {
  assert.throws(() => sdk.selectServerKey({}), e => e instanceof sdk.ValidationError && e.field === 'publicKeys');
});

test('[RC_TICS §6 p.17–18] one purpose-one server key is selected automatically', () => {
  const selected = sdk.selectServerKey([key('one'), key('other', 2)]);
  assert.equal(selected.id, 'one');
});

test('[RC_TICS §6 p.17–18] multiple purpose-one keys require the configured keyId', () => {
  const keys = [key('one'), key('two')];
  assert.throws(() => sdk.selectServerKey(keys), error => error instanceof sdk.ValidationError && error.field === 'keyId');
  assert.equal(sdk.selectServerKey(keys, 'two').id, 'two');
  assert.throws(() => sdk.selectServerKey(keys, 'missing'), error => error instanceof sdk.ValidationError && error.field === 'keyId');
});

test('[UG-11; RC_TICS §6 p.17–18] absence of a purpose-one encryption key is a contract boundary', () => {
  assert.throws(() => sdk.selectServerKey([key('signing', 2)]), error => error instanceof sdk.ContractGapError && error.gap === 'UG-11' && error.code === 'SERVER_ENCRYPTION_KEY_UNAVAILABLE');
});

test('[RC_TICS §4 p.6; §6 p.17–18] client accepts explicit baseUrl and keyId without changing construction', () => {
  const value = credentials();
  assert.doesNotThrow(() => new sdk.MoadianClient({...value, clientId: 'ZZZZZZ', baseUrl: 'https://example.invalid/api/', keyId: 'two'}));
});
