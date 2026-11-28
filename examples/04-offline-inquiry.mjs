// [Contract C-3,C-5] Ephemeral invalid-authority credentials and mocked HTTP; no external requests.
import {MoadianClient} from '../dist/esm/index.js';
import {credentials,json} from '../tests/fixtures/helpers.mjs';
const client=new MoadianClient({...credentials(),clientId:'ZZZZZZ',fetch:async url=>json(new URL(url).pathname.endsWith('/nonce')?{nonce:'INVALID-TEST-NONCE',expDate:'2099-01-01T00:00:00Z'}:[])});
const results=await client.inquiryByReference(['INVALID-TEST-REFERENCE']);console.log({resultCount:results.length});
