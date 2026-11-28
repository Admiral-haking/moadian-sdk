import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as sdk from '../../dist/esm/index.js';
import {invoice} from '../fixtures/helpers.mjs';

const table = number => sdk[`validateTable${String(number).padStart(2, '0')}`];

test('[Table 85 pp.91–92] petroleum VAT base is nonnegative in the petroleum pattern', () => {
  const value = invoice();
  value.header.inp = 9;
  value.body[0].vba = '100';
  assert.doesNotThrow(() => table(85)(value, {oilVatBaseCheck: () => true}));
  assert.throws(() => table(85)(value), error => error.code === 'AUTHORITY_EVIDENCE_REQUIRED');
  delete value.body[0].sstid;
  assert.throws(() => table(85)(value), error => error.code === 'AUTHORITY_EVIDENCE_REQUIRED');
  value.body[0].sstid = '0000000000000';
  value.body[0].vba = '-1';
  assert.throws(() => table(85)(value), error => error.code === 'TABLE_85_NEGATIVE');
});

test('[Table 86 pp.92–93] Article 9 marker is one only after the configured submission interval', () => {
  const late = invoice();
  late.header.insr = 1;
  late.header.indati2m = 1500;
  assert.doesNotThrow(() => table(86)(late, {submissionAt: 2000, allowedIssueDelayMs: 500}));
  late.header.insr = 2;
  assert.throws(() => table(86)(late, {submissionAt: 2000, allowedIssueDelayMs: 500}), error => error.code === 'TABLE_86_VALUE');
  const early = invoice();
  early.header.insr = 1;
  assert.throws(() => table(86)(early, {submissionAt: 1100, allowedIssueDelayMs: 500}), error => error.code === 'TABLE_86_OUT_OF_PATTERN');
});

test('[Table 87 p.94] first note is optional and limited to thirty characters', () => {
  const value = invoice();
  value.header.nti1 = 'note';
  assert.doesNotThrow(() => table(87)(value));
  value.header.nti1 = 'x'.repeat(31);
  assert.throws(() => table(87)(value), error => error.code === 'TABLE_87_LENGTH');
});

test('[Table 88 p.94] second note is optional and limited to thirty characters', () => {
  const value = invoice();
  value.header.nti2 = 'note';
  assert.doesNotThrow(() => table(88)(value));
  value.header.nti2 = 'x'.repeat(31);
  assert.throws(() => table(88)(value), error => error.code === 'TABLE_88_LENGTH');
});
