# Historical plan — superseded by the strict gap-preserving audit

The original release design and current audit require UG-01, UG-02, UG-11 and
UG-12 to remain explicit `ContractGapError` boundaries when authority evidence
is absent. The implementation sequence below is retained as provenance only;
its later proposal to reclassify those boundaries as ordinary validation or to
delegate ambiguous `payment()` is not the current contract.

## Evidence basis

- `TaxIdProvider` and `TaxIdProviderImpl` in the supplied Java SDK 2.0.33
  require `memoryId`, `serial`, and `createDate`; the implementation is a
  direct source-backed algorithm and must not invent missing inputs.
- `RegisterPaymentRequestDto`, `RequestProviderImpl`, and the payment section
  of `RC_TICS.IS_v1.6` define the typed `POST invoice-payment` request and
  response.
- `HeaderDto.sg` and `ShippingGoodDto` in the supplied Java SDK define the
  transported-goods array as `{sgid, sgt}`; RC_IITP Tables 78–80 provide the
  field controls on pp.87–88.
- `RC_TICS.IS_v1.6 §5` states that active intermediate/root certificates are
  trusted by the service. Local signing still verifies key/certificate
  correspondence; the SDK must not fabricate official roots or revocation
  endpoints.

## Implementation sequence

1. Add focused failing tests for all four boundaries before changing runtime
   code. Cover missing tax-ID inputs, V1 missing tax-ID validation, the typed
   payment alias, valid and malformed `sg`, ordinary validation errors when
   caller authority evidence is absent, purpose-one key absence, and explicit
   certificate-policy failures without `ContractGapError`.
2. Replace UG-01 compatibility guards with required-input validation. Keep
   the Java-derived tax-ID algorithm unchanged; remove only the unsafe
   no-input gap path and the V1 submission gap path.
3. Make `payment(request)` delegate to the already implemented typed payment
   registration flow. Preserve the documented Java field vocabulary and POST
   route; do not perform a live payment in tests.
4. Integrate the recovered Java `sg` DTO into local invoice validation and
   serialization. Preserve Table 78–80 checks and authority comparisons, but
   report missing caller evidence as ordinary typed validation rather than a
   documentary gap.
5. Remove UG-11 from executable paths. Keep external authority predicates and
   explicit trust policies caller-owned; represent missing/invalid evidence as
   safe validation or crypto diagnostics. Make absent local trust policy an
   explicit opt-in-policy validation result, while default signing continues to
   rely on the tax authority's documented server-side trust.
6. Update focused and existing tests, docs, evidence index, contract text,
   residual register, status, changelog, README/API descriptions, and package
   version to the next feature release (`0.4.0`). No credentials, sample keys,
   certificates, PDFs, or external source archives enter the package.
7. Run the complete TDD verification loop: build, all tests, coverage, lint,
   format check, install, pack dry-run, source/package scans, and artifact
   inspection. Record exact commands, totals, coverage, and any non-runtime
   external verification boundary in `docs/VERIFICATION.md`.

## Review and security focus

- No default memory ID, serial, creation date, authority URL, trust anchor,
  payment amount, certificate, token, or secret may be generated.
- No test may send an authenticated production request or create a payment.
- Error messages and field errors must not retain key/certificate contents or
  raw external response bodies.
- The final source and npm archives must exclude PDFs, extracted analysis,
  tests, vendor caches, credentials, and external Java artifacts.
