import { platformOptions, invalidValueFailure } from "./intl/shared.mjs";
// Owns the native clock, local-time conversion and platform Date text helpers.

function platformDate(milliseconds) {
    return new Date(Number(milliseconds));
}

export function nativeNow() {
    return BigInt(globalThis.Date.now());
}

export function nativeLocalOffset(milliseconds) {
    return platformDate(milliseconds).getTimezoneOffset();
}

export function nativeToUTCString(milliseconds) {
    return platformDate(milliseconds).toUTCString();
}

export function nativeToString(milliseconds) {
    return platformDate(milliseconds).toString();
}

export function nativeToDateString(milliseconds) {
    return platformDate(milliseconds).toDateString();
}

export function nativeToTimeString(milliseconds) {
    return platformDate(milliseconds).toTimeString();
}

function formatLocal(milliseconds, locale, options, method) {
    const date = platformDate(milliseconds);
    if (locale !== null) Intl.getCanonicalLocales(locale);
    try {
        return method.call(date, locale ?? undefined, platformOptions(options));
    } catch (error) {
        throw invalidValueFailure(error, "Invalid date time options");
    }
}

export function nativeLocaleString(milliseconds, locale, options) {
    return formatLocal(milliseconds, locale, options, Date.prototype.toLocaleString);
}

export function nativeLocaleDateString(milliseconds, locale, options) {
    return formatLocal(milliseconds, locale, options, Date.prototype.toLocaleDateString);
}

export function nativeLocaleTimeString(milliseconds, locale, options) {
    return formatLocal(milliseconds, locale, options, Date.prototype.toLocaleTimeString);
}

export function nativeLocalToMilliseconds({ data, start, count }) {
    if (count !== 7) throw new Error("ERR_INVALID_ARG_VALUE: Expected seven local date parts");
    const [year, month, day, hour, minute, second, millisecond] = data.slice(start, start + count);
    // Native construction maps 0 through 99 to 1900 through 1999. Use the
    // same leap-year cycle and preserve rollover when restoring the year.
    const shift = year >= 0 && year <= 99 ? 400 : 0;
    const date = new Date(year + shift, month, day, hour, minute, second, millisecond);
    if (shift) date.setFullYear(date.getFullYear() - shift);
    const value = date.getTime();
    return Number.isNaN(value) ? null : BigInt(value);
}
