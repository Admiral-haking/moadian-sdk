/** Legacy V1 entry point. Contract and evidence boundaries: docs/v1.md.
 * [RC_TICS.IS_v1.6 §§5–9 pp.9–43; JAVA-GUIDE pp.10–24] */
export { MoadianV1Client } from './client.js';
export type { V1Config, V1Submission } from './client.js';
export { normalizeV1, signV1 } from './crypto.js';
export { encryptV1 } from './envelope.js';
export type { V1Envelope } from './envelope.js';
export { generateTaxId, hasTaxIdShape } from '../model/tax-id.js';
export { V1ServiceError } from './errors.js';
export type { V1ServerInformation } from './models.js';
export type { V1FiscalInformation, V1TaxpayerInformation } from './models.js';
export type { V1Receipt } from './models.js';
export type { V1InquiryResult, V1ContentError } from './models.js';
