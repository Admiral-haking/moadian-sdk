# Public API reference

All exports are from the package root; runtime import paths are not public API. Contract C-1–C-10 establishes the reviewed evidence boundary. All source declarations carry contract/evidence doc comments.

| API | Behavior / contract |
| --- | --- |
| MoadianClient(config) | RSA key/certificate matching and exchange config; C-3,C-7,C-9 |
| .nonce(ttl?) | Unauthenticated one-use challenge, 10–200 seconds; C-3 |
| .serverInformation() | Server time/encryption-key observations; C-3,C-4 |
| .submit(items,key) | Reviewed local controls, invoice JWS/JWE, then packet POST; C-4,C-5,C-8 |
| .submitPackets(packets) | Caller-protected packets, limit/identity checks; C-5 |
| .inquiryByReference(ids,window?) | Repeated referenceIds; C-5 |
| .inquiryByUid(ids,fiscalId,window?) | Repeated uidList; C-5 |
| .inquiry(options?) | Time-range/page/status filters; C-5 |
| .taxpayer(economicCode) | File observation; C-6 |
| .fiscalInformation(memoryId) | Memory observation; C-6 |
| .cartable(taxIds) | Read-only reaction/Article 6 observations; C-6 |
| .payment(request) | Validates the typed request, then raises `ContractGapError` UG-02 before any payment write; C-7 |
| .registerPayment(request) | Explicit Java-selected payment POST contract for caller-controlled simulation; validates request/response without claiming live acceptance; C-7 |
| .reactToInvoice() | Deterministic `ValidationError`; the supplied contract exposes cartable observation but no reviewed mutation endpoint; C-6 |
| SigningCredentials(input) | Load/match local RSA signing credentials; C-3 |
| .signJson(json,date?) | Compact RS256 JWS over exact UTF-8 JSON text; C-3,C-4 |
| .signIdentity(nonce,clientId,date?) | Fresh identity assertion; C-3 |
| encryptJws(jws,key) | OAEP-256/A256GCM, explicit 4096-bit server key; C-4 |
| verifyJws(jws,key) | Signature-only verification, not trust or claim validation; C-3,C-5 |
| selectServerKey(publicKeys,keyId?) | Selects purpose-one key; one candidate is automatic, ambiguity requires `keyId`, absent authority key data is `ContractGapError` UG-11; C-7 |
| ExactDecimal.from(value) | Exact plain decimal; safe number or text; C-8 |
| .add/.subtract/.multiply(other) | Exact arithmetic; C-8 |
| .divide(other,digits)/.truncate(digits) | Toward-zero truncation; C-8 |
| .equals/.compare/.toString | Exact comparison/text; C-8 |
| beforeDiscount(am,fee) | Ordinary am × fee truncated 0; C-8 |
| afterDiscount(prdis,dis) | Ordinary subtraction truncated 0; C-8 |
| vatAmount(base,rate) | Ordinary base × rate / 100 truncated 0; C-8 |
| paymentShare(amount,cap,tadis) | Multiplication before division; zero denominator is a local `ValidationError`; C-8 |
| validateInvoice(invoice,context?) | Local shape plus Tables 3–88 orchestration when authority context is supplied; collects field errors; root `header.sg` remains `ContractGapError` UG-12 after low-level shape checking; C-8 |
| serializeInvoice(invoice) | Reviewed checks and exact numeric wire tokens; C-4,C-8 |
| generateTaxId(memoryId, serial, createdAt) | Generates the recovered tax ID from three required caller inputs; C-2 |
| createAuthorityContext(snapshot) | Binds caller-owned product/service/currency authority facts; full Table 36 ISO-4217 and Table 43 VAT-rate membership fail closed when no authoritative source is supplied; C-8 |
| createAuthorityContextFromSource(snapshot, asOf?) | Validates a versioned effective snapshot; C-8 |
| loadAuthorityContext(options) | Fetches only an explicitly selected HTTPS source and decodes caller-owned schema; C-8 |
| verifyCertificateChain(leaf, policy) | Verifies against explicit roots/intermediates/CRLs; missing trust/revocation evidence is `ContractGapError` UG-11; C-3 |
| transitionState(current,next) | Frozen subject transition map; invalid transition is `STATE_INVALID_TRANSITION`; C-2 |
| mapApiError(code,status) | Known ApiError or UnknownError without guessed retryability; C-7 |
| DocumentedErrorCode/errorCatalogue | Named explicit identities/context transcription; C-7 |

## Public types

- `MoadianConfig` — declaration in `src/client.ts`; [Contract C-2–C-8].
- `InvoiceSubmission` — declaration in `src/client.ts`; [Contract C-2–C-8].
- `DocumentedErrorCode` — declaration in `src/diagnostics/codes.ts`; [Contract C-2–C-8].
- `ErrorCategory` — declaration in `src/diagnostics/errors.ts`; [Contract C-2–C-8].
- `FetchLike` — declaration in `src/exchange/http.ts`; [Contract C-2–C-8].
- `Nonce` — declaration in `src/model/exchange.ts`; [Contract C-2–C-8].
- `ServerKey` — declaration in `src/model/exchange.ts`; [Contract C-2–C-8].
- `ServerInformation` — declaration in `src/model/exchange.ts`; [Contract C-2–C-8].
- `InvoicePacket` — declaration in `src/model/exchange.ts`; [Contract C-2–C-8].
- `SubmissionReceipt` — declaration in `src/model/exchange.ts`; [Contract C-2–C-8].
- `ProcessingStatus` — declaration in `src/model/exchange.ts`; [Contract C-2–C-8].
- `CartableStatus` — declaration in `src/model/exchange.ts`; [Contract C-2–C-8].
- `ContentMessage` — declaration in `src/model/exchange.ts`; [Contract C-2–C-8].
- `InquiryResult` — declaration in `src/model/exchange.ts`; [Contract C-2–C-8].
- `InquiryWindow` — declaration in `src/model/exchange.ts`; [Contract C-2–C-8].
- `RangeInquiry` — declaration in `src/model/exchange.ts`; [Contract C-2–C-8].
- `TaxpayerInformation` — declaration in `src/model/exchange.ts`; [Contract C-2–C-8].
- `FiscalInformation` — declaration in `src/model/exchange.ts`; [Contract C-2–C-8].
- `CartableResult` — declaration in `src/model/exchange.ts`; [Contract C-2–C-8].
- `DecimalInput` — declaration in `src/model/invoice.ts`; [Contract C-2–C-8].
- `InvoiceHeader` — declaration in `src/model/invoice.ts`; [Contract C-2–C-8].
- `InvoiceLine` — declaration in `src/model/invoice.ts`; [Contract C-2–C-8].
- `InvoicePayment` — declaration in `src/model/invoice.ts`; [Contract C-2–C-8].
- `Invoice` — declaration in `src/model/invoice.ts`; [Contract C-2–C-8].
- `CredentialInput` — declaration in `src/protection/crypto.ts`; [Contract C-2–C-8].
- `CertificatePolicy` / `CertificateSource` — explicit trust and revocation inputs; [RC_TICS.IS_v1.6 §5 pp.9–12].
- `AuthoritySourceSnapshot` / `AuthoritySourceOptions` — versioned caller-owned authority data; [RC_IITP.IS_V7.9 Tables29,36–39,52,79 pp.50–57,71–72,87].

## Error classes

MoadianError, ValidationError, CryptoError, ProtocolError, TransportError, ApiError, UnknownError and ContractGapError are typed boundary errors [Contract C-7]. Public category/code identify safe diagnostics. ApiError/UnknownError retain HTTP status. ValidationError retains a safe field path. ContractGapError.gap names a residual entry. No raw body, key, signed payload or exception cause is attached.

`ValidationError.fieldErrors`, `ContractGapError.fieldErrors` and
`ControlValidationError.fieldErrors` preserve all collected field paths when
full validation runs. `ApiError.errorCodes` and
`UnknownError.errorCodes` preserve every bounded outer error identity in source
order. [RC_TXPS.EC_V02 §§2–3 pp.4–33; Contract C-7–C-8]
