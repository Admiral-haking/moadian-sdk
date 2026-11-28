import test from 'node:test';
import assert from 'node:assert/strict';
import { ExactDecimal, generateTaxId, hasTaxIdShape } from '../../dist/esm/index.js';

// Supplied Java TaxIdProviderImpl/VerhoeffAlgorithm and RC_IITP.IS_V7.9 Table3 p.24.
// Deterministic generated cases exercise invariants without introducing a property-test dependency.
test('[Property contract] generated tax identifiers remain stable, shaped and day-bounded', () => {
  const memories = ['A111H1', 'ABC123', 'ZZZZZZ'];
  const serials = [0n, 1n, 0x12345n, 0xffffffffffn];
  const days = [0, 1, 12345, 0xfffff];
  for (const memory of memories) {
    for (const serial of serials) {
      for (const day of days) {
        const first = generateTaxId(memory, serial, new Date(day * 86400000));
        const withinDay = generateTaxId(memory, serial, new Date(day * 86400000 + 86399999));
        assert.equal(first, withinDay);
        assert.equal(first.length, 22);
        assert.equal(hasTaxIdShape(first), true);
      }
    }
  }
});

// RC_IITP.IS_V7.9 §7 p.23; exact-decimal canonicalization is invariant under insignificant zero padding.
test('[Property contract] exact decimals preserve value across equivalent textual scales', () => {
  for (const [a, b] of [['0', '0.000'], ['1', '1.0'], ['123456789.125', '123456789.1250'], ['999999999999999999', '999999999999999999.0000']]) {
    assert.equal(ExactDecimal.from(a).equals(b), true);
    assert.equal(ExactDecimal.from(a).compare(b), 0);
  }
});
