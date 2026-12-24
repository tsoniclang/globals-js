// Owns the native clock used by Date.now.
export function nativeNow() {
    return BigInt(globalThis.Date.now());
}
