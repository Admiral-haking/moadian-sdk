// [Contract C-8] Exact ordinary calculations; no network.
import {beforeDiscount,afterDiscount,vatAmount} from '../dist/esm/index.js';
const before=beforeDiscount('2','1234.75');const after=afterDiscount(before,'69');
console.log({before,after,VAT:vatAmount(after,'10')});
