import { ControlValidationError } from '../diagnostics/control-error.js';
/** Java SDK ShippingGoodDto fields, nested under HeaderDto.sg.
 * RC_IITP.IS_V7.9 Tables78–80 pp.87–88. */
export interface ShippingGood {
    sgid: string;
    sgt: string;
}
/** Validate the recovered transported-goods schema, without product-bank access.
 * RC_IITP.IS_V7.9 Tables78–80 pp.87–88; Java SDK HeaderDto/ShippingGoodDto.
 * Table79 authority comparison is a separate caller-context requirement. */
export function validateShippingGoods(value: unknown): asserts value is readonly ShippingGood[] {
    if (!Array.isArray(value) || !value.length)
        throw new ControlValidationError('header.sg', 'TABLE_78_REQUIRED', 'nonempty transported-goods array required');
    for (let index = 0; index < value.length; index++) {
        const item: unknown = value[index];
        const path = `header.sg[${index}]`;
        if (!item || typeof item !== 'object' || Array.isArray(item) || Object.getPrototypeOf(item) !== Object.prototype)
            throw new ControlValidationError(path, 'TABLE_78_SHAPE', 'transported-goods object required');
        const record = item as Record<string, unknown>;
        for (const key of Object.keys(record))
            if (key !== 'sgid' && key !== 'sgt')
                throw new ControlValidationError(`${path}.${key}`, 'TABLE_78_FIELD', 'field absent from ShippingGoodDto');
        if (typeof record.sgid !== 'string' || !/^\d{13}$/.test(record.sgid))
            throw new ControlValidationError(`${path}.sgid`, 'TABLE_79_FORMAT', 'thirteen ASCII digits required');
        if (typeof record.sgt !== 'string' || [...record.sgt].length > 400)
            throw new ControlValidationError(`${path}.sgt`, 'TABLE_80_LENGTH', 'goods description must contain at most 400 characters');
    }
}
