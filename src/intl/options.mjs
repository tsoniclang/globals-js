// Shared JavaScript helpers for the Intl native bridges.

export function sliceValues(slice) {
    const start = slice.start;
    const count = slice.count;
    return slice.data.slice(start, start + count);
}

// Only closed scalar option records cross this boundary.
export function platformOptions(record) {
    if (record === null) return undefined;
    const options = Object.create(null);
    for (const [key, value] of Object.entries(record)) {
        if (value !== null) options[key] = value;
    }
    return options;
}

export function partsToRecords(parts) {
    const result = [];
    for (const part of parts) {
        result.push({
            type: part.type,
            value: part.value,
            unit: typeof part.unit === "string" ? part.unit : null,
            source: typeof part.source === "string" ? part.source : null
        });
    }
    return result;
}

export function localeFailure(error) {
    const message = error !== null && error !== undefined
        && typeof error.message === "string" && error.message.length > 0
        ? error.message : "Invalid locale";
    return new Error(message);
}

export function invalidValueFailure(error, fallback) {
    const message = error !== null && error !== undefined
        && typeof error.message === "string" && error.message.length > 0
        ? error.message : fallback;
    return new Error("ERR_INVALID_ARG_VALUE: " + message);
}

export function checkedLocaleTags(locales) {
    const tags = sliceValues(locales);
    try {
        Intl.getCanonicalLocales(tags);
    } catch (error) {
        throw localeFailure(error);
    }
    return tags;
}
