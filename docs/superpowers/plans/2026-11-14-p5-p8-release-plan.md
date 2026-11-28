# Moadian SDK P5–P8 Release Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Implement Tables 29–88, state/key selection, collecting orchestration, evidence updates, and the 0.2.0 release artifacts without changing the frozen P1–P4 behavior.

**Architecture:** Add focused table-family modules around the existing `Invoice`, `ExactDecimal`, pattern, context, and diagnostic primitives. Compose them through an additive root-validation context and preserve external authority as injected evidence or an explicit contract gap.

**Tech Stack:** TypeScript strict/ES2022 NodeNext, Node built-ins only, Node test runner, existing offline TypeScript/ESLint tooling.

**Spec:** `docs/superpowers/specs/2026-11-14-p5-p8-release-design.md` and the user P4–P8 completion brief.

## Global Constraints

- Preserve the Phase 1–4 implementation and frozen D-01 through D-08/E-01 through E-13 decisions.
- No new runtime dependency; use Node built-ins and existing `ExactDecimal`.
- Every new function and test carries a PDF table/page citation.
- Do not fabricate certificates, keys, tokens, product/customs/insurance data, or an `sg` shape.
- Remaining ContractGapError identifiers are only UG-01, UG-02, UG-11, UG-12.

## Review Focus

- Missing external evidence must not silently pass or become a guessed match: cover with context-predicate and UG-11 tests.
- Pattern-dependent absence must not be rejected outside its scope: cover with ordinary, export, waybill, stock, gold, currency, and Article 9 fixtures.
- Exact decimal truncation and denominator behavior must remain deterministic: cover formulas and zero/negative boundary tests.
- Error collection must preserve every independent field path without changing single-error callers: cover multi-failure and compatibility tests.
- Published artifacts must exclude evidence/source-analysis material and preserve offline source-install behavior: cover tarball/ZIP inspection.

### Task 1: Phase 5 body tables

**Files:**
- Create: `src/controls/tables/body.ts`
- Create: `tests/unit/tables-body.test.mjs`
- Create or extend: `tests/contract/control-tables.test.mjs`
- Modify: `src/index.ts` only to export new table functions/types.

**Interfaces:**
- Consumes `Invoice`, `InvoiceLine`, `ControlContext`, `ExactDecimal`, pattern validators, and unit membership.
- Produces `validateTable29` through `validateTable53` and `validateBodyTables`, with field paths and table-specific local codes.

- [ ] Write failing table-by-table pass/fail tests, with comments citing Tables 29–53 and the source pages.
- [ ] Run the new unit test file and observe missing exports/functions fail.
- [ ] Implement the smallest validators satisfying the rules: 13-digit `sstid`, positive/derived body amounts, ISO code shape plus injected ISO membership, customs predicates, special-pattern arithmetic, gold bounds, payment shares, third-party contract evidence, and `tsstam` formula.
- [ ] Run the unit file and existing Phase 1–4 suite; fix only implementation defects.
- [ ] Add the contract table matrix and run it red/green for all Tables 29–53.

### Task 2: Phase 6 payment, gold/currency, transport, stock, oil, Article 9, notes

**Files:**
- Create: `src/controls/tables/payments.ts`
- Create: `src/controls/tables/gold-currency.ts`
- Create: `src/controls/tables/transport.ts`
- Create: `src/controls/tables/stock-insurance.ts`
- Create: `src/controls/tables/oil-article9-notes.ts`
- Create: `tests/unit/tables-payments.test.mjs`, `tests/unit/tables-patterns.test.mjs`, `tests/unit/tables-transport.test.mjs`, `tests/unit/tables-stock.test.mjs`
- Modify: existing `tests/unit/core.test.mjs` only for the requested UG-12 `sg` guard.
- Modify: `src/index.ts` to export Tables 54–88.

**Interfaces:**
- Consumes Task 1 context/helpers and existing special-pattern modules.
- Produces `validateTable54` through `validateTable88` and family group validators.

- [ ] Write failing pass/fail tests for each table and each conditional presence boundary.
- [ ] Run the new test files and observe missing-module failures.
- [ ] Implement payment identifiers/enums/dates/amounts, gold/currency presence and ranges, waybill fields, the deliberate UG-12 `sg` guard, stock/insurance fields, oil/Article 9, and note limits.
- [ ] Run all new tests plus the complete pre-existing suite; resolve only code/test defects, preserving frozen core.

### Task 3: Phase 7 state, server keys, client configuration

**Files:**
- Create: `src/model/state.ts`
- Create: `src/protection/server-keys.ts`
- Create: `tests/unit/state.test.mjs`, `tests/unit/server-keys.test.mjs`
- Modify: `src/client.ts`, `src/index.ts`, and compatibility tests/docs as needed.

**Interfaces:**
- Produces `InvoiceSubject`, frozen transition map, `transitionState(current,next)`, and `selectServerKey(publicKeys,keyId?)`.
- `MoadianConfig` accepts optional `keyId` and continues passing `baseUrl` through without changing its default.

- [ ] Write failing valid/invalid state and key-selection tests first.
- [ ] Run them red against the current UG-04/UG-05 guards.
- [ ] Implement the frozen subject transition map and purpose-1 key selection with explicit ambiguity/no-key diagnostics.
- [ ] Add config acceptance and preserve existing client network behavior; run all client/core tests.

### Task 4: Phase 8 collecting orchestration and diagnostics

**Files:**
- Modify: `src/controls/invoice.ts`, `src/diagnostics/errors.ts`, `src/diagnostics/control-error.ts`, `src/index.ts`.
- Create: `tests/unit/validation-collection.test.mjs`.

**Interfaces:**
- `validateInvoice(invoice, context?)` validates all applicable families in order, collecting independent field errors and rethrowing a compatible aggregate `AmadastValidationError`.
- Single-error callers retain `field`, `code`, `value`, and optional `taxCode`; aggregate callers receive `fieldErrors`.

- [ ] Write failing tests proving one invalid invoice reports more than one independent field path and that single-error constructors remain compatible.
- [ ] Run red, then implement error collection around each independent check without swallowing `ContractGapError`.
- [ ] Wire presence/applicability matrix and cross-table calls; change `sg` to UG-12 at the required boundary.
- [ ] Run complete tests and coverage; keep gaps explicit rather than padding branches.

### Task 5: Evidence, residual register, release metadata, verification, artifacts

**Files:**
- Modify: `docs/EVIDENCE-INDEX.md`, `docs/RESIDUAL-UNKNOWNS.md`, `docs/STATUS.md`, `docs/VERIFICATION.md`, `docs/CONTRACT.md`, `docs/STATE-MACHINES.md`, `docs/api-reference.md`, `docs/getting-started.md`, `CHANGELOG.md`, `package.json`.
- Create: `moadian-sdk-0.2.0-source.zip`, `tests/contract/control-tables.test.mjs` if not created in Task 1.

- [ ] Add one source citation for every `src/**/*.ts` file and resolve UG-03–UG-10/UG-13/V-01/V-02 honestly.
- [ ] Set package version/changelog/status to 0.2.0 and list only UG-01/UG-02/UG-11/UG-12 as remaining ContractGapError sites.
- [ ] Run `npm install`, `npm run build`, `npm test`, `npm run lint`, `npm run format -- --check`, `npm run test:coverage`, and `npm pack --dry-run`; capture full outputs and counts in `docs/VERIFICATION.md`.
- [ ] Inspect npm contents and create the source-only ZIP; assert no PDF, extracted text, analysis, secret, or vendor archive is present in either release artifact.
- [ ] Run the final verification pass and print the exact final status without claiming unverified rule coverage.
