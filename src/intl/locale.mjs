// Owns the JavaScript natives for Locale over the platform Intl.Locale.
import {
    invalidValueFailure,
    localeFailure,
    platformOptions
} from "./options.mjs";

function optionalString(value) {
    return value === undefined ? null : value;
}

export function nativeCreateLocale(tag, options) {
    try {
        Intl.getCanonicalLocales(tag);
    } catch (error) {
        throw localeFailure(error);
    }
    try {
        return new Intl.Locale(tag, platformOptions(options));
    } catch (error) {
        throw invalidValueFailure(error, "Invalid locale options");
    }
}

export function nativeLocaleBaseName(locale) {
    return locale.baseName;
}

export function nativeLocaleLanguage(locale) {
    return locale.language;
}

export function nativeLocaleScript(locale) {
    return optionalString(locale.script);
}

export function nativeLocaleRegion(locale) {
    return optionalString(locale.region);
}

export function nativeLocaleCalendar(locale) {
    return optionalString(locale.calendar);
}

export function nativeLocaleCollation(locale) {
    return optionalString(locale.collation);
}

export function nativeLocaleHourCycle(locale) {
    return optionalString(locale.hourCycle);
}

export function nativeLocaleCaseFirst(locale) {
    return optionalString(locale.caseFirst);
}

export function nativeLocaleNumeric(locale) {
    const value = locale.numeric;
    return typeof value === "boolean" ? value : null;
}

export function nativeLocaleNumberingSystem(locale) {
    return optionalString(locale.numberingSystem);
}

export function nativeLocaleToString(locale) {
    return locale.toString();
}

export function nativeLocaleMaximize(locale) {
    return locale.maximize();
}

export function nativeLocaleMinimize(locale) {
    return locale.minimize();
}
