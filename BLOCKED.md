# Historical sandbox verification gate

This file records the 2026-11-14 sandbox credential gate. It is not a current
blocker for the local 0.4.0 source completion. No credentials are stored here,
and no live production invoice or payment was created. Current verification and
the deliberately external certificate/authority boundaries are documented in
`docs/VERIFICATION.md` and `docs/COMPLETION-REMAINING.md`.

Date: 2026-11-14
SDK version: 0.2.0
Stopped at: Phase 1, step 1.1 — required environment variables.

The following required environment variables are missing from the process environment:

- `MOADIAN_BASE_URL`
- `MOADIAN_FISCAL_ID`
- `MOADIAN_PRIVATE_KEY_PATH`
- `MOADIAN_CERTIFICATE_PATH`
- `MOADIAN_ECONOMIC_CODE`

Verification checked presence only; no credential values were printed or recorded.
Per the sandbox request's explicit stop condition, no connectivity requests,
certificate inspection, build, authentication, invoice submissions, or subsequent
phases were attempted. No sandbox invoices were created. SDK source was unchanged.

Next action: provision all five variables securely in the execution environment,
then resume Phase 1 at step 1.1. Do not paste credential values into the chat.

## Current production-send blocker — 2026-11-28

An explicit request to test/send a low-value production invoice was received,
but no production request was attempted. The caller-owned private key at
`/home/alikheiri/.moadian/sandbox/private-key.pem` parses successfully and is
mode `600`; the corresponding X.509 certificate file is absent. The SDK
requires the matching certificate to build the signing credential and place
`x5c` in the signed request, so a private key or registered public-key record
alone cannot be used. No certificate, invoice identity, economic code, product
identifier, serial allocation, or production response was fabricated. The
current shell also has none of the five `MOADIAN_*` variables configured.

Until a valid authority-issued certificate matching this private key is stored
outside the repository, the operational base URL and credential environment are
provisioned in the sending shell, and real taxpayer/product/invoice fields are
provided locally, sending is blocked. No production invoice or payment was
created.
