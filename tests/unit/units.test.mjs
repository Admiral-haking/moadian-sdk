import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {measurementUnits,isMeasurementUnit,validateMeasurementUnit,ControlValidationError,AmadastValidationError,validateInvoice} from '../../dist/esm/index.js';
import {invoice} from '../fixtures/helpers.mjs';
const source=JSON.parse(readFileSync(new URL('../fixtures/units-source.json',import.meta.url)));
// RC_UMGS.ST_V1.18 pages 3–4: every printed unit row is separately tested.
for(const row of source)test(`[U row ${row.row}, p.${row.page}] ${row.code} is a documented unit`,()=>{assert.equal(measurementUnits[row.code],row.name);assert.equal(isMeasurementUnit(row.code),true);assert.doesNotThrow(()=>validateMeasurementUnit(row.code));});
test('[Table 32 p.52; U p.3–4] 102 immutable codes and explicit absence',()=>{assert.equal(Object.keys(measurementUnits).length,102);assert.ok(Object.isFrozen(measurementUnits));assert.doesNotThrow(()=>validateMeasurementUnit(undefined));assert.equal(AmadastValidationError,ControlValidationError);});
for(const value of ['', '0164','164 ',164,null,{},'toString','__proto__','999999'])test(`[Table 32] invalid unit ${String(value)} preserves MU_NOT_IN_LIST`,()=>{assert.equal(isMeasurementUnit(value),false);assert.throws(()=>validateMeasurementUnit(value),e=>e instanceof ControlValidationError&&e.code==='MU_NOT_IN_LIST'&&e.field==='mu'&&e.value===value&&e.taxCode===undefined);});
test('[Table 32] invoice validation invokes runtime membership',()=>{const i=invoice();i.body[0].mu='164';assert.doesNotThrow(()=>validateInvoice(i));i.body[0].mu='999999';assert.throws(()=>validateInvoice(i),e=>e.code==='MU_NOT_IN_LIST');});
