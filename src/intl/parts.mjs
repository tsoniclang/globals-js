// Owns the shared Intl canonicalization and supported-values natives.
import { localeFailure, sliceValues } from "./options.mjs";

export function nativeGetCanonicalLocales(locales) {
    try {
        return Intl.getCanonicalLocales(sliceValues(locales));
    } catch (error) {
        throw localeFailure(error);
    }
}

export function nativeSupportedValuesOf(key) {
    return Array.from(Intl.supportedValuesOf(key)).sort();
}
