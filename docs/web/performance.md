## js:globals

### Performance timeline

```ts
export class PerformanceEntry implements ImplicitlyCopyable {
    constructor(name: string, entryType: string, startTime: float64, duration: float64);
    readonly name: string;
    readonly entryType: string;
    readonly startTime: float64;
    readonly duration: float64;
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
    constructor(entries: owned<PerformanceEntry[]>);
    getEntries(): PerformanceEntry[];
    getEntriesByType(type: string): PerformanceEntry[];
    getEntriesByName(name: string): PerformanceEntry[];
    getEntriesByName(name: string, type: string): PerformanceEntry[];
}

export class PerformanceObserver {
    constructor(callback: owned<(list: PerformanceObserverEntryList) => void>);
    static supportedEntryTypes(): string[];
    observe(this: mut<PerformanceObserver>, options: PerformanceObserverInit): void;
    disconnect(this: mut<PerformanceObserver>): void;
    takeRecords(this: mut<PerformanceObserver>): PerformanceEntry[];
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
    static clearMarks(): void;
    static clearMarks(name: string): void;
    static clearMeasures(): void;
    static clearMeasures(name: string): void;
    static getEntries(): PerformanceEntry[];
    static getEntriesByType(type: string): PerformanceEntry[];
    static getEntriesByName(name: string): PerformanceEntry[];
    static getEntriesByName(name: string, type: string): PerformanceEntry[];
}
```

**Behavior.** `performance.now()` is a monotonic millisecond clock measured
from `timeOrigin`. It is not wall-clock time. `mark` records a named timestamp.
A null `startTime` uses `now()`. `measure` records a duration between named
marks, between explicit `start` and `end` times, or from `duration`. Unmatched
names, both `duration` and explicit endpoints, or negative durations fail with
`Error` prefix `ERR_INVALID_ARG_VALUE`. `clearMarks()` and
`clearMeasures()` clear all entries of that type. `PerformanceEntry` is an
owned snapshot with readonly `name`, `entryType`, `startTime` and `duration`.
`PerformanceObserver` delivers entries in recording order once per observation
on the program thread. `disconnect()` stops delivery. The observer keeps its callback
so that a later `observe` can resume delivery.
`takeRecords()` removes and returns pending entries. `observe`, `disconnect`
and `takeRecords` change the observer through `this:
mut<PerformanceObserver>`. `PerformanceObserver.supportedEntryTypes()` returns
a new owned string array of the target's supported entry type names.
`PerformanceObserverEntryList.getEntries()` returns a fresh
owned snapshot. Name and type selectors match exactly, with an absent type
matching all types.

**Ownership and errors.** `PerformanceEntry` values returned by every method
are owned copies of the platform entry and are not constructible from platform
handles. The public plain-data constructor copies its scalar fields.
`PerformanceObserver` is a handle with explicit `disconnect()`. Its callback
is an `owned` function that must not retain a loan of the entry list. It may
copy `PerformanceEntry` values before returning. All returned arrays are owned
`PerformanceEntry[]`. `observe` validates options synchronously and copies the
option fields during the call. Both `entryTypes` and `type` present, or neither
present, fails with `ERR_INVALID_ARG_VALUE`. No option array is retained.
`buffered` with `type` is forwarded as the platform supports. Invalid names or
measurements fail with `ERR_INVALID_ARG_VALUE`.

**JavaScript implementation.** `performance.mjs` calls the global `performance`
object and global `PerformanceObserver`, copies entries into owned plain-data
values and drops platform-only fields. It reads the platform
`PerformanceObserver.supportedEntryTypes` array and copies it into an owned
string array for the static method. `performance.rules.json` states that the
observer callback is owned, called later, repeatedly and on the program thread,
with native error handling. Mark and measure allocate owned entries and keep no
input loans. `now` is non-failing and monotonic per process. `disconnect` and
`takeRecords` do not fail for a live observer. Runtime-valued static data uses
the method because a static constant requires a constant initializer.

**Omissions.** `PerformanceEventTiming`, resource and navigation timings and
browser-only entry types are absent. `toJSON` is omitted because JSON is not
part of the language. Buffer and file output of performance data belongs to
Node diagnostics.

**Tests.** `contract/cases/performance/now-monotonic.ts`, `mark-measure.ts`,
`measure-by-name.ts`, `clear-marks.ts`, `observer-delivery.ts`,
`observer-disconnect.ts`, `take-records.ts`, `invalid-measure.ts`,
`time-origin.ts`, `supported-entry-types.ts`.
