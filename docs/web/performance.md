## js:globals

### Performance timeline

```ts
export class PerformanceEntry {
    private constructor();
    name(): string;
    entryType(): string;
    startTime(): float64;
    duration(): float64;
}

export class PerformanceMarkOptions {
    constructor();
    startTime: float64 | null;
    detail: string | null;
}

export class PerformanceMeasureOptions {
    constructor();
    start: float64 | null;
    end: float64 | null;
    duration: float64 | null;
    detail: string | null;
}

export class PerformanceObserverInit {
    constructor();
    entryTypes: string[] | null;
    type: string | null;
    buffered: boolean | null;
}

export class PerformanceObserverEntryList {
    private constructor();
    entries(): PerformanceEntry[];
    getEntries(): PerformanceEntry[];
    getEntriesByType(type: string): PerformanceEntry[];
    getEntriesByName(name: string): PerformanceEntry[];
    getEntriesByName(name: string, type: string): PerformanceEntry[];
}

export class PerformanceObserver {
    constructor(callback: owned<(list: PerformanceObserverEntryList) => void>);
    observe(options: PerformanceObserverInit): void;
    disconnect(): void;
    takeRecords(): PerformanceEntry[];
}

export class performance {
    private constructor();
    static now(): float64;
    static timeOrigin(): float64;
    static mark(name: string): PerformanceEntry;
    static mark(name: string, options: PerformanceMarkOptions): PerformanceEntry;
    static measure(name: string): PerformanceEntry;
    static measure(name: string, start: string, end: string): PerformanceEntry;
    static measure(name: string, options: PerformanceMeasureOptions): PerformanceEntry;
    static clearMarks(name: string | null): void;
    static clearMeasures(name: string | null): void;
    static getEntries(): PerformanceEntry[];
    static getEntriesByType(type: string): PerformanceEntry[];
    static getEntriesByName(name: string): PerformanceEntry[];
    static getEntriesByName(name: string, type: string): PerformanceEntry[];
}
```

**Behavior.** `performance.now()` is a monotonic millisecond clock measured
from `timeOrigin`; it is not wall-clock time. `mark` records a named timestamp;
a null `startTime` uses `now()`. `measure` records a duration between named
marks, between explicit `start`/`end` times, or from `duration`; unmatched
names, both `duration` and explicit endpoints, or negative durations fail with
`Error` prefix `ERR_INVALID_ARG_VALUE`. `clearMarks(null)` and
`clearMeasures(null)` clear all entries of that type. `PerformanceObserver`
delivers entries in recording order once per observation on the program
thread. `disconnect()` stops delivery and releases the callback;
`takeRecords()` removes and returns pending entries. In
`PerformanceObserverEntryList`, `entries()` and `getEntries()` return the same
owned snapshot; name/type selectors match exactly, with an absent type matching
all types.

**Ownership and errors.** `PerformanceEntry` values returned by every method
are owned copies of the platform entry and are not constructible by programs,
matching the standard global. `PerformanceObserver` is a handle with
explicit `disconnect()`. Its callback is an `owned` function that must not
retain a loan of the entry list; it may copy `PerformanceEntry` values before
returning. All returned arrays are owned `PerformanceEntry[]`. `observe`
validates options synchronously and copies the option fields during the call;
both `entryTypes` and `type` present, or neither present, fails with
`ERR_INVALID_ARG_VALUE`; no option array is retained; `buffered` with `type`
is forwarded as the platform supports. Invalid names or measurements fail with
`ERR_INVALID_ARG_VALUE`.

**JavaScript implementation.** `performance.mjs` calls the global `performance` object and
global `PerformanceObserver`, copies entries into owned values and drops
platform-only fields. `performance.rules.json` states that the observer
callback is owned, called later, repeatedly and on the program thread, with
native error handling; mark and measure allocate owned entries and keep no
input loans; `now` is non-failing and monotonic per process; `disconnect` and
`takeRecords` do not fail for a live observer.

**Omissions.** `PerformanceEventTiming`, resource/navigation timings and
browser-only entry types are absent. `toJSON` is omitted because JSON is not
part of the language. `PerformanceObserver.supportedEntryTypes` is a static
array value requiring static class fields and exposing target-varying names;
it is omitted and invalid entry types remain observable through `observe`.
Buffer/file output of performance data belongs to Node diagnostics.

**Tests.** `contract/cases/performance/now-monotonic.ts`, `mark-measure.ts`,
`measure-by-name.ts`, `clear-marks.ts`, `observer-delivery.ts`,
`observer-disconnect.ts`, `take-records.ts`, `invalid-measure.ts`,
`time-origin.ts`.
