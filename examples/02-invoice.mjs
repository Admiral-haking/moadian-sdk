// [Contract C-4,C-8] Synthetic invalid-taxpayer invoice, exact numeric wire representation.
import {serializeInvoice} from '../dist/esm/index.js';
const invoice={header:{taxid:'ZZZZZZ0000000000000000',indatim:1000,inty:1,inno:'0000000001',inp:1,ins:1,tins:'00000000000'},body:[{sstid:'0000000000000',am:'2',fee:'1234.75',prdis:'2469',dis:'69',adis:'2400',vra:'10',vam:'240'}],payments:[]};
const encoded=serializeInvoice(invoice);console.log({encodedBytes:Buffer.byteLength(encoded),note:'No invoice or secret logged'});
