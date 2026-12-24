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
    constructor(type: string, init: EventInit | null);
    type(): string;
    target(): EventTarget | null;
    currentTarget(): EventTarget | null;
    bubbles(): boolean;
    cancelable(): boolean;
    composed(): boolean;
    defaultPrevented(): boolean;
    timeStamp(): float64;
    isTrusted(): boolean;
    preventDefault(): void;
    stopPropagation(): void;
    stopImmediatePropagation(): void;
    composedPath(): EventTarget[];
}

export class EventTarget {
    constructor();
    addEventListener(type: string, listener: owned<(event: Event) => void>): EventSubscription;
    dispatchEvent(event: Event): boolean;
}

export class EventSubscription {
    private constructor();
    close(): void;
    isClosed(): boolean;
}
```

**Behavior.** `EventTarget` wraps the platform event target. Listeners are
owned callbacks and are retained until the returned `EventSubscription` is
closed. `dispatchEvent` is synchronous and returns false when
`preventDefault()` was called on a cancelable event. `Event` construction
validates a non-empty type; null `EventInit` members use the platform defaults
(false). `preventDefault`, `stopPropagation` and `stopImmediatePropagation`
apply to the current dispatch. Event target handles returned by `target`,
`currentTarget` and `composedPath` are platform handles and are valid while
the dispatch owns them; copy only data needed after the callback.
`EventSubscription.close()` is idempotent, removes the listener and sets
`isClosed()` true; it never fails.

**Ownership and errors.** `EventTarget` and `Event` are handles without a close
duty. `EventSubscription` is the one closeable subscription handle shared by
abort, event targets and WebSocket. Listeners can be called during dispatch and
later; they must hold no loans. A listener error is handled by the platform
event loop as an uncaught error and does not travel to `dispatchEvent`.
Constructing an event with empty type fails with `Error` prefix
`ERR_INVALID_ARG_VALUE`.

**JavaScript implementation.** `events.mjs` calls global `Event` and `EventTarget` and
returns a private native listener token wrapped by `EventSubscription`. Its
rules state that dispatch calls listeners during the call, possibly
reentrantly, on the program thread; retained listeners are called later;
add/remove do not fail; listeners accept platform-native uncaught errors and
keep no loans. `globals.ts` exports this single `EventSubscription`.

**Omissions.** `removeEventListener` is omitted: listeners are owned values
moved into `addEventListener`, so the only sound removal path is the returned
subscription's `close()`. `CustomEvent<T>` is omitted because an arbitrary
typed detail would either be an unconstrained open type or a borrowed value
escaping its listener; typed event sources expose concrete event values and
callbacks instead (`WebSocketMessage`, observer lists, typed signal callbacks).
`DOMException` is omitted because Tsonic throws only `Error`; `AbortSignal`
and fetch failures report names and reasons in the `Error` message.
`MessageEvent`, `MessageChannel` and `MessagePort` belong to
`node:worker_threads`. Browser DOM event classes are absent.

**Tests.** `contract/cases/events/dispatch-order.ts`,
`prevent-default.ts`, `subscription-close.ts`, `event-init-defaults.ts`,
`invalid-event-type.ts`.
