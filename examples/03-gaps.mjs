// [Contract C-2,C-7] Documentary gaps are explicit typed outcomes.
import {generateTaxId,transitionState,selectServerKey} from '../dist/esm/index.js';
const cases = [
  ['tax-id-input', () => generateTaxId()],
  ['state-transition', () => transitionState('CANCELLATION', 'MAIN')],
  ['server-key-authority', () => selectServerKey([{id: 'signing', key: 'test-only', algorithm: 'RSA', purpose: 2}])],
];
for (const [name, run] of cases) {
  try {
    run();
  } catch (error) {
    console.log({name, diagnostic: error.gap ?? error.code ?? error.category});
  }
}
