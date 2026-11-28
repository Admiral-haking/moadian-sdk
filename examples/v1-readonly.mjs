import { readFileSync } from 'node:fs';
import { MoadianV1Client } from 'moadian-sdk/v1';

// Explicit opt-in; only token acquisition and own-memory query, no invoice writes.
if (process.env.MOADIAN_ALLOW_LIVE_READ !== '1') {
  throw new Error('Set MOADIAN_ALLOW_LIVE_READ=1 to permit live read-only requests');
}
for (const name of ['MOADIAN_FISCAL_ID', 'MOADIAN_PRIVATE_KEY_PATH']) {
  if (!process.env[name]) throw new Error(`Missing ${name}`);
}
try {
  const client = new MoadianV1Client({
    fiscalId: process.env.MOADIAN_FISCAL_ID,
    privateKey: readFileSync(process.env.MOADIAN_PRIVATE_KEY_PATH),
    ...(process.env.MOADIAN_V1_BASE_URL ? { baseUrl: process.env.MOADIAN_V1_BASE_URL } : {}),
    fetch: (url, init) => fetch(url, { ...init, signal: AbortSignal.timeout(10000) }),
  });
  const auth = await client.getToken();
  const fiscal = await client.getFiscalInformation(auth.token);
  console.log(JSON.stringify({ authenticated: true, fiscalFields: Object.keys(fiscal), fiscalStatus: fiscal.fiscalStatus }));
} catch {
  console.error('V1 read-only check failed; credentials and response values were redacted');
  process.exitCode = 1;
}
