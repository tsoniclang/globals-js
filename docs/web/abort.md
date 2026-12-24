## js:globals

### Cancellation

```ts
export class AbortController {
    constructor();
    signal(): AbortSignal;
    abort(): void;
    abort(reason: string): void;
}

export class AbortSignal {
    private constructor();
    static abort(): AbortSignal;
    static abort(reason: string): AbortSignal;
    static timeout(milliseconds: int64): AbortSignal;
    aborted(): boolean;
    reason(): string | null;
    throwIfAborted(): void;
    onAbort(listener: owned<() => void>): EventSubscription;
}
```

`EventSubscription` is the shared type declared in `events.md`.

**Behavior.** `abort()` changes the signal to aborted once, records the reason
text (empty when omitted), and calls every current listener once. Later
listeners added to an aborted signal are not called; `reason()` is `null`
before abort. `AbortSignal.abort()` returns an already aborted signal.
`AbortSignal.timeout` aborts after the delay with reason `TimeoutError`; the
platform owns its timer until it fires, and the timer follows the same delay
rules as `timers.md`. `throwIfAborted()` throws `Error` with message
`AbortError` or `AbortError: <reason>` when aborted, and does nothing
otherwise. `EventSubscription.close()` is idempotent and removes the listener.

**Ownership and errors.** `AbortController` and `AbortSignal` are handles with
no explicit close; copies name the same controller/signal. `abort` is the
operation that changes state and never fails. Listeners are owned callbacks
called on the program thread; they must not capture or move a loan across the
callback boundary. A listener error is an uncaught platform error, not an error
of `abort()`. `AbortSignal.timeout` returns a signal whose timer is not
cancelled by closing a subscription; the timer ends when it fires.

**JavaScript implementation.** `abort.mjs` calls global `AbortController` and
`AbortSignal` and returns a private native listener token wrapped by the shared
`EventSubscription`. Its rules state listener callbacks are owned, called
later once, on the program thread, with native error handling; signal queries
do not fail; `throwIfAborted` may fail with the documented message.
`AbortSignal.timeout` uses the platform abort-timeout operation, not a second
timer owner.

**Omissions.** `AbortSignal.any` is omitted: it would retain a list of signal
handles and their listeners with lifetimes owned by a third handle; callers
observe multiple signals with one `EventSubscription` per signal.
`onabort` as a writable property is replaced by `onAbort`. A custom abort
reason type is not exposed; reasons are strings because Tsonic signals carry no
unconstrained value.

**Tests.** `contract/cases/abort/abort-before.ts`,
`listener-close.ts`, `timeout.ts`, `throw-if-aborted.ts`,
`reason-recorded.ts`.
