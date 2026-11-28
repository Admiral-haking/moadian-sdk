import { ValidationError } from '../diagnostics/errors.js';
import type { DecimalInput } from '../model/invoice.js';
/** Exact scaled-integer decimal for documented truncation. [Contract C-8] */
export class ExactDecimal {
    private constructor(private readonly coefficient: bigint, private readonly scale: number) { }
    /** Parse plain decimal text or a safe finite number. [Contract C-8] */
    static from(value: DecimalInput): ExactDecimal {
        if (typeof value === 'number' && (!Number.isFinite(value) || Math.abs(value) > Number.MAX_SAFE_INTEGER))
            throw new ValidationError('decimal', 'use exact decimal text for unsafe numeric values');
        const text = String(value);
        if (!/^-?(?:0|[1-9]\d*)(?:\.\d+)?$/.test(text) || text.length > 256)
            throw new ValidationError('decimal', 'plain decimal representation required');
        const [integer = '', fraction = ''] = text.split('.');
        return new ExactDecimal(BigInt(integer + fraction), fraction.length);
    }
    /** Exact addition without intermediate monetary truncation. [Contract C-8] */
    add(other: DecimalInput | ExactDecimal): ExactDecimal {
        const b = other instanceof ExactDecimal ? other : ExactDecimal.from(other);
        const s = Math.max(this.scale, b.scale);
        return new ExactDecimal(this.coefficient * 10n ** BigInt(s - this.scale) + b.coefficient * 10n ** BigInt(s - b.scale), s);
    }
    /** Exact subtraction. [Contract C-8] */
    subtract(other: DecimalInput | ExactDecimal): ExactDecimal {
        const b = other instanceof ExactDecimal ? other : ExactDecimal.from(other);
        return this.add(new ExactDecimal(-b.coefficient, b.scale));
    }
    /** Exact multiplication before requested field truncation. [Contract C-8] */
    multiply(other: DecimalInput | ExactDecimal): ExactDecimal {
        const b = other instanceof ExactDecimal ? other : ExactDecimal.from(other);
        return new ExactDecimal(this.coefficient * b.coefficient, this.scale + b.scale);
    }
    /** Divide and truncate toward zero at the output field precision. [Contract C-8] */
    divide(other: DecimalInput | ExactDecimal, digits: number): ExactDecimal {
        const b = other instanceof ExactDecimal ? other : ExactDecimal.from(other);
        if (b.coefficient === 0n)
            throw new ValidationError('denominator', 'nonzero divisor required');
        if (!Number.isInteger(digits) || digits < 0 || digits > 32)
            throw new ValidationError('digits', 'precision must be an integer from 0 to 32');
        return new ExactDecimal(this.coefficient * 10n ** BigInt(b.scale + digits) / (b.coefficient * 10n ** BigInt(this.scale)), digits);
    }
    /** Truncate toward zero, as required for recorded decimal fields. [RC_IITP.IS_V7.9 §7 p.23] */
    truncate(digits: number): ExactDecimal {
        if (!Number.isInteger(digits) || digits < 0 || digits > 32)
            throw new ValidationError('digits', 'precision must be an integer from 0 to 32');
        return digits >= this.scale ? this : new ExactDecimal(this.coefficient / 10n ** BigInt(this.scale - digits), digits);
    }
    /** Exact equality, ignoring insignificant decimal zeros. [Contract C-8] */
    equals(other: DecimalInput | ExactDecimal): boolean { return this.subtract(other).coefficient === 0n; }
    /** Exact comparison. [Contract C-8] */
    compare(other: DecimalInput | ExactDecimal): number { const n = this.subtract(other).coefficient; return n < 0n ? -1 : n > 0n ? 1 : 0; }
    /** Canonical local decimal text; no binary float conversion. [Contract C-8] */
    toString(): string {
        const negative = this.coefficient < 0n;
        const digits = (negative ? -this.coefficient : this.coefficient).toString().padStart(this.scale + 1, '0');
        const text = this.scale === 0 ? digits : `${digits.slice(0, -this.scale)}.${digits.slice(-this.scale)}`;
        return (negative ? '-' : '') + text;
    }
}
/** Ordinary line before-discount amount. [RC_IITP.IS_V7.9 §8-38 Table 40 p.58] */
export function beforeDiscount(quantity: DecimalInput, unitPrice: DecimalInput): string { return ExactDecimal.from(quantity).multiply(unitPrice).truncate(0).toString(); }
/** Ordinary after-discount amount. [RC_IITP.IS_V7.9 §8-40 Table 42 p.60] */
export function afterDiscount(before: DecimalInput, discount: DecimalInput): string {
    const value = ExactDecimal.from(before).subtract(discount);
    if (value.compare('0') < 0)
        throw new ValidationError('dis', 'discount exceeds amount');
    return value.truncate(0).toString();
}
/** Ordinary VAT amount; special-pattern tax bases remain distinct. [RC_IITP.IS_V7.9 §8-42 Table 44 p.62] */
export function vatAmount(base: DecimalInput, rate: DecimalInput): string {
    if (ExactDecimal.from(base).compare('0') < 0 || ExactDecimal.from(rate).compare('0') < 0)
        throw new ValidationError('VAT', 'base and rate must be nonnegative');
    return ExactDecimal.from(base).multiply(rate).divide('100', 0).toString();
}
/** Multiply before division for the documented share relation. [RC_IITP.IS_V7.9 §8-48 Table 50 p.70; §8-49 Table 51 p.71] */
export function paymentShare(amount: DecimalInput, cash: DecimalInput, afterTotal: DecimalInput): string { return ExactDecimal.from(amount).multiply(cash).divide(afterTotal, 0).toString(); }
