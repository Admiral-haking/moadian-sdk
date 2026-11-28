# Gap-by-gap verification — 0.4.1

This report is an evidence ledger, not a claim that the authority accepted a
request. The four named gaps are **partially verified**: the locally
implementable portion is exercised, while the missing or contradictory external
contract is kept open. No placeholder response, certificate, trust anchor,
serial allocation or production write is used.

| Gap | Contract/evidence | Local implementation and boundary | Independent verification | Disposition |
| --- | --- | --- | --- | --- |
| **UG-01** tax-ID acceptance/allocation | RC_IITP.IS_V7.9 Table 3 p.24; supplied Java `TaxIdProviderImpl`/`VerhoeffAlgorithm`; RC_DCPS acceptance material is absent | `src/model/tax-id.ts` performs the supplied Java derivation from caller-owned inputs; the Table 3 evidence gate in `src/controls/tables/context.ts` raises `ContractGapError('UG-01')` with `AUTHORITY_EVIDENCE_REQUIRED`; structural/input failures remain validation | `tests/unit/tax-id.test.mjs`, `tests/unit/property-contract.test.mjs`, `tests/unit/gap-closure.test.mjs`, Table 3 contract case; deterministic and boundary vectors pass | Java derivation and shape are local; authority checksum/acceptance semantics and durable serial allocation remain unverified |
| **UG-02** payment method/shape conflict | RC_TICS.IS_v1.6 §11 pp.45–47 specifies `POST /invoice-payment` and its `paymentRequest` fields; supplied Java `RegisterPaymentRequestDto`, `RequestProviderImpl`, and result model expose a related path whose conflict resolution is not authoritative | `src/client.ts`: `payment()` validates and raises `ContractGapError('UG-02')` before network I/O; explicit `registerPayment()` retains the Java-selected `POST /invoice-payment` path for caller-controlled simulation | `tests/unit/gap-closure.test.mjs` proves no fetch call; `tests/integration/payment.test.mjs` covers the explicit simulated POST; response-boundary tests reject malformed results | Local Java/RC_TICS path is exercised offline; the remaining method/shape conflict and live acceptance stay open |
| **UG-11** trust anchors/revocation and external authority evidence | RC_TICS.IS_v1.6 §5 pp.9–12 specifies the certificate/x5c and identity requirements; official trust-anchor, revocation, product-bank, VAT/cartable and server-key evidence is not packaged or available as a verified authority bundle | `src/controls/tables/context.ts`, `body.ts`, `transport.ts`, `protection/server-keys.ts` and `certificate-policy.ts` raise `ContractGapError('UG-11')` when authority evidence, product bank, purpose-one server key, trust anchor or required revocation evidence is absent; false/malformed supplied data remains local validation/crypto | `tests/unit/gap-closure.test.mjs`, `tests/unit/certificate-policy.test.mjs`, `tests/unit/server-keys.test.mjs`, `tests/unit/validation-collection.test.mjs`, authority-source and independent crypto/security audits | Local cryptographic and caller-supplied policy checks pass; official trust anchors, revocation endpoint, external product data and server acceptance remain unverified |
| **UG-12** transported-goods `sg` authority shape | RC_IITP.IS_V7.9 Tables 78–80 pp.87–88; supplied Java `HeaderDto`/`ShippingGoodDto` | `src/controls/shipping-goods.ts` and Tables 78–80 validate the recovered low-level `{sgid, sgt}` array shape; `src/controls/invoice.ts` deliberately raises `ContractGapError('UG-12')` at the public root `header.sg` boundary | `tests/unit/shipping-goods.test.mjs`, `tests/unit/tables-transport.test.mjs`, `tests/unit/gap-closure.test.mjs`, validation collection and Table 78–80 contract cases | Low-level Java/PDF shape checks pass; root/public authority acceptance and any undocumented compound-shape nuance remain unverified |

## Resolved or scoped historical gaps

- **UG-03** — explicit timeout/retry inputs are rejected; no retry policy is
  invented. Tested in HTTP/client boundary tests. [RC_TXPS.EC_V02 §2.1 p.4]
- **UG-04** — frozen invoice-subject transition map and invalid-edge diagnostic
  are tested. [RC_IITP.IS_V7.9 §§5–6 pp.15–18]
- **UG-05** — purpose-one server-key selection and `keyId` disambiguation are
  tested; missing/malformed candidates fail locally. [Guide p.15; Java model]
- **UG-06** — guide-only fields outside the reviewed catalogue are rejected and
  tested. [Java guide pp.10–11; RC_IITP §7 pp.23–94]
- **UG-07** — no undocumented sandbox endpoint is inferred; simulation uses
  injected fetch only. [Java guide pp.4–5]
- **UG-08** — exact arithmetic rejects negative values and zero denominators;
  formula boundaries are tested. [RC_IITP §7 p.23; Table 50 p.70]
- **UG-09** — historical D1/QKM material is retained as provenance, not used as
  normative runtime input. [docs/EVIDENCE-INDEX.md]
- **UG-10** — buyer reaction is observation-only; no mutation endpoint is
  fabricated. [RC_TICS §10 pp.44–45]
- **UG-13** — inquiry windows enforce ordered bounds and the documented
  one-week limit. [RC_TICS §§8-1–8-3 pp.34–41]
- **V-01/V-02** — local scope is 86/86 tables, 4/4 patterns, 102/102 units and
  reproducible offline verification; live authority writes remain outside scope.

The authoritative release summary is [STATUS.md](STATUS.md); the complete
source-file map is [SOURCE-TRACEABILITY.md](SOURCE-TRACEABILITY.md).
