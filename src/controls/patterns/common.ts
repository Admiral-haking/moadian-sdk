import { ExactDecimal } from '../../decimal/exact.js';
import { ControlValidationError } from '../../diagnostics/control-error.js';
import type { DecimalInput } from '../../model/invoice.js';
/** Shared exact numeric predicate for pattern controls. [RC_IITP.IS_V7.9 §7 p.23] */
export function decimal(value: DecimalInput, field: string, positive = false): ExactDecimal {
    const parsed = ExactDecimal.from(value);
    if (parsed.compare('0') < 0 || positive && parsed.compare('0') === 0)
        throw new ControlValidationError(field, positive ? 'AMOUNT_NOT_POSITIVE' : 'AMOUNT_NEGATIVE', positive ? 'amount must be positive' : 'amount must be nonnegative', value);
    return parsed;
}
/** Exact sum followed by output-field truncation; no intermediate rounding. [RC_IITP.IS_V7.9 §7 p.23] */
export function total(values: readonly DecimalInput[], digits = 0): string {
    return values.reduce<ExactDecimal>((sum, value) => sum.add(value), ExactDecimal.from('0')).truncate(digits).toString();
}
/** Compare a supplied field to a documented mathematical relation. [RC_IITP.IS_V7.9 Tables 40–53 p.58–73] */
export function equalAmount(actual: DecimalInput | undefined, expected: DecimalInput, field: string, table: number): void {
    if (actual !== undefined && !ExactDecimal.from(actual).equals(expected))
        throw new ControlValidationError(field, `TABLE_${table}_RELATION`, 'documented calculation relation failed', actual);
}
/** Rate multiplication with one final monetary truncation. [RC_IITP.IS_V7.9 Tables 44–45 p.62–65] */
export function percentage(base: DecimalInput, rate: DecimalInput): string {
    return decimal(base, 'base').multiply(decimal(rate, 'rate')).divide('100', 0).toString();
}
