# Package structure — 0.4.1

The npm artifact is restricted by `package.json` files; raw evidence,
credentials, extracts, tests and development tooling are excluded. The source
ZIP contains source, tests, documentation, examples and build tooling, but
deliberately excludes `vendor/` caches, `dist/`, historical analysis, PDFs,
verification logs and release archives. A fresh source extraction installs the
pinned development tools from the npm registry.

Reproducible source-install path:

```sh
npm install
npm run build
npm test
```

No new runtime dependency is introduced by this development-tool provisioning
path.

- `src/client.ts` — typed protocol implementation
- `src/controls/catalogue.ts` — typed protocol implementation
- `src/controls/invoice.ts` — typed protocol implementation
- `src/controls/authority.ts` / `src/controls/authority-source.ts` — explicit caller-owned authority binding and source adapter
- `src/controls/shipping-goods.ts` — transported-goods DTO shape and validation
- `src/decimal/exact.ts` — typed protocol implementation
- `src/diagnostics/codes.ts` — typed protocol implementation
- `src/diagnostics/errors.ts` — typed protocol implementation
- `src/exchange/http.ts` — typed protocol implementation
- `src/index.ts` — typed protocol implementation
- `src/model/exchange.ts` — typed protocol implementation
- `src/model/invoice.ts` — typed protocol implementation
- `src/model/state.ts` / `src/model/tax-id.ts` — local subject transitions and recovered tax-ID algorithm
- `src/protection/crypto.ts` — typed protocol implementation
- `src/protection/certificate-policy.ts` / `src/protection/server-keys.ts` — explicit certificate policy and purpose-one key selection
- `src/v1/` — isolated legacy V1 client, models, envelope and service errors
- `tests/contract/contract.test.mjs` — verification/example/development support
- `tests/fixtures/helpers.mjs` — verification/example/development support
- `tests/integration/client.test.mjs` — verification/example/development support
- `tests/unit/core.test.mjs` — verification/example/development support
- `examples/01-calculations.mjs` — verification/example/development support
- `examples/02-invoice.mjs` — verification/example/development support
- `examples/03-gaps.mjs` — verification/example/development support
- `examples/04-offline-inquiry.mjs` — verification/example/development support
- `tooling/build.cjs` — verification/example/development support
- `tooling/format.cjs` — verification/example/development support
- `.github/workflows/ci.yml` — verification/example/development support

`docs/` contains evidence, contract, architecture, API guidance and
verification/status reports. Historical checkpoint files are explicitly marked;
the primary PDF corpus is not packaged. [RC_IITP.IS_V7.9 Tables3–88 pp.24–94;
RC_TICS.IS_v1.6 §§4–11 pp.6–47]
