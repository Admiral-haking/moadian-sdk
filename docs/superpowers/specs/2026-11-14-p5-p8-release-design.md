# Moadian SDK P5–P8 Release Design

## Intent

Complete the documented invoice control surface from Tables 29–88 and ship
`moadian-sdk` 0.2.0 while preserving the tested Phase 1–4 implementation.
The release is locally production-complete except for the four explicit
authority/contract gaps UG-01, UG-02, UG-11 and UG-12.

## Goals

- Add one named validator for every control table 29–88, with table-specific
  local diagnostics, exact decimal arithmetic, conditional presence rules,
  and explicit authoritative-context callbacks where the PDFs require data
  outside the invoice.
- Keep `validateInvoice` additive and ordered: shape/units, identity,
  aggregates, body, payments, pattern-specific controls, then cross-table
  checks. Collect independent failures with field paths.
- Implement the requested invoice-subject transitions, purpose-1 server-key
  selection, and explicit `keyId`/`baseUrl` configuration.
- Preserve the four unrecoverable gaps as `ContractGapError` and document
  every remaining uncertainty honestly.
- Verify, package, and produce the source ZIP and npm tarball without raw
  PDFs, extracted text, analysis, credentials, or new runtime dependencies.

## Non-goals and anti-goals

- Do not rewrite or re-derive Phase 1–4 units, patterns, model fields,
  identity tables, aggregates, crypto, decimal arithmetic, transport, or
  catalogue behavior.
- Do not invent product-bank, customs, exchange-rate, insurance, cartable,
  trust-anchor, payment-write, or compound-`sg` authority data.
- Do not change the documented TIMEOUT observation semantics or add retries,
  polling, sandbox endpoint guesses, or network lookups.

## Approaches considered

1. Rewrite the root validator and expand the invoice model. This would make
   the new matrix superficially simple but would risk changing the frozen
   Phase 1–4 wire contract.
2. Add independent family modules with a shared optional `ControlContext`,
   then compose them from the root validator. This keeps source boundaries,
   permits authoritative comparisons without fabricating data, and supports
   focused table tests. This is the selected approach.
3. Add a runtime dependency for schema/decimal validation. This is excluded
   by the no-new-runtime-dependency contract and would add packaging risk.

## Architecture decisions

- `body.ts` owns Tables 29–53, `payments.ts` owns Tables 54–62,
  `gold-currency.ts` owns Tables 63–66, `transport.ts` owns Tables 67–80,
  and `stock-insurance.ts` plus `oil-article9-notes.ts` own Tables 81–88.
- Each table function accepts the invoice and/or current line plus a
  caller-supplied context as needed. Missing source-side evidence raises the
  existing UG-11 contract gap; missing `sg` schema remains UG-12.
- Field-level failures use `AmadastValidationError`/`ControlValidationError`
  and an additive array of field-error records. Existing single-error
  construction remains valid.
- The public state and key helpers live in new modules. Existing public names
  remain exported, but the old UG-04/UG-05 guards are replaced only where the
  requested Phase 7 behavior is now fully specified.

## Evidence boundary

Normative behavior is cited to the local primary-source analysis of
`RC_IITP.IS_V7.9` Tables 29–88, `RC_TICS.IS_v1.6` §§5–8, and the existing
evidence index. No PDF is downloaded or copied into the release artifacts.
Where the source does not specify a value or shape, the implementation uses
an explicit context predicate or retains a named ContractGapError.

## Release acceptance

The release is accepted only after the complete test suite, build, lint,
format check, coverage report, npm dry-run, artifact-content checks, and the
exact verification commands are recorded in `docs/VERIFICATION.md`. The
status document must state the four remaining gaps by identifier and must not
claim more table/rule coverage than the tests demonstrate.
