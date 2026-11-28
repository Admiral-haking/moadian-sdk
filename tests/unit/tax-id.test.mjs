import test from 'node:test';
import assert from 'node:assert/strict';
import { generateTaxId } from '../../dist/esm/index.js';

test('tax ID input boundaries preserve exact 40-bit serial and UTC epoch days', () => {
  assert.equal(generateTaxId('000000', 0n, new Date(0)).length, 22);
  assert.equal(generateTaxId('ABC123', 0xffffffffffn, new Date(0xfffff * 86400000)).slice(6, 21), 'FFFFFFFFFFFFFFF');
  for (const memory of ['', 'abcdef', 'ABC12!', undefined])
    assert.throws(() => generateTaxId(memory, 1, new Date(0)), e => e.field === 'memoryId');
  for (const serial of [-1, -1n, 1.5, NaN, Infinity, undefined, '1', 0x10000000000n])
    assert.throws(() => generateTaxId('ABCDEF', serial, new Date(0)), e => e.field === 'serial');
  for (const date of [undefined, new Date(NaN), new Date(-1), new Date(0x100000 * 86400000)])
    assert.throws(() => generateTaxId('ABCDEF', 1, date), e => e.field === 'createdAt');
});

// TaxIdProviderImpl.java: epoch-day hex(5), serial hex(10), Verhoeff check digit.
test('tax ID generator encodes epoch day and serial with the reference check digit', () => {
  assert.equal(generateTaxId('ABCDEF', 1, new Date(0)), 'ABCDEF0000000000000017');
  assert.equal(generateTaxId('ABC123', 0xffffffffffn, new Date(0xfffff * 86400000)), 'ABC123FFFFFFFFFFFFFFF0');
  assert.equal(generateTaxId('000000', 0, new Date(0)), '0000000000000000000003');
  assert.equal(generateTaxId('ABCDEF', 1, new Date(86399999)), generateTaxId('ABCDEF', 1, new Date(0)));
  assert.notEqual(generateTaxId('ABCDEF', 1, new Date(86400000)), generateTaxId('ABCDEF', 1, new Date(0)));
});
