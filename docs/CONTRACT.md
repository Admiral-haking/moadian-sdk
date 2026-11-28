# Frozen reviewed contract

This contract freezes the reviewed local behavior shipped in version 0.4.1.
Historical domain files are not normative input to this revision. Primary
evidence is the supplied PDF corpus; the remaining runtime boundaries are listed
in RESIDUAL-UNKNOWNS.md.

## C-1 — Glossary and entities

Use GLOSSARY.md and ENTITIES.md; invoice, receipt, processing result and cartable observation remain distinct [RC_TICS.IS_v1.6 §7 p.19–33; §10 p.44].

## C-2 — Identifiers and states

IDENTIFIERS.md and STATE-MACHINES.md retain exact identifiers and statuses.
Tax-ID generation is implemented when `memoryId`, `serial`, and `createdAt` are
provided; omitted inputs are ordinary validation failures and never receive
invented defaults. Subject transition
requests use the frozen local state map and reject invalid edges with
`STATE_INVALID_TRANSITION`; no automatic lifecycle mutation occurs. [RC_IITP.IS_V7.9 §8-1 Table 3 p.24; RC_TICS.IS_v1.6 §8-1 p.35].

## C-3 — Authentication and key handling

Fresh nonce for every protected request. Optional TTL 10–200, server default 30. Token payload nonce/clientId; header alg RS256, x5c Base64 DER certificate list, sigT UTC seconds and crit containing sigT. Sign ASCII Base64URL(header).Base64URL(payload) with RSASSA-PKCS1-v1_5 SHA-256. Private key must match certificate. Local matching/date checks do not substitute for server trust/revocation checks [RC_TICS.IS_v1.6 §5-1 p.9–12; §5 p.16–17].

## C-4 — Invoice representation and protection

Invoice JSON has header/body/payments. Numeric wire fields follow their documented precision, identifiers remain strings. Do not sort/rewrite invoice fields or invent a normalization algorithm. Sign invoice JWS exactly as authentication header with invoice payload; encrypt signed compact JWS using 32-byte AES key, 12-byte IV, AES-256-GCM, RSA-OAEP SHA-256 and MGF1 SHA-256 with 4096-bit server key. Header alg RSA-OAEP-256, enc A256GCM, kid server key id; AAD is ASCII Base64URL(protected header). Compact JWE has five parts [RC_TICS.IS_v1.6 §7-1 p.19–23].

## C-5 — Submission and inquiry

POST invoice: 1–1000 locally accepted packets; header fiscalId and UUID requestTraceId, payload compact JWE; distinct requestTraceId within request. Empty-batch lower bound is an engineering rejection, not an additional server claim. Receipt timestamp/result; uid equals requestTraceId. Inquiry URLs/query fields and bounds follow FLOWS.md. Defaults remain server-side; no polling/retries. [RC_TICS.IS_v1.6 §7-1 p.32–33; §8 p.34–40].

## C-6 — Identity and cartable operations

GET taxpayer economicCode, fiscal-information memoryId, inquiry-invoice-status repeated taxIds. Preserve response fields/statuses. No buyer-reaction write endpoint inferred [RC_TICS.IS_v1.6 §9 p.42–43; §10 p.44–45].

## C-7 — Errors, payment and unresolved policy

Keep known catalogue codes as strings, including leading zeros and duplicate-code contexts. Outer errors timestamp/requestTraceId/errors; nested error/warning/success retain their original layer. Unknown codes use UnknownError. No local validation failure is assigned an invented remote error code. `registerPayment(request)` implements the supplied Java-selected payment POST path for caller-controlled simulation; the ambiguous `payment(request)` validates its fields and then raises `ContractGapError(UG-02)` before any write. Unsupported timeout/retry/sandbox options are local validation; purpose-one key selection is implemented, while an absent authority key is `ContractGapError(UG-11)`. Missing caller authority evidence, product-bank evidence and incomplete trust/revocation policy are explicit `ContractGapError` boundaries, never guessed matches. `header.sg` is locally shape-checked by Tables 78–80 but the public root path remains `ContractGapError(UG-12)`. Guide-only fields are local validation boundaries. Invoice validation exposes a field-error array for collected controls. D-01–D-08 record contradiction decisions/limits [RC_TXPS.EC_V02 §2.1 p.4; RC_TICS.IS_v1.6 §§5–6,11 pp.9–18,45–47].

## C-8 — Arithmetic and validation scope

Use decimal truncation per field [RC_IITP.IS_V7.9 §7 p.23]. CALCULATIONS.md freezes reviewed formulas. DATA-CONTRACT.md lists every one of the 102 identifiers. Tables 3–88 are locally implemented and tested; caller-owned external reference data and authority are explicit inputs and are never fabricated. In full/context-backed validation, Table 36 ISO-4217 membership and Table 43 VAT-rate membership require an authoritative set/predicate or generic evidence callback; numeric shape/range alone is insufficient. Their absence produces safe `ContractGapError` diagnostics at the documented UG-01/UG-11 boundaries, while supplied false or malformed values produce local controls.

## C-9 — Version and decision policy

Pin evidence identifiers and hashes; no archive-release compatibility inference. Referenced but absent specifications stay gaps. See DECISIONS.md and CONTRADICTIONS.md. The documented endpoint is used without a claim about alternative environments [RC_TICS.IS_v1.6 §4 p.6].

## C-10 — Residual register and verification obligations

RESIDUAL-UNKNOWNS.md records the four remaining open/partially verified
boundaries: UG-01, UG-02, UG-11 and UG-12. Historical OQ/QKM material is not
normative runtime input. All public APIs cite C-sections or primary anchors.
Every implemented local behavior has tests; live authority acceptance remains
explicitly outside local verification.
