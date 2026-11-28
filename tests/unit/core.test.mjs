import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createPublicKey,constants,privateDecrypt,createDecipheriv,generateKeyPairSync} from 'node:crypto';
import * as sdk from '../../dist/esm/index.js';
import {credentials,serverKeys,invoice} from '../fixtures/helpers.mjs';
const cred=credentials(), signer=new sdk.SigningCredentials(cred), server=serverKeys();
test('[C-8] exact decimal representation, scaling, negative subtraction and truncation',()=>{
 assert.equal(sdk.ExactDecimal.from('999999999999999999.12345678').add('0.87654322').toString(),'1000000000000000000.00000000');
 assert.equal(sdk.ExactDecimal.from('1.00').subtract('2.1').toString(),'-1.10');
 assert.equal(sdk.ExactDecimal.from('-1.99').truncate(0).toString(),'-1');
 assert.ok(sdk.ExactDecimal.from('1.0').equals('1'));
 assert.equal(sdk.ExactDecimal.from('1').compare('2'),-1);
 assert.equal(sdk.ExactDecimal.from('2').compare('1'),1);
 assert.equal(sdk.ExactDecimal.from('1.23').truncate(8).toString(),'1.23');
 for(const bad of [Infinity,NaN,1e20,'1e2','01','x','1'.repeat(257)])assert.throws(()=>sdk.ExactDecimal.from(bad),sdk.ValidationError);
 for(const bad of [-1,33,1.5]){assert.throws(()=>sdk.ExactDecimal.from('1').truncate(bad),sdk.ValidationError);assert.throws(()=>sdk.ExactDecimal.from('1').divide('2',bad),sdk.ValidationError);}
});
test('[C-8] reviewed ordinary formulas and zero-denominator validation',()=>{
 assert.equal(sdk.beforeDiscount('2','1234.75'),'2469');assert.equal(sdk.afterDiscount('2469','69'),'2400');assert.equal(sdk.vatAmount('2400','10'),'240');
 assert.equal(sdk.paymentShare('1001','3','7'),'429');assert.equal(sdk.vatAmount('0','10'),'0');
 assert.throws(()=>sdk.afterDiscount('1','2'),sdk.ValidationError);assert.throws(()=>sdk.vatAmount('-1','10'),sdk.ValidationError);assert.throws(()=>sdk.vatAmount('1','-1'),sdk.ValidationError);
 assert.throws(()=>sdk.paymentShare('1','1','0'),e=>e instanceof sdk.ValidationError&&e.field==='denominator');
});
test('[C-4,C-8] numeric wire precision preserved without quoting numbers or altering identifiers',()=>{
 const inv=invoice();inv.header.tprdis='999999999999999999';const s=sdk.serializeInvoice(inv);
 assert.match(s,/"tprdis":999999999999999999/);assert.match(s,/"sstid":"0000000000000"/);assert.match(s,/"indatim":1000/);
 assert.throws(()=>sdk.validateInvoice({...invoice(),body:[]}),sdk.ValidationError);
});
test('[C-8] reviewed field controls, unknown fields and guide-only fields',()=>{
 for(const mutate of [i=>i.header.taxid='short',i=>i.header.inno='XYZ',i=>i.header.inty=4,i=>i.header.ins=5,i=>i.header.ins=2,i=>i.header.extra='x',i=>i.body[0].am='-1',i=>i.body[0].sstid='x',i=>i.body[0].prdis='1',i=>i.body[0].adis='1',i=>i.body[0].vam='1',i=>i.body[0].am='1.000000001',i=>i.body[0].am='1234567890123456789',i=>i.body[0].sstt='x'.repeat(401),i=>i.header.taxid=null,i=>delete i.header.tins]){
  const inv=invoice();mutate(inv);assert.throws(()=>sdk.validateInvoice(inv),sdk.ValidationError);
 }
 for(const name of ['hs','vatpid','vatbid']){const inv=invoice();(name==='hs'?inv.body[0]:(inv.payments[0]={}))[name]='not-authorized';assert.throws(()=>sdk.validateInvoice(inv),sdk.ValidationError);}
 const inv=invoice();inv.header.sg=[];assert.throws(()=>sdk.validateInvoice(inv),e=>e instanceof sdk.ValidationError&&e.field==='header.sg');
});
test('[C-3,C-4] JWS matches independent crypto verification, protected headers and exact payload',()=>{
 const payload=sdk.serializeInvoice(invoice());const signed=signer.signJson(payload);const parts=signed.split('.');
 const header=JSON.parse(Buffer.from(parts[0],'base64url'));assert.equal(header.alg,'RS256');assert.deepEqual(header.crit,['sigT']);assert.match(header.sigT,/T\d\d:\d\d:\d\dZ$/);assert.equal(header.x5c.length,1);
 assert.equal(Buffer.from(parts[1],'base64url').toString(),payload);
 assert.ok(sdk.verifyJws(signed,createPublicKey(cred.privateKey)));assert.equal(sdk.verifyJws(parts[0]+'.'+Buffer.from('{}').toString('base64url')+'.'+parts[2],createPublicKey(cred.privateKey)),false);
 assert.equal(sdk.verifyJws('bad',server.publicKey),false);assert.equal(sdk.verifyJws('x.y.z',server.publicKey),false);
 const identity=signer.signIdentity('INVALID-NONCE','ZZZZZZ');assert.deepEqual(JSON.parse(Buffer.from(identity.split('.')[1],'base64url')),{nonce:'INVALID-NONCE',clientId:'ZZZZZZ'});
 assert.throws(()=>signer.signIdentity('','ZZZZZZ'),sdk.ValidationError);assert.throws(()=>signer.signJson('not-json'),sdk.ValidationError);assert.throws(()=>signer.signJson('{}',new Date(NaN)),sdk.ValidationError);assert.throws(()=>signer.signJson('{}',new Date('2000-01-01')),sdk.CryptoError);
});
test('[C-3] invalid and mismatched credentials never echo input secrets',()=>{
 const secret='INVALID-PRIVATE-KEY-MARKER';assert.throws(()=>new sdk.SigningCredentials({privateKey:secret,certificate:'INVALID-CERTIFICATE'}),e=>e instanceof sdk.CryptoError&&!e.message.includes(secret));
 const other=generateKeyPairSync('rsa',{modulusLength:2048});assert.throws(()=>new sdk.SigningCredentials({...cred,privateKey:other.privateKey}),sdk.CryptoError);
});
test('[C-4] JWE independently decrypts with SHA-256 OAEP and authenticates AAD',()=>{
 const signed=signer.signJson('{}');const compact=sdk.encryptJws(signed,server.record);const parts=compact.split('.');assert.equal(parts.length,5);
 const decode=x=>Buffer.from(x,'base64url');const key=privateDecrypt({key:server.privateKey,padding:constants.RSA_PKCS1_OAEP_PADDING,oaepHash:'sha256'},decode(parts[1]));
 const d=createDecipheriv('aes-256-gcm',key,decode(parts[2]));d.setAAD(Buffer.from(parts[0],'ascii'));d.setAuthTag(decode(parts[4]));assert.equal(Buffer.concat([d.update(decode(parts[3])),d.final()]).toString(),signed);
 assert.equal(decode(parts[1]).length,512);assert.equal(decode(parts[2]).length,12);assert.equal(decode(parts[4]).length,16);
 assert.notEqual(compact,sdk.encryptJws(signed,server.record));
 const tampered=createDecipheriv('aes-256-gcm',key,decode(parts[2]));tampered.setAAD(Buffer.from(parts[0]+'x'));tampered.setAuthTag(decode(parts[4]));tampered.update(decode(parts[3]));assert.throws(()=>tampered.final());key.fill(0);
 assert.throws(()=>sdk.encryptJws('bad',server.record),sdk.ValidationError);assert.throws(()=>sdk.encryptJws(signed,{...server.record,id:''}),sdk.ValidationError);assert.throws(()=>sdk.encryptJws(signed,{...server.record,key:'INVALID'}),sdk.CryptoError);
 const small=createPublicKey(cred.privateKey).export({type:'spki',format:'pem'}).toString();assert.throws(()=>sdk.encryptJws(signed,{...server.record,key:small}),sdk.CryptoError);
});
test('[C-2,C-7] local state/key and explicit-input identifier APIs report typed validation',()=>{
 assert.throws(sdk.generateTaxId,e=>e instanceof sdk.ValidationError&&e.field==='memoryId');
 assert.throws(()=>sdk.transitionState('CANCELLATION','MAIN'),e=>e instanceof sdk.AmadastValidationError&&e.code==='STATE_INVALID_TRANSITION');
 assert.equal(sdk.selectServerKey([{id:'one',key:'PUBLIC-one',algorithm:'RSA',purpose:1}]).id,'one');
 for(const ErrorClass of [sdk.ValidationError,sdk.CryptoError,sdk.ProtocolError,sdk.TransportError])assert.ok(new ErrorClass('test') instanceof sdk.MoadianError);
 assert.ok(sdk.mapApiError('NEVER-DOCUMENTED',400) instanceof sdk.UnknownError);
});
