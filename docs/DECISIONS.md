# Decisions

## Protocol decisions

- D-01: Use only supplied PDFs as normative sources. Inventory archives remain unopened for rules. User evidence boundary; EVIDENCE.md.
- D-02 / C-01: No cross-release SDK compatibility claim; use named PDF versions per operation. SDK-release contradiction remains unresolved [JAVA-GUIDE p.4].
- D-03 / C-02: Invoice fields are taken from the invoice instruction's own field-definition table [RC_IITP.IS_V7.9 §7 Table 2 p.19–22]; error field numbers are retained only in their error-code namespace [RC_TXPS.EC_V02 §3 Table 8 p.28–32]. This scopes each catalogue's purpose; it does not establish cross-edition equivalence.
- D-04 / C-03: Preserve each observed shape at its own layer; do not convert a nested processing failure into an outer HTTP failure [RC_TICS.IS_v1.6 §8-1 p.35]; [RC_TXPS.EC_V02 §2.1 p.4]. Complete endpoint precedence remains unknown.
- D-05 / C-04/C-05/C-08: The PDF has method/spelling/example contradictions; the 0.4.1 audit retains the locally selected PDF POST heading plus supplied Java `RegisterPaymentRequestDto`/`RequestProviderImpl` contract and preserves the response model without copying the malformed example. Live conflict resolution remains UG-02 [RC_TICS.IS_v1.6 §11 p.45–47].
- D-06 / C-06: Emit the explicitly defined UTC-second Z form [RC_TICS.IS_v1.6 §5-1-2 p.11]. No permissive offset parser or skew claim.
- D-07 / C-07: Preserve TIMEOUT as an observation; do not infer transition or terminality [RC_TICS.IS_v1.6 §8-3 p.40].
- D-08 / C-09/C-10: Expose local data diagnostics with scope limits; preserve unresolved guide-only fields behind runtime guards. Never silently rewrite optional values [RC_IITP.IS_V7.9 §7 p.23].

## Engineering decisions (not protocol claims)

- E-01: TypeScript strict, ES2022/NodeNext; tsc emits ESM declarations and CJS through a second compiler pass. A local build script writes dist/cjs/package.json. No runtime dependency.
- E-02: node --test exercises generated JS; use built-in crypto and injected fetch for deterministic integration tests. Node 18 runtime support; installed Node version is separately recorded.
- E-03: ESLint checks emitted JS while tsc strict checks TS. A deterministic TypeScript-printer/JSON formatter is used instead of unavailable Prettier; .prettierrc records style preferences only. Source comments and exact string literals are retained by the printer. Format is a genuine comparison check, not a no-op.
- E-04: TypeScript, Node type definitions and ESLint are pinned development-only tools resolved from the npm registry. They are excluded from the npm distribution and are not runtime dependencies; the source release does not carry a private tool cache.
- E-05: Scaled bigint arithmetic and exact numeric-token serialization avoid IEEE-754 monetary loss. Decimal-string inputs are a local ergonomic API; numeric fields are emitted as JSON numbers, string identifiers remain strings. No crypto primitive is reimplemented.
- E-06: Zero automatic retries and no library-imposed timeout default. Explicit unsupported timeout/retry requests raise local `ValidationError` rather than supplying guessed policy. Network failures are typed and do not retain full payloads. [RC_TXPS.EC_V02 §2.1 p.4]
- E-07: The raw evidence PDFs/extractions and historical analyses are source-workspace artifacts. npm files whitelist excludes them and all document-sample cryptographic material.
- E-08: Version 0.4.1 for this audit, MIT for newly authored code, manual semantic-version changelog, prepublish build/test/lint/format/pack checks. No fictitious author/repository metadata. No npm publish operation is authorized or attempted by this work.
- E-09: GitHub Actions is an engineering default; it is not evidence of an existing repository. Runtime smoke tests should cover Node 18, 20 and 22. Coverage is reported honestly; the configured local thresholds pass on the installed toolchain.

- E-10: The GitHub/source release uses normal npm dependency resolution for the pinned development tools. `.npmrc` disables funding notices only; audit and install-script policy remain npm defaults. This affects development tools only, not SDK runtime.
- E-11: Native coverage instrumentation targets emitted ESM only; CommonJS parity has a separate smoke test. Global 90% line/branch thresholds are enforced by the coverage script on the installed Node 24 toolchain. Minimum-runtime coverage is a separate unverified obligation.

- E-12: OpenSSL is used only by tests/examples to issue ephemeral self-signed invalid-authority X.509 fixtures; Node crypto does not provide an X.509 certificate issuer. No certificate/private key fixture is stored.
- E-13: Repeat installation exposed npm pruning unregistered folder dependencies. Final devDependencies use local bundled .tgz tool archives; repeat npm install and lint pass. .npmrc does not disable lifecycle scripts in the final source; prepublishOnly runs verify plus coverage. Offline publication requires an explicit network-policy override by the publisher.

## Completion P1 — units

Preserve printed PDF labels and exact string codes over embedded mistranscriptions (D-01, C-11). Add a frozen 102-row map and membership validator. MU_NOT_IN_LIST is explicitly SDK-local: RC_TXPS does not print that literal remote code. ControlValidationError extends the existing ValidationError without changing the frozen base class; AmadastValidationError is an additive compatibility alias requested by the brief. [RC_IITP.IS_V7.9 §8-30 Table 32 p.52; RC_UMGS.ST_V1.18 p.3–4]

## Completion P2 — special calculations

Keep ExactDecimal unchanged. Gold's printed two-term VAT numerator is summed exactly before field truncation; no per-term rounding is introduced [Table44 p.62; general rule p.23]. Pattern-specific formulas are explicit branches within their source tables; ordinary formula helpers are not applied to special bases. Currency sovat and seller-profit components remain caller inputs because missing operands must not be invented. External product/customs/rate authority is separate from local arithmetic. Numerical tests are synthetic formula vectors; only constants explicitly printed (gold fee VAT 10, purity bound 1000) are attributed as source values.

## Completion P3/P4 source-scoped additions

Table6 does not prohibit type2 buyer data; Table7 marks inno optional. Pattern/type matrix uses non-contiguous IDs printed in Table9. Table10 subject restriction is stock11, not currency2; cancellation and referenced buyer fields are outside pattern, not inherently illegal presence. Eligibility-only conditions in Tables12/13 emit observations. Table25/26 use explicit net-of-tax operands; Table21 retains8-decimal kilogram precision and Table23 retains4-decimal foreign precision. These are additions/corrections grounded in primary p24–49, not revisions to the frozen cross-release/envelope/crypto/tooling decisions.

The generic external predicate is caller-supplied authoritative evidence; no endpoints/data or false positives are invented. Missing Table 3 acceptance evidence is reported as ContractGapError UG-01; other missing authority evidence is reported as ContractGapError UG-11, while false predicates remain local control failures. SDK-local diagnostic codes stay distinct from optional directly documented taxCode values. Existing candidate catalogue is preserved unchanged.
