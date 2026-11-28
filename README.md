# moadian-sdk

Evidence-traceable TypeScript SDK for the reviewed Moadian collection surface.
Node.js 18+, built-in `fetch`/`crypto`, ESM/CommonJS, and no runtime
dependencies.

## Verification status — 0.4.1

- 669 local unit, contract and integration tests pass.
- 100.00% line and function coverage; 99.95% branch coverage over
  `dist/esm/**` (the remaining branch is a cryptographic certificate-match
  edge; it is not padded or ignored).
- Tables 3–88: 86/86; special patterns: 4/4; units: 102/102.
- Verification uses mock/simulation transports only. No production invoice or
  payment write was sent.
- Live Moadian acceptance is not claimed because the matching X.509
  certificate and the four documented contract boundaries are not available:
  UG-01, UG-02, UG-11 and UG-12.

The SDK never fabricates a certificate, trust anchor, token, serial allocation,
or invoice data. `ContractGapError` is used at the four deliberate runtime
boundaries (UG-01, UG-02, UG-11 and UG-12); unresolved scope is documented in
[docs/RESIDUAL-UNKNOWNS.md](docs/RESIDUAL-UNKNOWNS.md).

```sh
npm install ./teamcorestudio-moadian-sdk-0.4.1.tgz
```

```ts
import { MoadianClient } from '@teamcorestudio/moadian-sdk';

const client = new MoadianClient({ clientId, privateKey, certificate });
const info = await client.serverInformation();
// submit() is a write. Supply only a real, reviewed invoice and registered
// credentials when you intentionally move beyond simulation.
void info;
```

Supply your own registered certificate/private-key pair, invoice, allocated
serial and UUID correlation identity. Never paste credentials into logs or
source control. Each protected call obtains a fresh nonce; submissions are not
automatically retried, and a receipt does not mean content acceptance.

[Getting started](docs/getting-started.md) · [API](docs/api-reference.md) ·
[Errors](docs/error-handling.md) · [Status](docs/STATUS.md) ·
[Verification](docs/VERIFICATION.md) ·
[Source traceability](docs/SOURCE-TRACEABILITY.md) ·
[Gap verification](docs/GAP-VERIFICATION.md)

The source-only release ZIP contains no development cache. The npm package
contains no PDFs, extracted analysis, tests, vendor archives, credentials,
certificates or private keys.

To run the development checks from a clone or the source ZIP, install the
version-pinned development tools from the npm registry, then run:

```sh
npm install
npm run build
npm test
```
# moadian-sdk
