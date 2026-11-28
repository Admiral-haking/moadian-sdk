# Sandbox/simulation report — 0.4.1

## Result

The offline simulation path passed. Mock fetch functions exercised nonce,
server-information, invoice submission parsing, inquiry, cartable and payment
request/result boundaries without opening a remote connection. The full suite
passed **669/669** tests; mutation smoke killed all three configured mutants.

No sandbox or production write was sent. No invoice, payment, token, certificate
or private key was created for this report.

The final credential gate was also checked without printing values: all five
`MOADIAN_*` variables were missing, the operator private-key file was present,
and the matching certificate file was absent. The targeted simulation paths
for client submission, payment and submission validation passed **20/20** with
injected in-memory fetch functions and no remote call.

## Why live sandbox was not run

The current operator environment does not provide a matching X.509 certificate
for the private key. V2 signing requires that certificate in JWS `x5c`, and the
client rejects incomplete credentials before any protected request. The SDK
also treats an undocumented `environment: 'sandbox'` option as local validation,
so a base URL must be selected explicitly from authoritative operator data.

## Reproduction

```sh
npm install
npm run build
npm test
npm run test:coverage
node tooling/mutation-smoke.cjs
```

The tests use only `tests/fixtures/helpers.mjs` ephemeral test material and
in-memory `fetch` stubs. To move to a real sandbox later, provision the
registered certificate/key pair outside the repository, run read-only nonce and
server-information checks first, and keep production invoice/payment writes
disabled until UG-01/02/11/12 are resolved by the operator.
