## js:globals

### Timers and scheduling

```ts
export class Timer implements ImplicitlyCopyable {
    constructor(handle: NativeTimer);
    cancel(): void;
    refresh(): void;
    hasRef(): boolean;
    ref(): void;
    unref(): void;
    cancelled(): boolean;
}

export function setTimeout(callback: owned<() => void>, milliseconds: uint32): Timer;
export function clearTimeout(timer: Timer | null): void;

export function setInterval(callback: owned<() => void>, milliseconds: uint32): Timer;
export function clearInterval(timer: Timer | null): void;

export function setImmediate(callback: owned<() => void>): Timer;
export function clearImmediate(timer: Timer | null): void;

export function queueMicrotask(callback: owned<() => void>): void;
```

```ts
// src/timers/handles.ts (internal handle, not exported from globals.ts)
export declare class NativeTimer implements ImplicitlyCopyable {
    private constructor();
}
```

**Behavior.** Timers follow the platform event loop. `setTimeout` runs once,
`setInterval` repeats until cancelled, and `setImmediate` runs in the check
phase, with no guaranteed order relative to an independent timeout. `queueMicrotask` runs before the next macrotask and cannot be
cancelled. Delays are `uint32` milliseconds. Zero uses the native minimum
delay. Node schedules a delay above 2147483647 at one millisecond and emits
`TimeoutOverflowWarning`. Pass the delay to Node unchanged. `Timer.refresh()` restarts an active timeout or interval
without changing its callback. It has no effect after cancellation or after a
one-shot timer fires because the owned callback is released on completion. `unref()` allows the process to exit while the timer is
pending, and `ref()` restores the default. `cancel()` and the matching `clear*`
are idempotent. `cancelled()` is true after cancellation. Clearing an already
cleared timer or a null handle is harmless. A cleared handle reports `hasRef() === false`. Every timer callback has signature `() => void`.
There are no value callback variants. Supply data through the callback's
captures.

**Ownership and errors.** `Timer` is a handle, and `cancel()` is its explicit
end. Programs obtain a `Timer` only from the timer functions through the typed
internal handle in `src/timers/handles.ts`. The event loop keeps a pending
timer until it fires or is cancelled. The callback is owned until completion
or cancellation. No loan may cross a timer callback. Errors in a callback are
uncaught platform errors and do not reach the scheduler. Valid calls never
fail. Invalid callback handles are rejected by the compiler. Timer operations
do not take a `mut` receiver because each timer is an external resource.

**JavaScript implementation.** `timers.mjs` calls global `setTimeout`,
`setInterval`, `setImmediate`, `clearTimeout`, `clearInterval`,
`clearImmediate` and `queueMicrotask`. It wraps the returned platform timer in
a typed native handle used by `Timer`. `timers.rules.json` records owned
callbacks called later, repeatedly for intervals, on the program thread, with
native uncaught error handling. No loans are kept. Callbacks are not invoked
concurrently with themselves. Timer order between independent timers is not
promised. `Timer.refresh`, `ref` and `unref` are synchronous and non-failing
for a live handle.

**Omissions.** Promise-based `setTimeout` belongs to `node-js`
(`node:timers/promises`). Callback value arguments are omitted because the
callback takes no parameters and captures supply arguments. Node-specific
extra fields on the returned timer object are not exposed. `queueMicrotask` has
no cancellation, as in the standard global.

**Installed clients.** `contract/cases/timers` contains `lifetime.ts`.

**Required checks.** timeout order, interval cancel, immediate cancel, microtask
before immediate, unref does not hold process, refresh interval, zero delay,
overflow schedules a short delay, clear null.

### Files of timers

- `contract/cases/timers/lifetime.out`, `contract/cases/timers/lifetime.ts`
- `src/timers.mjs`, `src/timers.rules.json`, `src/timers.ts`
- `src/timers/handles.mjs`, `src/timers/handles.rules.json`, `src/timers/handles.ts`
