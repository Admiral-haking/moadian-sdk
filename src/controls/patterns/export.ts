import type { DecimalInput, InvoiceLine } from '../../model/invoice.js';
import { ControlValidationError } from '../../diagnostics/control-error.js';
import { decimal, total, percentage, equalAmount } from './common.js';
/** Export operands; customs authenticity is an external-context check, not calculated here. [RC_IITP.IS_V7.9 Tables 20,34,43–45 p.41–42,53,61–65] */
export interface ExportCalculationInput {
    /** Quantity, positive. [Table 34 p.53] */ am: DecimalInput;
    /** Authoritative rial value. [Tables 34,38 p.53,56] */ ssrv: DecimalInput;
    /** Applicable other-tax rate. [Table 45 p.64–65] */ odr?: DecimalInput;
    /** Applicable other-fund rate. [Table 45 p.65] */ olr?: DecimalInput;
}
/** Export line calculations; tbill is the one-line contribution to the export aggregate relation. [RC_IITP.IS_V7.9 Tables 20,34,43–45 p.41–42,53,61–65] */
export interface ExportCalculation {
    /** Rial value / quantity, truncated to fee precision. [Table 34 p.53] */ fee: string;
    /** Zero export VAT rate. [Table 43 p.61] */ vra: '0';
    /** Zero VAT under zero export rate. [Table 44 p.62] */ vam: '0';
    /** Other tax using export rial value as base. [Table 45 p.65] */ odam: string;
    /** Other funds using export rial value as base. [Table 45 p.65] */ olam: string;
    /** Rial value plus VAT and other charges for this single line. [Table 20 p.41–42] */ tbill: string;
}
/** Export-specific formula branches. Legal rates/customs matching remain caller-supplied facts. [RC_IITP.IS_V7.9 Tables 20,34,43–45 p.41–42,53,61–65] */
export function calculateExport(input: ExportCalculationInput): ExportCalculation {
    const quantity = decimal(input.am, 'am', true), rial = decimal(input.ssrv, 'ssrv', true);
    const odam = percentage(rial.toString(), input.odr ?? '0'), olam = percentage(rial.toString(), input.olr ?? '0');
    return { fee: rial.divide(quantity, 8).toString(), vra: '0', vam: '0', odam, olam, tbill: total([rial.toString(), odam, olam]) };
}
/** Local export zero-rate and ratio relations; remote customs matching is not silently asserted. [RC_IITP.IS_V7.9 Tables 34,43–45 p.53,61–65] */
export function validateExportLine(line: InvoiceLine): void {
    if (line.vra !== undefined && decimal(line.vra, 'vra').compare('0') !== 0)
        throw new ControlValidationError('vra', 'EXPORT_ZERO_RATE', 'export VAT rate must be zero', line.vra, '0304401');
    if (line.vam !== undefined)
        equalAmount(line.vam, '0', 'vam', 44);
    if (line.am !== undefined && line.ssrv !== undefined) {
        const input: ExportCalculationInput = { am: line.am, ssrv: line.ssrv };
        if (line.odr !== undefined)
            input.odr = line.odr;
        if (line.olr !== undefined)
            input.olr = line.olr;
        const result = calculateExport(input);
        equalAmount(line.fee, result.fee, 'fee', 34);
        if (line.odr !== undefined)
            equalAmount(line.odam, result.odam, 'odam', 45);
        if (line.olr !== undefined)
            equalAmount(line.olam, result.olam, 'olam', 45);
    }
}
