import type { DecimalInput, InvoiceLine } from '../../model/invoice.js';
import { ControlValidationError } from '../../diagnostics/control-error.js';
import { decimal, percentage, equalAmount } from './common.js';
/** Explicit oil VAT operands; applicability is verified separately against product-bank context. [RC_IITP.IS_V7.9 Table 44 p.62–63; Table 85 p.92] */
export interface OilCalculationInput {
    /** Quantity. [Table 44 p.63] */ am: DecimalInput;
    /** After-discount amount when ordinary rate applies. [Table 44 p.63] */ adis: DecimalInput;
    /** Ordinary VAT rate when no fixed per-unit base exists. [Table 44 p.63] */ vra?: DecimalInput;
    /** Authoritative fixed per-unit VAT amount, if applicable. [Table 85 p.92] */ vba?: DecimalInput;
}
/** Oil VAT uses quantity × authoritative fixed unit amount, otherwise ordinary VAT. [RC_IITP.IS_V7.9 §8-42 Table 44 p.62–63] */
export function calculateOilVat(input: OilCalculationInput): string {
    const quantity = decimal(input.am, 'am', true);
    if (input.vba !== undefined) {
        if (input.vra !== undefined)
            throw new ControlValidationError('vra', 'OIL_RATE_OUT_OF_PATTERN', 'vra is outside the fixed-unit-base branch', input.vra);
        return quantity.multiply(decimal(input.vba, 'vba')).truncate(0).toString();
    }
    if (input.vra === undefined)
        throw new ControlValidationError('vra', 'OIL_RATE_REQUIRED', 'ordinary oil branch requires its VAT rate');
    return percentage(decimal(input.adis, 'adis').toString(), input.vra);
}
/** Oil branch mathematical validation; product eligibility must be supplied to Table85 validation. [RC_IITP.IS_V7.9 Table 44 p.63; Table 85 p.92] */
export function validateOilLine(line: InvoiceLine): void {
    if (line.am !== undefined && line.adis !== undefined) {
        const input: OilCalculationInput = { am: line.am, adis: line.adis };
        if (line.vba !== undefined)
            input.vba = line.vba;
        if (line.vra !== undefined)
            input.vra = line.vra;
        equalAmount(line.vam, calculateOilVat(input), 'vam', 44);
    }
}
