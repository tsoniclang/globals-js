// Owns the JavaScript natives for the performance timeline and observers.

function invalidValue(error, fallback) {
    let message = fallback;
    if (error !== null && error !== undefined
        && typeof error.message === "string" && error.message.length > 0) {
        message = error.message;
    }
    return new Error("ERR_INVALID_ARG_VALUE: " + message);
}

function recordOf(entry) {
    return {
        name: entry.name,
        entryType: entry.entryType,
        startTime: entry.startTime,
        duration: entry.duration
    };
}

function recordsOf(entries) {
    const result = [];
    for (const entry of entries) {
        result.push(recordOf(entry));
    }
    return result;
}

export function nativePerformanceNow() {
    return performance.now();
}

export function nativePerformanceTimeOrigin() {
    return performance.timeOrigin;
}

export function nativePerformanceMark(name, hasStartTime, startTime, hasDetail, detail) {
    const options = {};
    if (hasStartTime) options.startTime = startTime;
    if (hasDetail) options.detail = detail;
    try {
        return recordOf(performance.mark(name, options));
    } catch (error) {
        throw invalidValue(error, "Invalid performance mark");
    }
}

export function nativePerformanceMeasure(name) {
    try {
        return recordOf(performance.measure(name));
    } catch (error) {
        throw invalidValue(error, "Invalid performance measure");
    }
}

export function nativePerformanceMeasureByMarks(name, start, end) {
    try {
        return recordOf(performance.measure(name, start, end));
    } catch (error) {
        throw invalidValue(error, "Invalid performance measure");
    }
}

export function nativePerformanceMeasureWithOptions(
    name,
    hasStart,
    start,
    hasEnd,
    end,
    hasDuration,
    duration,
    hasDetail,
    detail
) {
    const options = {};
    if (hasStart) options.start = start;
    if (hasEnd) options.end = end;
    if (hasDuration) options.duration = duration;
    if (hasDetail) options.detail = detail;
    try {
        return recordOf(performance.measure(name, options));
    } catch (error) {
        throw invalidValue(error, "Invalid performance measure");
    }
}

export function nativePerformanceClearMarks(name) {
    if (name === null) {
        performance.clearMarks();
    } else {
        performance.clearMarks(name);
    }
}

export function nativePerformanceClearMeasures(name) {
    if (name === null) {
        performance.clearMeasures();
    } else {
        performance.clearMeasures(name);
    }
}

export function nativePerformanceGetEntries() {
    return recordsOf(performance.getEntries());
}

export function nativePerformanceGetEntriesByType(type) {
    return recordsOf(performance.getEntriesByType(type));
}

export function nativePerformanceGetEntriesByName(name, type) {
    if (type === null) {
        return recordsOf(performance.getEntriesByName(name));
    }
    return recordsOf(performance.getEntriesByName(name, type));
}

export function nativePerformanceObserverCreate(callback) {
    return new PerformanceObserver(list => callback(recordsOf(list.getEntries())));
}

export function nativePerformanceObserverObserveEntryTypes(observer, entryTypes) {
    try {
        observer.observe({ entryTypes: Array.from(entryTypes) });
    } catch (error) {
        throw invalidValue(error, "Invalid performance observer options");
    }
}

export function nativePerformanceObserverObserveType(observer, type, buffered) {
    try {
        observer.observe({ type, buffered });
    } catch (error) {
        throw invalidValue(error, "Invalid performance observer options");
    }
}

export function nativePerformanceObserverDisconnect(observer) {
    observer.disconnect();
}

export function nativePerformanceObserverTakeRecords(observer) {
    return recordsOf(observer.takeRecords());
}

export function nativePerformanceObserverSupportedEntryTypes() {
    return Array.from(PerformanceObserver.supportedEntryTypes);
}
