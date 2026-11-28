import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as sdk from '../../dist/esm/index.js';

test('[RC_TXPS transition map] MAIN and CORRECTIVE follow the documented subject edges', () => {
  assert.equal(sdk.transitionState('MAIN', 'CORRECTIVE'), 'CORRECTIVE');
  assert.equal(sdk.transitionState('CORRECTIVE', 'CANCELLATION'), 'CANCELLATION');
  assert.equal(sdk.transitionState('CORRECTIVE', 'RETURN'), 'RETURN');
  assert.ok(Object.isFrozen(sdk.invoiceSubjectTransitions));
  assert.ok(Object.isFrozen(sdk.invoiceSubjectTransitions.MAIN));
});

test('[RC_TXPS transition map] cancellation and return are terminal and invalid edges are validation errors', () => {
  for (const [current, next] of [['CANCELLATION', 'CORRECTIVE'], ['RETURN', 'CORRECTIVE'], ['MAIN', 'RETURN'], ['UNKNOWN', 'MAIN']]) {
    assert.throws(() => sdk.transitionState(current, next), error => error instanceof sdk.AmadastValidationError && error.code === 'STATE_INVALID_TRANSITION');
  }
});
