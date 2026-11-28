import { ValidationError } from '../diagnostics/errors.js';
// Tables transcribed from the supplied Java SDK VerhoeffAlgorithm.java.
const multiplication = [
    [0, 1, 2, 3, 4, 5, 6, 7, 8, 9], [1, 2, 3, 4, 0, 6, 7, 8, 9, 5],
    [2, 3, 4, 0, 1, 7, 8, 9, 5, 6], [3, 4, 0, 1, 2, 8, 9, 5, 6, 7],
    [4, 0, 1, 2, 3, 9, 5, 6, 7, 8], [5, 9, 8, 7, 6, 0, 4, 3, 2, 1],
    [6, 5, 9, 8, 7, 1, 0, 4, 3, 2], [7, 6, 5, 9, 8, 2, 1, 0, 4, 3],
    [8, 7, 6, 5, 9, 3, 2, 1, 0, 4], [9, 8, 7, 6, 5, 4, 3, 2, 1, 0],
];
const permutation = [
    [0, 1, 2, 3, 4, 5, 6, 7, 8, 9], [1, 5, 7, 6, 2, 8, 3, 0, 9, 4],
    [5, 8, 0, 3, 7, 9, 6, 1, 4, 2], [8, 9, 1, 6, 0, 4, 3, 5, 2, 7],
    [9, 4, 5, 3, 1, 2, 6, 8, 7, 0], [4, 2, 8, 6, 5, 7, 3, 9, 0, 1],
    [2, 7, 9, 3, 8, 0, 6, 4, 1, 5], [7, 0, 4, 6, 9, 1, 3, 2, 5, 8],
];
const inverse = [0, 4, 3, 2, 1, 5, 6, 7, 8, 9];
/** Recognize the 22-character structural shape emitted by the supplied Java generator.
 * This is intentionally not a check-digit verifier: the referenced RC_DCPS
 * acceptance document is not in the local evidence corpus. [RC_IITP.IS_V7.9
 * §8-1 Table3 p.24; supplied Java SDK TaxIdProviderImpl] */
export function hasTaxIdShape(value: unknown): value is string {
    return typeof value === 'string' && /^[A-Z0-9]{6}[0-9A-F]{15}[0-9]$/.test(value);
}
/** Generate the identifier using the supplied Java SDK TaxIdProviderImpl and
 * VerhoeffAlgorithm. Invoice Table 3 p.24 delegates this representation.
 * The caller owns durable serial allocation and supplies all three source
 * inputs; no identifier component is invented locally. [JAVA-SDK 2.0.33
 * TaxIdProviderImpl; RC_IITP.IS_V7.9 §8-1 Table 3 p.24] */
export function generateTaxId(memoryId: string, serial: number | bigint, createdAt: Date): string {
    if (typeof memoryId !== 'string' || !/^[A-Z0-9]{6}$/.test(memoryId))
        throw new ValidationError('memoryId', 'six uppercase ASCII letters/digits required');
    if ((typeof serial !== 'bigint' && (typeof serial !== 'number' || !Number.isSafeInteger(serial))) || serial < 0 || serial > 0xffffffffffn)
        throw new ValidationError('serial', 'nonnegative 40-bit serial required');
    if (!(createdAt instanceof Date) || !Number.isFinite(createdAt.getTime()) || createdAt.getTime() < 0)
        throw new ValidationError('createdAt', 'valid date at or after Unix epoch required');
    const day = Math.floor(createdAt.getTime() / 86400000);
    if (day > 0xfffff)
        throw new ValidationError('createdAt', 'date exceeds five hexadecimal epoch-day digits');
    const serialNumber = BigInt(serial);
    const memoryDecimal = [...memoryId].map(character => /\d/.test(character) ? character : String(character.charCodeAt(0))).join('');
    const control = memoryDecimal + String(day).padStart(6, '0') + serialNumber.toString().padStart(12, '0');
    let state = 0;
    for (const [index, digit] of [...control].reverse().entries())
        state = multiplication[state]![permutation[(index + 1) % 8]![Number(digit)]!]!;
    return memoryId + day.toString(16).padStart(5, '0').toUpperCase() + serialNumber.toString(16).padStart(10, '0').toUpperCase() + inverse[state];
}
