## js:globals

### Events and subscriptions

```ts
export class EventInit {
    constructor();
    bubbles: boolean | null;
    cancelable: boolean | null;
    composed: boolean | null;
}

export class Event {
    constructor(type: string);
    constructor(type: string, init: EventInit);
    readonly type: string;
    readonly bubbles: boolean;
    readonly cancelable: boolean;
    readonly composed: boolean;
    readonly timeStamp: float64;
    readonly isTrusted: boolean;
    target(): EventTarget | null;
    currentTarget(): EventTarget | null;
    defaultPrevented(): boolean;
    preventDefault(this: mut<Event>): void;
    stopPropagation(this: mut<Event>): void;
    stopImmediatePropagation(this: mut<Event>): void;
    composedPath(): EventTarget[];
}

export class AddEventListenerOptions {
    constructor();
    once: boolean | null;
    signal: AbortSignal | null;
}

export class EventTarget {
    constructor();
    addEventListener(
        this: mut<EventTarget>,
        type: string,
        listener: owned<(event: mut<Event>) => void>
    ): EventSubscription;
    addEventListener(
        this: mut<EventTarget>,
        type: string,
        listener: owned<(event: mut<Event>) => void>,
        options: AddEventListenerOptions
    ): EventSubscription;
    dispatchEvent(this: mut<EventTarget>, event: mut<Event>): boolean;
}

export class EventSubscription {
    constructor(handle: SubscriptionHandle);
    close(this: mut<EventSubscription>): void;
    isClosed(): boolean;
}
```

`AbortSignal` is declared in `abort.md`.

```ts
// src/internal/events.ts (internal handle, not exported from globals.ts)
export class SubscriptionHandle {
    constructor(close: owned<() => void>);
    close(): void;
}
```

**Behavior.** `Event`, `EventTarget` and `EventSubscription` are implemented in
pure Tsonic. `Event` construction validates a non-empty type. Omitted init or
null `EventInit` members use false. `timeStamp` is the `performance.now()` value
at construction. `isTrusted` is false for every event created through the public
constructor. `EventTarget.addEventListener` has a no-options form and an
options form with a real `AddEventListenerOptions` object. It stores one
listener record for the given type and returns one `EventSubscription` that is
the single cleanup handle. Omitted or null `once` means false and omitted or
null `signal` means no signal link. With `once` true the listener runs at most
once: its record is removed before it is called, so it is not called again
even if it throws. With `signal`, an already aborted signal stores no record
and returns an already closed subscription. Otherwise aborting the signal
removes the record and closes the subscription exactly once. The automatic
removals and `EventSubscription.close()` share the same cleanup guard, which
releases the owned listener and closes the signal link once.
`dispatchEvent` runs the current listeners for the event
type synchronously in registration order, with `target` set to the target and
`currentTarget` updated for each call. `preventDefault` marks a cancelable event
as default prevented. `stopPropagation` and `stopImmediatePropagation` skip
remaining listeners for this dispatch. `composedPath()` returns a new owned
array containing the current path. `dispatchEvent` returns false when
`preventDefault()` was called on a cancelable event. `EventSubscription.close()`
is idempotent, invokes its typed cleanup handle at most once, removes the
listener, closes any signal link and makes `isClosed()` true.

**Ownership and errors.** `Event` and `EventTarget` are mutable Tsonic values
and have no close duty. `EventSubscription` is the one closeable subscription
handle shared by abort, event targets and WebSocket. Listener records retain
their owned callbacks until the single cleanup runs, whether by `close()`,
`once`, or signal abort. AddEventListener options are read synchronously and
no option object loan is retained. For a `signal` option,
`EventTarget.addEventListener` registers through `AbortSignal.onAbort` and
stores that subscription inside the same cleanup guard, which closes it once.
A listener receives `mut<Event>` only for that dispatch and must not retain the
event or a loan to it. Because dispatch is ordinary Tsonic code, an `Error`
thrown by a listener propagates out of `dispatchEvent` after the dispatch state
is restored, and later listeners for that dispatch do not run. Constructing an
event with an empty type fails with `Error` prefix `ERR_INVALID_ARG_VALUE`.

**Implementation.** `events.ts` has no native bridge and no rules file. Its
listener records, dispatch path, mutable event flags, options handling and
subscription state are Tsonic data. Abort and WebSocket create the typed
`SubscriptionHandle` cleanup through their own bridges and return the shared
`EventSubscription`. An `AddEventListenerOptions.signal` link uses
`AbortSignal.onAbort` and its returned subscription is closed by the event
cleanup guard. The creation timestamp uses the Tsonic `performance.now()`
method. `globals.ts` exports this single `EventSubscription`.

**Omissions.** `removeEventListener` is omitted because listeners are owned
values moved into `addEventListener`, so the only sound removal path is the
returned subscription's `close()`. The options object exposes only `once` and
`signal`. `capture` and `passive` are omitted because there is no DOM tree.
The returned subscription is the cleanup path, and no separate cleanup option
or callback is added. `CustomEvent<T>` is omitted because an
arbitrary typed detail would either be an unconstrained open type or a borrowed
value escaping its listener. Typed event sources expose concrete event values
and callbacks instead (`WebSocketMessage`, observer lists, typed signal
callbacks). `DOMException` is omitted because Tsonic throws only `Error`.
`AbortSignal` and fetch failures report names and reasons in the `Error`
message. `MessageEvent`, `MessageChannel` and `MessagePort` belong to
`node:worker_threads`. Browser DOM event classes are absent.

**Tests.** `contract/cases/events/dispatch-order.ts`,
`prevent-default.ts`, `subscription-close.ts`, `event-init-defaults.ts`,
`invalid-event-type.ts`, `listener-error-propagates.ts`,
`event-no-init.ts`, `listener-once.ts`, `listener-signal.ts`,
`listener-cleanup.ts`.
