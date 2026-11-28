import test from 'node:test';
import assert from 'node:assert/strict';
import { text } from '../../dist/esm/exchange/http.js';
import { ProtocolError } from '../../dist/esm/diagnostics/errors.js';

// C-7: service response identifiers must remain strings rather than being coerced.
test('response string guard rejects numeric or missing identifiers', () => {
  for (const value of [123, null, undefined, {}, []])
    assert.throws(() => text(value), ProtocolError);
  assert.equal(text('000123'), '000123');
});
