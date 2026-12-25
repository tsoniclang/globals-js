// Owns the JavaScript natives for NumberFormat over the platform Intl.NumberFormat.
import {
    checkedLocaleTags,
    invalidValueFailure,
    partsToRecords,
    platformOptions
} from "./options.mjs";

export function nativeCreateNumberFormat(locales, options) {
    const tags = checkedLocaleTags(locales);
    try {
        const formatter = new Intl.NumberFormat(tags, platformOptions(options));
        if (options.roundingMode !== null
            && formatter.resolvedOptions().roundingMode === undefined) {
            throw new Error("roundingMode is not supported by this platform");
        }
        return formatter;
    } catch (error) {
        throw invalidValueFailure(error, "Invalid number format options");
    }
}

export function nativeNumberFormatFormat(formatter, value) {
    return formatter.format(value);
}

export function nativeNumberFormatFormatToParts(formatter, value) {
    try {
        return partsToRecords(formatter.formatToParts(value));
    } catch (error) {
        throw invalidValueFailure(error, "Invalid number format value");
    }
}

export function nativeNumberFormatFormatRange(formatter, start, end) {
    try {
        return formatter.formatRange(start, end);
    } catch (error) {
        throw invalidValueFailure(error, "Invalid number format range");
    }
}

export function nativeNumberFormatFormatRangeToParts(formatter, start, end) {
    try {
        return partsToRecords(formatter.formatRangeToParts(start, end));
    } catch (error) {
        throw invalidValueFailure(error, "Invalid number format range");
    }
}

export function nativeNumberFormatResolvedOptions(formatter) {
    const resolved = formatter.resolvedOptions();
    return {
        locale: resolved.locale,
        numberingSystem: resolved.numberingSystem,
        style: resolved.style,
        currency: resolved.currency ?? null,
        unit: resolved.unit ?? null,
        notation: resolved.notation,
        minimumIntegerDigits: resolved.minimumIntegerDigits,
        minimumFractionDigits: resolved.minimumFractionDigits ?? null,
        maximumFractionDigits: resolved.maximumFractionDigits ?? null,
        minimumSignificantDigits: resolved.minimumSignificantDigits ?? null,
        maximumSignificantDigits: resolved.maximumSignificantDigits ?? null
    };
}
