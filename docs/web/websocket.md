## js:globals

### WebSocket

The standard WebSocket protocol global, not a `node:net` TCP socket wrapper and
not an external npm package. Typed events replace the event-listener map.

```ts
export class WebSocketReadyState {
    private constructor();
    static connecting(): WebSocketReadyState;
    static open(): WebSocketReadyState;
    static closing(): WebSocketReadyState;
    static closed(): WebSocketReadyState;
}

export class WebSocketMessage {
    private constructor();
    text(): string | null;
    bytes(): uint8[] | null;
}

export class WebSocketCloseEvent {
    private constructor();
    code(): int32;
    reason(): string;
    wasClean(): boolean;
}

export class WebSocket {
    constructor(url: string);
    constructor(url: string, protocols: Slice<string>);
    url(): string;
    protocol(): string;
    extensions(): string;
    readyState(): WebSocketReadyState;
    bufferedAmount(): int64;
    sendText(data: string): void;
    sendBytes(data: Slice<uint8>): void;
    close(): void;
    close(code: int32, reason: string): void;
    onOpen(listener: owned<() => void>): EventSubscription;
    onMessage(listener: owned<(message: WebSocketMessage) => void>): EventSubscription;
    onError(listener: owned<(message: string) => void>): EventSubscription;
    onClose(listener: owned<(event: WebSocketCloseEvent) => void>): EventSubscription;
}
```

`EventSubscription` is the shared type from `events.md`.

**Behavior.** The constructor connects to an absolute `ws:` or `wss:` URL;
`protocols` is copied synchronously before connecting. An invalid URL, invalid
protocol text or duplicate protocol fails synchronously with `Error` prefix
`ERR_INVALID_ARG_VALUE`. Connection progress and network failures arrive later
through `onOpen`, `onMessage`, `onError` and `onClose`; `onError` receives a
message text and does not close the subscription by itself. Each typed
subscription attaches one owned listener and returns an `EventSubscription`
whose `close()` removes it. `readyState()` reports the standard states.
`sendText` sends UTF-8 text; `sendBytes` copies the `Slice<uint8>` into a
binary frame before returning. Sending while not open fails with `Error` prefix
`ERR_INVALID_STATE`. `bufferedAmount()` reports queued bytes. `close()` closes
with normal closure; `close(code, reason)` validates a permitted close code
(1000 or 3000-4999) and UTF-8 reason length, failing with
`ERR_INVALID_ARG_VALUE`, and is idempotent after closing. The `close` event
reports the final code, reason and clean flag; `wasClean` is true only for a
completed clean close handshake. `WebSocketMessage` carries either text or
bytes; `text()` returns an owned string or null and `bytes()` returns an owned
copy or null. Closing the socket closes its open subscriptions and releases
their callbacks. `WebSocketMessage` and `WebSocketCloseEvent` are owned
snapshots copied from the platform event before listeners run; retaining a
snapshot never borrows the platform event.

**Ownership and errors.** `WebSocket` is a handle; `close()` is its explicit
end, and `EventSubscription.close()` removes listeners independently. Message
and close-event snapshots contain owned data; their getters return owned
copies. Listeners are `owned`
callbacks called on the program thread, serialized by the platform event loop,
and must not move a loan across the callback. Listener errors are platform
uncaught errors, not errors of send/close. The constructor does not run code
at module load. On a platform without a native global `WebSocket`, the
constructor fails with `Error` prefix `ERR_NOT_SUPPORTED`; no npm package or
`node:net` handshake implementation is added.

**JavaScript implementation.** `websocket.mjs` calls the standard global `WebSocket` only
inside the wrapper, sets binary message handling so binary frames are copied to
bytes, and returns a private listener token wrapped by `EventSubscription`.
`websocket.rules.json` states retained callbacks are owned, called later,
repeatedly, possibly never after an error, on the program thread, serialized
and with native uncaught error handling; send copies input bytes during the
call; close and subscription removal do not fail for live handles; no input
loans are kept. No import-time work.

**Omissions.** `addEventListener`, `removeEventListener`, `onopen`, `onmessage`,
`onerror` and `onclose` writable fields are replaced by the four typed
subscription methods. `binaryType` is not exposed because messages already
carry owned bytes or text. `protocol` selection events, permessage-deflate
extension control and custom HTTP headers are omitted; the platform negotiates
extensions and headers. No WebSocket server is provided; servers belong to the
HTTP/network modules or the test harness. Browser cookie/origin policy is not
added.

**Tests.** `contract/cases/websocket/connect-open.ts`,
`send-text-receive.ts`, `send-bytes-receive.ts`, `close-event.ts`,
`error-on-refused.ts`, `subscription-close.ts`, `invalid-url.ts`,
`send-before-open.ts`, `close-code-validation.ts`. Protocol tests use a local
loopback server owned by the test harness, not by the library.
