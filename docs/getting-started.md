# Getting started

## Credentials and authentication

Create MoadianClient with clientId, privateKey and certificate. A taxpayer clientId is its fiscal-memory identity; an entrusted provider uses its provider identity [Contract C-3]. The private key must match the supplied X.509 certificate. Local checks do not establish trust or check the server's revocation/authorization state.

nonce(timeToLive?) returns the server challenge. You normally do not call it manually: every protected client method obtains its own one-use nonce. Do not cache/reuse the signed bearer assertion [RC_TICS.IS_v1.6 §5-1 p.9–11].

## First invoice

Supply an existing taxid and inno. `generateTaxId(memoryId, serial, createdAt)`
implements the recovered Java algorithm and requires the fiscal-memory ID, an
allocated serial, and the creation date; it never invents any of them. Set
invoice header, body and payments according to the applicable official pattern
[Contract C-2, C-4, C-8].

Use serverInformation(), then submit([{invoice,fiscalId,requestTraceId}]) for automatic selection when exactly one purpose-one key is returned, or pass the explicit key/keyId when the response is ambiguous. The implementation signs JWS, encrypts JWE and sends the packet. Keep the same receipt/correlation identities for inquiry. Do not use a lost response as permission to send another original invoice [RC_TICS.IS_v1.6 §6 pp.17–18; Contract C-5].

## First inquiry

Call inquiryByReference([referenceNumber]) or inquiryByUid([requestTraceId], fiscalId). Repeated query parameters are preserved. Omitting both time bounds leaves the server default; supplying a range requires both bounds. inquiry({pageNumber,pageSize,status,start,end}) supports range filtering. Result status is an observation, not a locally inferred lifecycle transition [RC_TICS.IS_v1.6 §§8-1–8-3 pp.34–41; Contract C-2, C-5].

## Local checks and limitations

`validateInvoice(invoice, context)` runs every local check for Tables 3–88 in
source order and collects independent field errors. Caller-supplied authority
predicates are required where the source demands external evidence; missing
evidence is reported as a named `ContractGapError` (UG-01 or UG-11), while
malformed supplied data remains validation. The low-level `sg` field uses the
Java SDK `{sgid, sgt}` array DTO and is validated by Tables 78–80, but the root
invoice/serializer path remains guarded by `ContractGapError` UG-12.
In full/context-backed validation, Table 36 also requires an authoritative
ISO-4217 membership source and Table 43 requires an authoritative VAT-rate
source (a set, predicate or generic evidence callback); numeric shape/range
alone is not treated as membership evidence.
Numeric strings are ergonomic exact-decimal inputs for numeric wire
fields; identifier strings stay strings. Unsafe binary numbers must be passed as
decimal text [RC_IITP.IS_V7.9 Tables3–88 pp.24–94; Contract C-8].

`payment(request)` validates the request and then raises `ContractGapError`
UG-02 before network I/O because the payment contract is contradictory. The
explicit Java-selected `registerPayment(request)` path sends the documented
POST only when the caller deliberately invokes it through a simulation or a
separately authorized integration. `reactToInvoice()` remains a deterministic
local boundary because the supplied contract exposes no reviewed mutation
endpoint. There is no undocumented sandbox URL, automatic retry or timeout
policy; purpose-one key selection is implemented and ambiguity is resolved with
`keyId`, while absent authority keys remain UG-11 [RC_TICS.IS_v1.6 §§4,6,10
pp.6,17–18,44–45; Contract C-7].

Run `node examples/01-calculations.mjs`, `node examples/02-invoice.mjs`, `node examples/03-gaps.mjs`, and `node examples/04-offline-inquiry.mjs` after `npm run build`.
