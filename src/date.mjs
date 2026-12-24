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

export function nativeLocaleString(milliseconds, hasLocale, locales) {
    const date = platformDate(milliseconds);
    return hasLocale ? date.toLocaleString(locales) : date.toLocaleString();
}

export function nativeLocaleDateString(milliseconds, hasLocale, locales) {
    const date = platformDate(milliseconds);
    return hasLocale ? date.toLocaleDateString(locales) : date.toLocaleDateString();
}

export function nativeLocaleTimeString(milliseconds, hasLocale, locales) {
    const date = platformDate(milliseconds);
    return hasLocale ? date.toLocaleTimeString(locales) : date.toLocaleTimeString();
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
