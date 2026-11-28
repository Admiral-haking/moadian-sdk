# Historical coverage 100% task — complete

Current 0.3.1 verification supersedes the checkpoint counts below: 629 tests,
100% lines, 100% branches, and 100% functions. The historical notes remain for
reproducibility only.

Final verification passes 590/590 tests and 100% lines, branches and functions.
All three coverage thresholds are enforced at 100% in package.json.
Build, lint, format check and package dry-run pass. See docs/VERIFICATION.md.
The earlier progress notes below are historical.

User requires 100% lines and branches across the existing ESM coverage scope.
Do not mark complete or change exclusions/threshold scope to inflate results.

Baseline: 551 tests, 97.92% lines / 90.22% branches.
Current: 563 tests, all pass; 99.86% lines / 93.20% branches / 98.69% functions.
Command: `npm run test:coverage`. Latest full report:
`/tmp/moadian-coverage-100-latest.log`.

Added meaningful group-integration/negative-evidence tests:
`tests/unit/table-group-boundaries.test.mjs` and
`tests/unit/v1-input-boundaries.test.mjs`. No production source edits,
no exclusions, no production network calls during this task.

Next action: read the latest report's per-file uncovered lines; collect V8
branch ranges using NODE_V8_COVERAGE into a temporary directory and map ranges
to emitted source. Add regression inputs for reachable untested conditions.
Inspect redundant negative checks in body.ts: decimal()/field() already reject
negatives before Tables46–51/53 repeat comparisons, so some branches are
provably unreachable through supported inputs. Do not mock decimal results to
force them. Any removal must preserve error codes and be backed by boundary
tests; user originally froze earlier phase files, so preserve their behavior.
Review protection/crypto.ts signJson catch and try/catch JSON parsing paths.
Do not weaken authentication or gaps to exercise branches.

Final completion requires full suite, build, lint, format, ESM coverage showing
100% lines and branches (not rounded claims), updated verification/status docs
and a hard 100% coverage gate only after it genuinely passes.
