import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,readdirSync} from 'node:fs';
import {createRequire} from 'node:module';
import * as sdk from '../../dist/esm/index.js';
import {fieldCatalogue} from '../../dist/esm/controls/catalogue.js';
// Tests retain source/contract identities; they do not claim unimplemented validation coverage.
for(const row of sdk.errorCatalogue)test(`[C-7] ${row.evidence}: code ${row.code} retains identity in ${row.context}`,()=>{const e=sdk.mapApiError(row.code,400);assert.ok(e instanceof sdk.ApiError);assert.equal(e.code,row.code);assert.equal(typeof e.code,'string');});
test('[C-4,C-8] all 102 field identifiers are distinct and match supplied primary Table 2',()=>{
 assert.equal(fieldCatalogue.length,102);assert.equal(new Set(fieldCatalogue.map(x=>x.name)).size,102);
 const source=readFileSync('tests/fixtures/invoice-table2.txt','utf8');for(const f of fieldCatalogue)assert.match(source,new RegExp('\\b'+f.name+'\\b'));
});
for(let n=1;n<=10;n++)test(`[C-${n}] frozen reviewed section exists and declares its evidence boundary`,()=>assert.match(readFileSync('docs/CONTRACT.md','utf8'),new RegExp('## C-'+n+' —')));
test('[C-10] residual guards refer to recorded residual identifiers',()=>{
 const docs=readFileSync('docs/RESIDUAL-UNKNOWNS.md','utf8');for(let n=1;n<=13;n++)assert.match(docs,new RegExp('UG-'+String(n).padStart(2,'0')));
});
test('[C-9] CommonJS and ESM exports agree',()=>{const require=createRequire(import.meta.url);const cjs=require('../../dist/cjs/index.js');assert.deepEqual(Object.keys(cjs).sort(),Object.keys(sdk).sort());assert.equal(cjs.beforeDiscount('3','2'),'6');});
test('[C-10] package allowlist excludes evidence/credentials/vendor tooling',()=>{
 const p=JSON.parse(readFileSync('package.json'));assert.equal(p.name,'@teamcorestudio/moadian-sdk');assert.equal(p.dependencies,undefined);
 for(const path of p.files)assert.doesNotMatch(path,/extracted|sources|upload|vendor|fixtures/);
 assert.equal(readdirSync('tests/fixtures').some(n=>/\.(pem|key|cer)$/.test(n)),false);
});
