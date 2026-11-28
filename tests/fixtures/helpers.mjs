// [Contract C-3/C-4/C-10] Ephemeral self-signed credentials are invalid for tax authority trust.
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { execFileSync } from 'node:child_process';
import { generateKeyPairSync } from 'node:crypto';
export function credentials() {
  const dir = mkdtempSync(join(tmpdir(), 'moadian-test-'));
  try {
    execFileSync('openssl', ['req', '-x509', '-newkey', 'rsa:2048', '-nodes', '-keyout', join(dir,'key.pem'), '-out', join(dir,'cert.pem'), '-days','1','-subj','/CN=INVALID-TEST-ONLY/serialNumber=00000000000'], {stdio:'ignore'});
    return {privateKey:readFileSync(join(dir,'key.pem'),'utf8'), certificate:readFileSync(join(dir,'cert.pem'),'utf8')};
  } finally {rmSync(dir,{recursive:true,force:true});}
}
export function serverKeys() {
  const keys=generateKeyPairSync('rsa',{modulusLength:4096});
  return {...keys, record:{key:keys.publicKey.export({type:'spki',format:'pem'}).toString(),id:'INVALID-TEST-SERVER-KEY',algorithm:'RSA',purpose:1}};
}
// Synthetic identifiers and invoice amounts; no document example copied.
export function invoice() { return {header:{taxid:'ZZZZZZ0000000000000000',indatim:1000,inty:1,inno:'0000000001',inp:1,ins:1,tins:'00000000000'},body:[{sstid:'0000000000000',am:'2',fee:'1234.75',prdis:'2469',dis:'69',adis:'2400',vra:'10',vam:'240',tsstam:'2640'}],payments:[]}; }
export const result=()=>({referenceNumber:'INVALID-REFERENCE',uid:'INVALID-UID',status:'SUCCESS',data:{error:[],warning:[],success:true},packetType:'receive_invoice_confirm',fiscalId:'ZZZZZZ',sign:''});
export const json=(value,status=200)=>new Response(JSON.stringify(value),{status,headers:{'content-type':'application/json'}});
