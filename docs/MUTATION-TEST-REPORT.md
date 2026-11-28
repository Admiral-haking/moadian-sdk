# Mutation smoke report — 0.4.1

Command:

```sh
node tooling/mutation-smoke.cjs
```

The harness copies the checkout to a temporary directory, applies one exact
mutation at a time, rebuilds and runs the focused test. It does not modify the
checkout or contact a remote service.

| Mutant | Focused test | Result |
| --- | --- | --- |
| Table 50 `>=` changed to `>` | `tests/unit/independent-contract-audit.test.mjs` | **KILLED** |
| Table 82 Unix-day conversion removed | `tests/unit/tables-stock.test.mjs` | **KILLED** |
| JWS `typ` enforcement removed | `tests/unit/independent-contract-audit.test.mjs` | **KILLED** |

No survivor was observed.
