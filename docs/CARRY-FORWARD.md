# Historical carry-forward — completion stopped after Phases1–4

This checkpoint is retained for provenance only. It was superseded by the
completed 0.3.1 source-audit follow-up; it must not be read as a current blocker
or implementation list. Current status and remaining external boundaries are in
`docs/STATUS.md` and `docs/COMPLETION-REMAINING.md`.

The former offline-tool distribution conflict described below was resolved in
the 0.4.1 release preparation: development tools are now pinned registry
dependencies, while vendor caches remain excluded from source and npm artifacts.

Stopping reason: context threshold reached. No required file is missing. Do not issue a fake BLOCKED.md or claim the final mission is finished.

## Current state

Read docs/COMPLETION-PROGRESS.md first. 380 tests pass; coverage99.94% lines/96.35% branches. Build/lint/format/pack dry-run pass. Original crypto/decimal/model/exchange/client/error-map/catalogue are unchanged. Only existing invoice.ts/index.ts have additive changes; all other implementation is new files. Current package version0.1.0; final0.2.0 not issued.

P1 complete: src/controls/units.ts, immutable102 rows, validateMeasurementUnit, isMeasurementUnit; 113 tests. Unit labels are primary-PDF terminology, not embedded typos. New ControlValidationError extends existing ValidationError and exposes SDK-local code/value/optional direct documented taxCode. AmadastValidationError is an alias, not a copied SDK.

P2 arithmetic complete: src/controls/patterns/{gold,currency,oil,export,common}.ts; 28 tests. Existing invoice validator calls special line calculators where required operands are present. Complete presence/applicability comes later. Gold computes both VAT numerators before final/100 truncation. Currency sovat remains caller input constrained by printed bounds. Oil branch accepts authoritative vba instead of ordinary vra. Export uses authoritative rial base. Vectors are synthetic formulas, not claimed numeric PDF worked examples.

P3 dedicated functions: src/controls/tables/{context,identity}.ts, validateTable03–14 plus validateIdentityTables; 65 tests. ControlContext supplies comparison/submission times, officially announced interval, reference invoice, memory-scoped serial history and external predicates. check(table,printedRule,invoice,lineIndex?) returns true/false/undefined. ExternalEvidenceRequiredError names UG-11 and exact table/rule; it explicitly demands caller/server authority, never invents matching data. Missing announced policy is CONTROL_CONTEXT_REQUIRED, not a guessed number. No automatic network lookup was added. EligibilityNotice/onNotice preserves systemic-benefit mismatch/unconfirmed outcomes for Table12rule2 and Table13rule5; do not make these rejection errors.

P4 dedicated functions: src/controls/tables/aggregates.ts, validateTable15–28 plus validateAggregateTables; 50 tests. Exact sums and settlement relations on present/applicable fields. Missing mandatory presence is to be selected by Table1 pattern matrix, not falsely imposed on outside-pattern fields. Identity/aggregate groups are NOT yet called from root validateInvoice; this must happen with the full context/presence design during Phase6. Existing root still has legacy inno/inty/inp/body assumptions that contradict optional/outside-pattern source cases. Only minimal source-required adjustments are authorized.

## Next action: Phase5, do not restart completed phases

1. Read latest user completion brief and docs/COMPLETION-PROGRESS.md. Preserve frozen D01–D07 and E01–E13. Do not rewrite core modules.
2. Primary invoice PDF pages50–57 were fully read in this turn: Tables29–39. Notes below capture exact rules but reread bounded relevant source blocks before coding. Pages58/60/62–69/70–71/79–81/92 were read for Phase2; full relevant Table41/43/45/50–53 rows still need final review. No source SDK code/archive behavior was used.
3. Implement Tables29–53 in src/controls/tables/body.ts, one function each plus tests. Table29 has9 printed rules, not just13-digit shape: product bank, single-product taxpayer context, VAT/legal data, waybill service identity, currency-service vocabulary, stock systemic benefit, single-line stock/chain, chain record matching. Distinguish systemic-benefit observations from validity failures.
4. Table30 optional sstt max400; explicitly no other current rule. Table31 positive am, 1 for airplane6/waybill8; export/customs quantity and stock benefit comparison. Table32 optional mu membership (already done), plus stock-announcement benefit comparison. Table33 positive kg nw and optional for export service; external customs match. Table34 positive fee, export optional RV/As, waybill base-cost context. Table35 non-currency cfee=fee/exr and4-decimal truncation. Table36 currency3-char ISO4217 membership requires supplied authoritative codes; do not treat uppercase letters as membership proof. Export customs currency match. Table37 positive exr, transaction-date exchange and customs match. Table38 positive rial value; customs mismatch can cause lack of systemic approval/debt, not blanket manual invalidity (p56). Table39 positive foreign value and exact customs match.
5. Read remaining relevant pages to implement40–53, including other-tax/fund rule scope and strict gold component inequalities. Do not merely wrap standalone helpers and count missing rules as complete.
6. Continue Phase6 Tables54–88. Read primary p74–94 and Table1 p14 plus JSON appendix as needed. The legacy root currently raises ValidationError for sg, not the requested ContractGapError. During Phase6 minimally change it to ContractGapError(UG-12), with the corresponding existing test expectation changed transparently. Keep sg exact shape UG-12 guarded as requested even though prompt elsewhere suggests array{sgid,sgt}; do not silently fill the declared unrecoverable. Add full source-dependent field presence matrix and cross-table orchestration. Ensure original valid tests remain meaningful; context additions and source-required small fixes are permitted, not wholesale rewrites.
7. Phase7: read primary I§5 p15–18 before adopting prompt transition map. Reference eligibility between immutable invoice documents is not necessarily a mutation of an existing invoice. Verify RETURN reference edges; do not accept user-embedded summary over PDF. Keep cartable inquiry only. Frozen D07 keeps TIMEOUT as observation: the prompt's claim terminal/poll-again cannot override source/frozen decision. Read technical p17–18 to verify purpose=1 before selection logic. Add explicit keyId selection and sandbox URL override without invented endpoint/default changes.
8. Phase8: index every source file with actual PDF sections; extend catalogue metadata rather than replace. Reconcile residuals honestly; do not mark policy/source unknowns resolved merely by test count. Complete QA V01/V02, full outer error list preservation and exact nanosecond query windows without changing core unnecessarily. Update0.2.0 only when readiness is supported.

## Distribution conflict to solve transparently in Phase8

Current offline devDependencies point at vendor/offline/*.tgz and .npmrc enforces offline installation. User's final source ZIP must exclude vendor tooling. A source ZIP with those references but without their targets cannot install on a fresh machine. Do not deliver broken references or silently change frozen engineering policy. Document a workable standard-dependency/cache provisioning distribution path; no new dependency names are needed. Intermediate checkpoint retains original offline tool archives for reproducible continuation; it is NOT the requested final vendor-free release source ZIP.

## Remaining important mismatches

ControlValidationError.code values such as TABLE_4_FUTURE/MU_NOT_IN_LIST are explicitly SDK-local, not fabricated remote RC_TXPS codes. Direct taxCode is assigned only when primary catalogue explicitly maps it (02002/0300101/0300601/0304401). A generated RC_TXPS code for every new field cannot be guessed from an older84-row code catalogue; keep namespaces separate under D03/C02.

Original QKM82–89 text is unrecovered; historical analysis is not normative. Minimal rebuild already recorded; do not stop on it. Required PDFs remain in upload/; raw extracts in docs/extracted/ locally. Do not copy document private keys/certs/tokens into source/npm artifacts. Frozen core tests use a credential-free Table2 fixture and ephemeral invalid-authority test credentials.

## Exact verification after continuing

npm install; npm run build; npm test; npm run lint; npm run format -- --check; npm run test:coverage; npm pack --dry-run. Execute each node examples/<file>.mjs separately: node examples/*.mjs does not run each file. Preserve90/90 coverage gates. Current per-file test counts/logs in docs/verification-logs/completion-p4/. Final requested table coverage must count verified rule coverage/applicability, not just86 function names or unit-positive test count.
