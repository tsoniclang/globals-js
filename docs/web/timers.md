## js:globals

### Timers and scheduling

```ts
export class Timer {
    private constructor();
    cancel(): void;
    refresh(): void;
    hasRef(): boolean;
    ref(): void;
    unref(): void;
    cancelled(): boolean;
}

export function setTimeout(callback: owned<() => void>, milliseconds: int64): Timer;
export function setTimeout<T>(callback: owned<(value: T) => void>, milliseconds: int64, value: owned<T>): Timer;
export function clearTimeout(timer: Timer | null): void;

export function setInterval(callback: owned<() => void>, milliseconds: int64): Timer;
export function setInterval<T>(callback: owned<(value: T) => void>, milliseconds: int64, value: owned<T>): Timer;
export function clearInterval(timer: Timer | null): void;

export function setImmediate(callback: owned<() => void>): Timer;
export function setImmediate<T>(callback: owned<(value: T) => void>, value: owned<T>): Timer;
export function clearImmediate(timer: Timer | null): void;

export function queueMicrotask(callback: owned<() => void>): void;
```

**Behavior.** Timers follow the platform event loop. `setTimeout` runs once,
`setInterval` repeats until cancelled, and `setImmediate` runs before the next
timer phase; `queueMicrotask` runs before the next macrotask and cannot be
cancelled. Negative delays are treated as 0; delays greater than 2147483647
are clamped to 2147483647; these are library rules so every platform gives the
same delay. `Timer.refresh()` restarts an active timeout or interval without
changing its callback; it has no effect after cancellation or after a one-shot
timer fires. `unref()` allows the process to exit while the timer is pending;
`ref()` restores the default. `cancel()` and the matching `clear*` are
idempotent; `cancelled()` is true after cancellation, and clearing an already
cleared timer is harmless.

**Ownership and errors.** `Timer` is a handle; `cancel()` is its explicit end.
The event loop keeps a pending timer until it fires or is cancelled. The
callback is an `owned` function and the optional value is an `owned<T>` owned
by the timer; both are released when the timer is cancelled or a one-shot
completes. A callback receives a read access to the value for that call only
and must not retain or move it. No loan may cross a timer callback. Errors in a
callback are uncaught platform errors and do not reach the scheduler. Valid
calls never fail; invalid callback handles are rejected by the compiler.

**JavaScript implementation.** `timers.mjs` calls global `setTimeout`, `setInterval`,
`setImmediate`, `clearTimeout`, `clearInterval`, `clearImmediate` and
`queueMicrotask`, and wraps the returned platform timer in a private native
token used by `Timer`. `timers.rules.json` records owned callbacks called
later, repeatedly for intervals, on the program thread, with native uncaught
error handling; no loans are kept; callbacks are not invoked concurrently with
themselves; timer order between independent timers is not promised. `Timer.refresh`, `ref` and `unref` are synchronous and non-failing
for a live handle.

**Omissions.** Promise-based `setTimeout` belongs to `node-js`
(`node:timers/promises`). More than one generic callback value is omitted until
the generic rest-parameter form is available; the no-value and single-value
forms cover ordinary programs. Node-specific extra fields on the returned
timer object are not exposed. `queueMicrotask` has no cancellation, as in the
standard global.

**Tests.** `contract/cases/timers/timeout-order.ts`, `interval-cancel.ts`,
`immediate-before-timeout.ts`, `microtask-before-immediate.ts`,
`unref-does-not-hold-process.ts`, `refresh-interval.ts`,
`negative-delay.ts`, `delay-clamp.ts`, `clear-null.ts`,
`value-callback.ts`.
