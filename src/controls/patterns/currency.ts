import type { DecimalInput, InvoiceLine } from '../../model/invoice.js';
import { ControlValidationError } from '../../diagnostics/control-error.js';
import { decimal, percentage, equalAmount } from './common.js';
/** Documented currency operands; sovat is supplied, not derived through an undocumented netting formula. [RC_IITP.IS_V7.9 Tables 40–44 p.58–62; Tables 65–66 p.80–81] */
export interface CurrencyCalculationInput {
    /** Foreign-currency quantity. [Table 40 p.58] */ cfee: DecimalInput;
    /** Selling exchange rate. [Table 65 p.80] */ exr: DecimalInput;
    /** Purchase exchange rate. [Table 65 p.80] */ cpr: DecimalInput;
    /** Caller-provided audited taxable base. [Table 66 p.81] */ sovat: DecimalInput;
    /** Recorded discount. [Table 41 p.59] */ dis: DecimalInput;
    /** Applicable VAT rate. [Table 44 p.62] */ vra: DecimalInput;
}
/** Currency branch results. [RC_IITP.IS_V7.9 Tables 40–44,66 p.58–62,81] */
export interface CurrencyCalculation {
    /** Exact lower taxable-base bound. [Table 66 p.81] */ minimumBase: string;
    /** Exact upper taxable-base bound. [Table 66 p.81] */ maximumBase: string;
    /** Truncated line amount. [Table 40 p.58] */ prdis: string;
    /** Truncated after-discount amount. [Table 42 p.60] */ adis: string;
    /** VAT on supplied sovat. [Table 44 p.62] */ vam: string;
}
/** Currency calculations and explicit range constraints. [RC_IITP.IS_V7.9 Tables 40–44 p.58–62; Tables 65–66 p.80–81] */
export function calculateCurrency(input: CurrencyCalculationInput): CurrencyCalculation {
    const amount = decimal(input.cfee, 'cfee', true), sell = decimal(input.exr, 'exr', true), buy = decimal(input.cpr, 'cpr', true);
    if (buy.compare(sell) >= 0)
        throw new ControlValidationError('cpr', 'CURRENCY_PURCHASE_RATE', 'purchase rate must be below selling rate', input.cpr);
    const minimum = amount.multiply(sell.subtract(buy)), maximum = amount.multiply(sell);
    const base = decimal(input.sovat, 'sovat');
    if (base.compare(minimum) < 0 || base.compare(maximum) > 0)
        throw new ControlValidationError('sovat', 'CURRENCY_BASE_RANGE', 'taxable base outside printed bounds', input.sovat);
    const discount = decimal(input.dis, 'dis');
    if (discount.compare(maximum) > 0)
        throw new ControlValidationError('dis', 'CURRENCY_DISCOUNT_BOUND', 'discount exceeds exchanged amount', input.dis);
    const prdis = maximum.truncate(0).toString();
    return { minimumBase: minimum.toString(), maximumBase: maximum.toString(), prdis, adis: decimal(prdis, 'prdis').subtract(discount).truncate(0).toString(), vam: percentage(base.toString(), input.vra) };
}
/** Check supplied currency line relationships without inventing margin/fee allocation. [RC_IITP.IS_V7.9 Tables 40–44,65–66 p.58–62,80–81] */
export function validateCurrencyLine(line: InvoiceLine): void {
    const required = ['cfee', 'exr', 'cpr', 'sovat', 'dis', 'vra'] as const;
    if (required.every(key => line[key] !== undefined)) {
        const calculated = calculateCurrency(Object.fromEntries(required.map(key => [key, line[key]])) as unknown as CurrencyCalculationInput);
        equalAmount(line.prdis, calculated.prdis, 'prdis', 40);
        equalAmount(line.adis, calculated.adis, 'adis', 42);
        equalAmount(line.vam, calculated.vam, 'vam', 44);
    }
}
