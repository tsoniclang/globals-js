// The clock provider for Date.now.
export function nativeNow() { return BigInt(globalThis.Date.now()); }
