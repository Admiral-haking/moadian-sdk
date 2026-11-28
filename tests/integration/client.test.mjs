import {test} from 'node:test';import assert from 'node:assert/strict';
import * as sdk from '../../dist/esm/index.js';import {credentials,serverKeys,invoice,json,result} from '../fixtures/helpers.mjs';
const cred=credentials(),server=serverKeys();
test('[C-5,C-7] inquiry accepts a null packet type and rejects an array as a nonce envelope', async () => {
 const {client}=mock(()=>json([{...result(),packetType:null}]));
 assert.equal((await client.inquiry())[0].packetType,null);
 const malformed=new sdk.MoadianClient({...cred,clientId:'ZZZZZZ',fetch:async()=>json([])});
 await assert.rejects(malformed.nonce(),sdk.ProtocolError);
});
test('[C-5] implicit key discovery skips signing-only keys and rejects malformed receipts', async () => {
 const uid='00000000-0000-4000-8000-000000000001';
 for (const invalid of [{packetType:'unexpected',data:null},{packetType:null,data:{}}]) {
  const {client,calls}=mock((url,init)=>{
   if(url.pathname.endsWith('/server-information'))return json({serverTime:1,publicKeys:[{...server.record,id:'signing-only',purpose:2},server.record]});
   const [packet]=JSON.parse(init.body);
   assert.equal(JSON.parse(Buffer.from(packet.payload.split('.')[0],'base64url')).kid,server.record.id);
   return json({timestamp:1,result:[{uid,referenceNumber:'TEST',...invalid}]});
  });
  await assert.rejects(client.submit([{invoice:invoice(),fiscalId:'ZZZZZZ',requestTraceId:uid}]),sdk.ProtocolError);
  assert.deepEqual(calls.map(c=>c.url.pathname.split('/').at(-1)),['nonce','server-information','nonce','invoice']);
 }
});
test('[C-5,C-8] malformed submission envelopes fail locally without a TypeError or network call', async () => {
 const {client,calls}=mock(()=>json([]));
 await assert.rejects(client.submit([null]), error => error instanceof sdk.ValidationError && error.field === 'invoices[0]');
 await assert.rejects(client.submitPackets([null]), error => error instanceof sdk.ValidationError && error.field === 'packets[0]');
 await assert.rejects(client.submitPackets([{header:null,payload:'a.b.c.d.e'}]), error => error instanceof sdk.ValidationError && error.field === 'packets[0]');
 assert.equal(calls.length,0);
});
function mock(handler) {const calls=[];let nonces=0;const fetch=async(url,init)=>{calls.push({url:new URL(url),init});if(new URL(url).pathname.endsWith('/nonce'))return json({nonce:'INVALID-NONCE-'+(++nonces),expDate:'2099-01-01T00:00:00Z'});return handler(new URL(url),init);};return {calls,client:new sdk.MoadianClient({...cred,clientId:'ZZZZZZ',fetch})};}
test('[C-3,C-5] full submit flow uses real signing/encryption and fresh nonce for each operation',async()=>{
 const {calls,client}=mock((url,init)=>{
  if(url.pathname.endsWith('/invoice')){const packets=JSON.parse(init.body);assert.equal(init.method,'POST');assert.equal(packets[0].payload.split('.').length,5);return json({timestamp:1,result:packets.map(p=>({uid:p.header.requestTraceId,packetType:null,referenceNumber:'INVALID-REFERENCE',data:null}))});}
  return json([result()]);
 });
 const uuid='00000000-0000-4000-8000-000000000001';const receipt=await client.submit([{invoice:invoice(),fiscalId:'ZZZZZZ',requestTraceId:uuid}],server.record);assert.equal(receipt.result[0].uid,uuid);
 await client.inquiryByReference(['REF-A','REF-B']);assert.equal(calls.length,4);assert.deepEqual(calls[3].url.searchParams.getAll('referenceIds'),['REF-A','REF-B']);
 const identity=i=>JSON.parse(Buffer.from(calls[i].init.headers.Authorization.split(' ')[1].split('.')[1],'base64url'));assert.notEqual(identity(1).nonce,identity(3).nonce);assert.equal(identity(1).clientId,'ZZZZZZ');
});
test('[C-5,C-6] exact read-only resources and repeated query keys',async()=>{
 const {calls,client}=mock(url=>{
  if(url.pathname.endsWith('/server-information'))return json({serverTime:1,publicKeys:[server.record]});
  if(url.pathname.endsWith('/taxpayer'))return json({nameTrade:'INVALID-TEST',taxpayerStatus:'ACTIVE',nationalId:'00000000000'});
  if(url.pathname.endsWith('/fiscal-information'))return json({nameTrade:'ZZZZZZ',fiscalStatus:'ACTIVE',nationalId:'00000000000',economicCode:'00000000000'});
  if(url.pathname.endsWith('/inquiry-invoice-status'))return json(url.searchParams.getAll('taxIds').map(taxId=>({taxId,invoiceStatus:'APPROVED',article6Status:'NOT_EXCEEDED',error:null})));
  return json([result()]);
 });
 assert.equal((await client.serverInformation()).publicKeys[0].id,server.record.id);assert.equal((await client.taxpayer('00000000000')).taxpayerStatus,'ACTIVE');assert.equal((await client.fiscalInformation('ZZZZZZ')).fiscalStatus,'ACTIVE');
 const id=invoice().header.taxid;assert.equal((await client.cartable([id,id])).length,2);
 await client.inquiryByUid(['UID-A','UID-B'],'ZZZZZZ');const uidCall=calls.at(-1);assert.deepEqual(uidCall.url.searchParams.getAll('uidList'),['UID-A','UID-B']);assert.equal(uidCall.url.searchParams.get('fiscalId'),'ZZZZZZ');
 await client.inquiry({pageNumber:2,pageSize:100,status:'TIMEOUT',start:'2026-11-01T00:00:00+03:30',end:'2026-11-02T00:00:00+03:30'});assert.equal(calls.at(-1).url.searchParams.get('pageSize'),'100');
 await client.inquiry({start:'2028-02-29T00:00:00.123456789Z',end:'2028-03-01T00:00:00.123456789Z'});
 await client.inquiry({start:'1900-02-28T00:00:00Z',end:'1900-03-01T00:00:00Z'});
 await client.inquiry({start:'2000-02-29T00:00:00.000000001Z',end:'2000-03-01T00:00:00.000000002Z'});
 await assert.rejects(client.payment(),e=>e instanceof sdk.ValidationError&&e.field==='taxId');assert.throws(()=>client.reactToInvoice(),sdk.ValidationError);
});
test('[C-3] nonce TTL checks and unauthenticated nonce boundary',async()=>{
 const calls=[];const c=new sdk.MoadianClient({...cred,clientId:'ZZZZZZ',fetch:async(u,i)=>{calls.push([new URL(u),i]);return json({nonce:'INVALID',expDate:'2099-01-01T00:00:00Z'});}});
 for(const ttl of [10,30,200])assert.equal((await c.nonce(ttl)).nonce,'INVALID');assert.equal(calls.length,3);assert.equal(calls[0][0].searchParams.get('timeToLive'),'10');assert.equal(calls[0][1].headers.Authorization,undefined);
 for(const ttl of [9,201,1.5,NaN])await assert.rejects(c.nonce(ttl),sdk.ValidationError);
});
test('[C-3,C-5] an unavailable default fetcher is rejected as typed configuration', () => {
 const original=globalThis.fetch;
 try {
  globalThis.fetch=undefined;
  assert.throws(()=>new sdk.MoadianClient({...cred,clientId:'ZZZZZZ'}), error => error instanceof sdk.ValidationError && error.field === 'fetch');
 } finally { globalThis.fetch=original; }
});
test('[C-5,C-7] invalid inputs and guarded policies do not cause network requests',async()=>{
 const {client,calls}=mock(()=>json([]));
 for(const args of [[[],{}],[[{header:{fiscalId:'bad',requestTraceId:'bad'},payload:'a.b.c.d.e'}],{}]])await assert.rejects(client.submitPackets(args[0]),sdk.ValidationError);
 await assert.rejects(client.submitPackets([{header:{fiscalId:'ZZZZZZ',requestTraceId:'bad'},payload:'a.b.c.d.e'}]),sdk.ValidationError);
 await assert.rejects(client.submitPackets([{header:{fiscalId:'ZZZZZZ',requestTraceId:'00000000-0000-4000-8000-000000000002'},payload:'invalid'}]),sdk.ValidationError);
 const packet={header:{fiscalId:'ZZZZZZ',requestTraceId:'00000000-0000-4000-8000-000000000001'},payload:'a.b.c.d.e'};await assert.rejects(client.submitPackets([packet,packet]),sdk.ValidationError);
 await assert.rejects(client.inquiry({pageSize:101}),sdk.ValidationError);await assert.rejects(client.inquiry({pageNumber:0}),sdk.ValidationError);await assert.rejects(client.inquiry({pageNumber:Number.MAX_SAFE_INTEGER + 1}),sdk.ValidationError);await assert.rejects(client.inquiry({pageSize:NaN}),sdk.ValidationError);await assert.rejects(client.inquiry({status:'NOT_FOUND'}),sdk.ValidationError);
 await assert.rejects(client.inquiry({start:'2026-11-01T00:00:00Z'}),sdk.ValidationError);await assert.rejects(client.inquiry({start:'2026-11-02T00:00:00Z',end:'2026-11-01T00:00:00Z'}),sdk.ValidationError);
 await assert.rejects(client.inquiry({start:'2026-11-01',end:'2026-11-02T00:00:00Z'}),sdk.ValidationError);
 await assert.rejects(client.inquiry({start:'2026-02-29T00:00:00Z',end:'2026-03-01T00:00:00Z'}),sdk.ValidationError);
 await assert.rejects(client.inquiry({start:'2026-13-01T00:00:00Z',end:'2026-13-02T00:00:00Z'}),sdk.ValidationError);
 await assert.rejects(client.inquiry({start:'2026-11-00T00:00:00Z',end:'2026-11-01T00:00:00Z'}),sdk.ValidationError);
 await assert.rejects(client.inquiry({start:'2026-11-01T00:00:00+24:00',end:'2026-11-02T00:00:00Z'}),sdk.ValidationError);
 await assert.rejects(client.inquiry({start:'2026-11-01T00:00:00+01:60',end:'2026-11-02T00:00:00Z'}),sdk.ValidationError);
 await assert.rejects(client.inquiry({start:'2026-11-01T00:00:00.000000000Z',end:'2026-11-08T00:00:00.000000001Z'}),sdk.ValidationError);
 await assert.rejects(client.inquiryByReference([]),sdk.ValidationError);await assert.rejects(client.inquiryByReference([1]),sdk.ValidationError);await assert.rejects(client.inquiryByReference(['']),sdk.ValidationError);await assert.rejects(client.inquiryByUid(['x'],'bad'),sdk.ValidationError);await assert.rejects(client.inquiryByUid([''],'ZZZZZZ'),sdk.ValidationError);await assert.rejects(client.taxpayer('not-a-code'),sdk.ValidationError);await assert.rejects(client.fiscalInformation('bad'),sdk.ValidationError);await assert.rejects(client.cartable(['bad']),sdk.ValidationError);
 await assert.rejects(client.cartable([]),sdk.ValidationError);
 assert.equal(calls.length,0);
 for(const opts of [{timeout:1},{retryPolicy:{}},{environment:'sandbox'}])assert.throws(()=>new sdk.MoadianClient({...cred,clientId:'ZZZZZZ',...opts}),sdk.ValidationError);
 for(const baseUrl of ['http://example.invalid/','https://a:b@example.invalid/','not-url'])assert.throws(()=>new sdk.MoadianClient({...cred,clientId:'ZZZZZZ',baseUrl}),sdk.ProtocolError);
});
test('[C-7] known/unknown API errors retain identity; no automatic retry',async()=>{
 for(const [code,cls] of [['4102',sdk.ApiError],['NEW-CODE',sdk.UnknownError]]){
  const {client,calls}=mock(()=>json({timestamp:1,requestTraceId:'INVALID',errors:[{code,message:'INVALID-MESSAGE'},{code:'04111',message:'PRIVATE'}]},401));await assert.rejects(client.serverInformation(),e=>e instanceof cls&&e.code===code&&e.errorCodes.length===2&&e.errorCodes[1]==='04111');assert.equal(calls.length,2);
 }
});
test('[C-7] malformed responses and network failures are typed',async()=>{
 for(const response of [json({}),new Response('not-json',{status:200}),json({errors:[]},500)]){const {client}=mock(()=>response);await assert.rejects(client.serverInformation(),sdk.ProtocolError);}
 {const {client}=mock(()=>json({errors:[null,1,[],{code:''},{code:'x'.repeat(65)}]},500));await assert.rejects(client.serverInformation(),sdk.ProtocolError);}
 const {client,calls}=mock(()=>{throw new Error('SECRET-MUST-NOT-ESCAPE');});await assert.rejects(client.serverInformation(),e=>e instanceof sdk.TransportError&&!e.message.includes('SECRET'));assert.equal(calls.length,2);
 const {client:bad}=mock(()=>json([{...result(),status:'FUTURE_STATE'}]));await assert.rejects(bad.inquiry(),sdk.ProtocolError);
});
test('[C-2,C-5,C-6] observed processing/cartable/taxpayer states retain exact labels',async()=>{
 for(const state of ['SUCCESS','FAILED','IN_PROGRESS','NOT_FOUND','TIMEOUT']){const {client}=mock(()=>json([{...result(),status:state,data:state==='NOT_FOUND'?null:result().data}]));assert.equal((await client.inquiry())[0].status,state);}
 for(const invoiceStatus of ['REJECTED','APPROVED','SYSTEMIC_APPROVED','IMPOSSIBLE_REACTION','AWAITING_REACTION','NO_NEED_REACTION','CANCELED']){const {client}=mock(()=>json([{taxId:invoice().header.taxid,invoiceStatus,article6Status:'EXCEEDED',error:null}]));assert.equal((await client.cartable([invoice().header.taxid]))[0].invoiceStatus,invoiceStatus);}
 {const {client}=mock(()=>json([{taxId:invoice().header.taxid,invoiceStatus:null,article6Status:'NOT_EXCEEDED',error:'ACCESS_DENIED'}]));const observation=await client.cartable([invoice().header.taxid]);assert.equal(observation[0].article6Status,'NOT_EXCEEDED');assert.equal(observation[0].error,'ACCESS_DENIED');}
 for(const taxpayerStatus of ['NOT_ALLOCATED','ACTIVE','DEACTIVATED','TEMPORARY_UNAUTHORIZE','PERMANENT_UNAUTHORIZE','ARTICLE_2_SUBJECT']){const {client}=mock(()=>json({nameTrade:'INVALID',taxpayerStatus,nationalId:'00000000000'}));assert.equal((await client.taxpayer('00000000000')).taxpayerStatus,taxpayerStatus);}
});
test('[C-7] hostile malformed response fields are rejected at typed boundaries',async()=>{
 for(const value of [{serverTime:'1',publicKeys:[]},{serverTime:1,publicKeys:{}},{serverTime:1,publicKeys:[{...server.record,purpose:'1'}]}]){const {client}=mock(()=>json(value));await assert.rejects(client.serverInformation(),sdk.ProtocolError);}
 for(const data of [{error:[],warning:[],success:'true'},{error:[{code:'x',message:'x',errorType:'FATAL'}],warning:[],success:false}]){const {client}=mock(()=>json([{...result(),data}]));await assert.rejects(client.inquiry(),sdk.ProtocolError);}
 const content={error:[{code:'0300101',message:'INVALID-TEST',errorType:'ERROR'}],warning:[{code:'TEST-WARNING',message:'INVALID-TEST',errorType:'WARNING'}],success:false};const {client}=mock(()=>json([{...result(),data:content,status:'FAILED'}]));assert.equal((await client.inquiry())[0].data.error[0].code,'0300101');
 for(const response of [{nameTrade:'x',taxpayerStatus:'FUTURE',nationalId:'0'},null]){const {client}=mock(()=>json(response));await assert.rejects(client.taxpayer('0'),sdk.ProtocolError);}
 {const {client}=mock(()=>json([{taxId:'Z'.repeat(22),invoiceStatus:null,article6Status:null,error:null}]));await assert.rejects(client.cartable([invoice().header.taxid]),sdk.ProtocolError);}
 for(const row of [{taxId:invoice().header.taxid,invoiceStatus:null,article6Status:null,error:'FUTURE'},{taxId:invoice().header.taxid,invoiceStatus:'FUTURE',article6Status:null,error:null}]){const {client}=mock(()=>json([row]));await assert.rejects(client.cartable([invoice().header.taxid]),sdk.ProtocolError);}
 const {client:missing}=mock(()=>json([{taxId:invoice().header.taxid,invoiceStatus:null,article6Status:null,error:'NOT_FOUND'}]));assert.equal((await missing.cartable([invoice().header.taxid]))[0].error,'NOT_FOUND');
});
test('[C-3,C-5] default fetch injection boundary and remaining request controls',async()=>{
 const original=globalThis.fetch;globalThis.fetch=async(u)=>new URL(u).pathname.endsWith('/nonce')?json({nonce:'INVALID',expDate:'2099'}):json({serverTime:1,publicKeys:[]});
 try{const c=new sdk.MoadianClient({...cred,clientId:'ZZZZZZ'});assert.equal((await c.serverInformation()).serverTime,1);}finally{globalThis.fetch=original;}
 assert.throws(()=>new sdk.MoadianClient({...cred,clientId:''}),sdk.ProtocolError);
 const {client,calls}=mock(()=>json([]));await assert.rejects(client.submit([],server.record),sdk.ValidationError);await assert.rejects(client.inquiry({start:'x',end:'y'}),sdk.ValidationError);await assert.rejects(client.inquiry({start:'2026-01-01T00:00:00Z',end:'2026-01-09T00:00:00Z'}),sdk.ValidationError);assert.equal(calls.length,0);
 await assert.rejects(client.submit(new Array(1001).fill({ invoice: invoice(), fiscalId:'ZZZZZZ', requestTraceId:'00000000-0000-4000-8000-000000000001' }), server.record),sdk.ValidationError);
 await assert.rejects(client.submitPackets(new Array(1001).fill({ header:{fiscalId:'ZZZZZZ',requestTraceId:'00000000-0000-4000-8000-000000000001'},payload:'a.b.c.d.e' })),sdk.ValidationError);
 {const parse=Date.parse;Object.defineProperty(Date,'parse',{value:()=>NaN,configurable:true});try{await assert.rejects(client.inquiry({start:'2026-01-01T00:00:00Z',end:'2026-01-02T00:00:00Z'}),sdk.ValidationError);}finally{Object.defineProperty(Date,'parse',{value:parse,configurable:true});}}
 await assert.rejects(client.submitPackets([{header:{fiscalId:'ZZZZZZ',requestTraceId:'00000000-0000-4000-8000-000000000001'},payload:'invalid'}]),sdk.ValidationError);
 await assert.rejects(client.submitPackets([{header:{fiscalId:'ZZZZZZ',requestTraceId:'00000000-0000-4000-8000-000000000001'},payload:'a..c.d'}]),sdk.ValidationError);
});
