# Architecture derived from reviewed protocol

| Module | Responsibility/public surface | Dependencies | Motivation |
| --- | --- | --- | --- |
| model | Invoice/header/line/payment and observed-response types | none | [RC_IITP.IS_V7.9 §7 Table 2 p.19–22]; [RC_TICS.IS_v1.6 §7–10 p.32–45] |
| diagnostics | SDK errors, raw catalogue identities, unknown/gap errors | model | [RC_TXPS.EC_V02 §2.1 p.4] |
| decimal | Exact local decimals and numeric JSON serialization | diagnostics/model | [RC_IITP.IS_V7.9 §7 p.23] |
| protection | Credential loading, certificate matching, JWS/JWE | crypto, diagnostics, decimal | [RC_TICS.IS_v1.6 §5 p.9–17; §7 p.19–23] |
| controls | Reviewed field/relationship/arithmetic diagnostics, caller-owned authority snapshots, and transported-goods shape | model/decimal/diagnostics | [RC_IITP.IS_V7.9 §7 p.23; Tables 3–88 p.24–94] |
| exchange | Fresh-nonce requests, endpoint schemas, typed failure boundary | fetch/protection/diagnostics | [RC_TICS.IS_v1.6 §5–10 p.9–45] |
| client | MoadianClient: nonce, serverInformation, submit, inquiryByReference, inquiryByUid, inquiry, taxpayer, fiscalInformation, cartable, explicit payment registration, and guarded legacy mutations | all above | Contract C-2–C-8 |

Public low-level functions allow exact signing/encryption/calculation checks independently of networking. There is no application/server/framework. Source structure is an engineering decision E-01–E-09, not a mechanical Java-SDK translation. Runtime imports are Node built-ins only.

Dependency order: model -> diagnostics/decimal -> controls/protection -> exchange -> client. This implementation graph is acyclic; historical semantic domain reciprocity is not misrepresented as an acyclic source fact.

Build: tsc ESM plus CommonJS declarations; strict ES2022, NodeNext for ESM. Test: node --test unit/contract/mock-fetch integration with real ephemeral crypto. Lint: ESLint emitted JS plus tsc TS checking. Format: deterministic compiler-printer plus JSON formatter. Pinned development tools install from the npm registry; see DECISIONS.md E-01–E-10 for release and CI rationale.

Testing obligations: numeric precision/truncation, base64url signing input, RSA-OAEP SHA-256 and GCM AAD/tag, certificate/key mismatch, explicit chain-policy inputs, fresh nonce per call, exact query multiplicity and sub-second windows, no replay/retry, hostile response and error-shape validation, catalogue identity preserving leading zeros, required-input diagnostics, ESM/CJS import smoke tests and tarball allowlist. Ephemeral test keys are generated in memory; no document credentials are fixtures. Tables 3–88, four patterns, 102 units, typed payment requests and Java-compatible transported-goods DTOs are covered locally. Live tax-authority acceptance remains outside local verification.

Non-goals: account registration, certificate issuance, trust-store hosting, CRL/OCSP service implementation, native PKCS#11 provisioning, official authority-source URL/schema invention, buyer-reaction mutation absent from evidence, hidden retries, tax-rate invention, live invoice acceptance, and claims of package completeness without verification. These are explicit external boundaries, not omitted local table implementations.
