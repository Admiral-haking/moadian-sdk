# Residual unknowns and release scope — 0.4.1

Only **UG-01, UG-02, UG-11 and UG-12** remain open. “Open” means that the
local portion is implemented and tested where evidence permits, but a missing
or contradictory external contract still prevents an acceptance claim.

## UG-01 — tax-ID acceptance algorithm and allocation

Implemented locally: `src/model/tax-id.ts` reproduces the supplied Java
`TaxIdProviderImpl`/`VerhoeffAlgorithm` when the caller supplies memory ID,
serial and creation date. `hasTaxIdShape` validates only the Java-derived
22-character shape. Full RC_DCPS acceptance/checksum semantics and durable
serial allocation are not present in the local PDF corpus. The Table 3
authority gate therefore raises `ContractGapError` **UG-01** with
`AUTHORITY_EVIDENCE_REQUIRED`; malformed/missing caller inputs remain ordinary
validation errors. Tests: `tests/unit/tax-id.test.mjs`,
`tests/unit/property-contract.test.mjs`, `tests/unit/gap-closure.test.mjs`,
and the Table 3 contract case. [RC_IITP.IS_V7.9 Table 3 p.24; supplied Java
SDK source]

## UG-02 — payment contract conflict

Implemented locally: `registerPayment()` exposes the typed Java DTO path,
`POST /invoice-payment`, with safe request/result parsing; RC_TICS §11 also
documents that endpoint and its payment fields. It is tested only with
injected simulation fetch. The ambiguous `payment()` entry point validates the
request and then raises `ContractGapError` **UG-02** before network I/O. The
remaining method/shape conflict between authority and Java materials, plus
live acceptance, remains open. Tests:
`tests/unit/gap-closure.test.mjs`, `tests/integration/payment.test.mjs` and
`tests/contract/control-tables.test.mjs`. [supplied Java
`RegisterPaymentRequestDto`, `RequestProviderImpl`, `RegisterPaymentResultModel`;
RC_TICS.IS_v1.6 §11 pp.45–47]

## UG-11 — trust anchors, revocation and authority evidence

Implemented locally: RSA key/certificate correspondence, certificate validity
interval, and an opt-in caller-supplied root/CRL policy. Product-bank, customs,
VAT and cartable predicates are explicit caller inputs. Missing authority
evidence raises `ContractGapError` **UG-11** with a safe field/code; false or
malformed caller data remains ordinary validation. Official Moadian trust
anchors, revocation endpoint and server-side acceptance are not verified. Tests:
`tests/unit/certificate-policy.test.mjs`, `tests/unit/authority-source.test.mjs`,
`tests/unit/server-keys.test.mjs`, `tests/unit/gap-closure.test.mjs` and
`tests/unit/independent-contract-audit.test.mjs`. [Guide pp.10–12;
RC_IITP.IS_V7.9 Tables29,36–39,43,52 pp.50–73]

## UG-12 — transported-goods authority shape

Implemented locally: the low-level Java `HeaderDto.sg`/`ShippingGoodDto` and
Tables 78–80 validators test a nonempty array of `{sgid, sgt}`, with a 13-digit
ID and 400-character description. The public root invoice/serializer path
deliberately raises `ContractGapError` **UG-12** for `header.sg` because the
authority-side compound-field contract remains unverified. Remote acceptance
and any shape behavior outside these sources remain open. Tests:
`tests/unit/shipping-goods.test.mjs`, `tests/unit/tables-transport.test.mjs`,
`tests/unit/gap-closure.test.mjs` and the table contract matrix. [RC_IITP.IS_V7.9
Tables78–80 pp.87–88; supplied Java SDK DTO source]

## Resolved/scoped entries

- **UG-03** — unsupported timeout/retry policy is explicit local validation;
  no retry is inferred. [RC_TXPS.EC_V02 §2.1 p.4]
- **UG-04** — subject lifecycle map and invalid-transition diagnostic are
  implemented. [RC_IITP.IS_V7.9 §§5–6 pp.15–18]
- **UG-05** — purpose-one key selection and `keyId` disambiguation are
  implemented; malformed/ambiguous caller data is local validation, while an
  absent authority purpose-one key remains the UG-11 external boundary. [Java
  server-information model; guide p.15]
- **UG-06** — guide-only fields outside the reviewed invoice catalogue are
  rejected locally. [Java guide pp.10–11]
- **UG-07** — no undocumented sandbox endpoint is inferred; only injected mock
  transport is used in this release. [Java guide pp.4–5]
- **UG-08** — exact arithmetic rejects negative values and zero denominators.
  [RC_IITP.IS_V7.9 §7 p.23; Table 50 p.70]
- **UG-09** — historical D1/QKM material is not normative runtime input.
- **UG-10** — buyer reaction is observation-only in the reviewed surface; no
  mutation endpoint is fabricated. [RC_TICS §10 p.44–45]
- **UG-13** — inquiry ranges require both ordered bounds and respect the
  documented one-week limit. [RC_TICS §§8-1–8-3 pp.34–41]
- **V-01** — scoped to 86/86 tables, 4/4 patterns, 102/102 units and public
  DTOs in the local corpus.
- **V-02** — local reproducibility is verified; live authority acceptance and
  production writes are explicitly outside this run.
