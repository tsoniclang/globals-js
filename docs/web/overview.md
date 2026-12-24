# js:globals and js:intl

Complete public surface of `js:globals` and the public `js:intl` module.
Existing declarations in `docs/scope.md` stay unless a file here explicitly
replaces a form. This directory adds fetch, streams, WebSocket, events,
cancellation, URLs, timers, performance, crypto, text, clone, the `js:intl`
formatters and Locale, local-time Date (still immutable), Math and Number
constants, console and URI/numeric helpers. No declaration here depends on
`node-js` or on a Node module.

## Files

    docs/web/
      overview.md          this file: tree, common contracts, prerequisites
      fetch.md             fetch, Headers, Request, Response, Blob, File, FormData
      streams.md           ReadableStream, WritableStream, TransformStream, compression streams
      websocket.md         WebSocket and typed connection events
      abort.md             AbortController, AbortSignal
      events.md            Event, EventTarget, EventSubscription
      url.md               URL, URLSearchParams
      timers.md            setTimeout, setInterval, setImmediate, queueMicrotask, Timer
      performance.md       performance, PerformanceEntry, PerformanceObserver
      crypto.md            crypto, CryptoKey, SubtleCrypto, algorithm parameters
      text.md              TextEncoder, TextDecoder
      clone.md             structuredClone for Copyable types
      intl.md              Intl formatters and Locale for public js:intl
      date.md              Date local time and constructors, immutable rules
      math.md              Math and Number constants, remaining functions and rest forms
      console.md           console additions
      uri.md               URI, base64 and numeric global functions

Product source tree (exact):

    src/
      globals.ts                 passes on every js:globals public name
      fetch.ts, fetch.mjs, fetch.rules.json
      streams.ts, streams.mjs, streams.rules.json
      websocket.ts, websocket.mjs, websocket.rules.json
      abort.ts, abort.mjs, abort.rules.json
      events.ts
      url.ts, url.mjs, url.rules.json
      timers.ts, timers.mjs, timers.rules.json
      performance.ts, performance.mjs, performance.rules.json
      crypto.ts, crypto.mjs, crypto.rules.json
      text.ts, text.mjs, text.rules.json
      clone.ts
      intl.ts (js:intl module entry)
      intl/
        common, collator, date-time-format, number-format, display-names,
        duration-format, list-format, locale, plural-rules, relative-time-format,
        segmenter              each has .ts, .mjs and .rules.json
        shared.ts, shared.mjs  locale lists, option records, errors and parts
      date.ts, date/calendar.ts, date/iso.ts, date/local.ts, date.mjs, date.rules.json
      math.ts, math.mjs, math.rules.json
      console.ts, console.mjs, console.rules.json
      core.ts, core.mjs, core.rules.json
      uri.ts
      internal/
        wake.ts                shared waiter task and coalesced, cancellable wakes
        events.ts              typed subscription cleanup handle
        abort.ts               typed native abort handles
        streams.ts             typed native stream controller, reader and writer handles
        timers.ts              typed native timer handle
        crypto.ts              typed native crypto handles

Native files are thin Node/JS bridges for platform operations that existing
descriptions cannot express: fetch and body classes, web streams, WebSocket,
platform abort objects, URL parser, timers and the event loop, performance
clock and entries, Web Crypto and random source, Intl formatters, platform
local-time conversion and the Math functions already bridged. Events are
implemented in pure Tsonic and have no native file. No module runs code at
import time. Each bridge has one rules file. A native bridge returns Promise,
and the target converts it to Tsonic Task. Native byte values are Uint8Array,
and native 64-bit integers are bigint.

## Common contracts

- No platform class, opaque module id, Node type, `any`, `Unknown` cast,
  `unsafe` or raw untyped internal handle appears in a public signature. Typed
  internal handle types from the listed `src/internal/` path appear only where
  the owning file declares a handle constructor for a class created by a
  factory or callback.
- `Task<T>` is the only asynchronous result. Every async failure is delivered
  by its task. Sync failures throw `Error` with the documented code prefix.
  `AsyncSequence<T>` is an async iterable that yields one owned item per
  request and closes early without waiting for another item.
- Bytes: synchronous inputs are `Slice<uint8>`; retained or asynchronous byte
  inputs are `owned<uint8[]>`; byte results are owned `uint8[]`. Options with
  stored arrays use `T[]` or `T[] | null`. Async retained options are passed as
  `owned<T>` where the platform keeps them.
- Retained callbacks are owned values. A callback passed directly as a
  parameter uses `owned<(...) => ...>`. Settable stored function fields use
  plain nullable function types, as declared in `streams.md`. Synchronous
  callbacks used only during one call may be borrowed for that call. No loan
  crosses an await or a later callback.
- Immutable metadata uses readonly fields. Mutable values use `this:
  mut<Class>` on methods that change their contents. Operations on external
  resources such as timers, streams and sockets do not take a `mut` receiver.
- Overloaded constructors are allowed. Each constructor initializes the whole
  object and never delegates to another constructor. A class created by a
  factory uses a public constructor with plain data, or a typed internal handle
  from the listed `src/internal/` path. A private constructor is called only by
  its own class. Static-only classes may have a private constructor.
- String choices are checked when used. Literal names match the Web platform
  and invalid values fail with `Error` prefix `ERR_INVALID_ARG_VALUE`.
- Events are typed. `EventSubscription` is declared once in `events.md` with
  `close(): void` and `isClosed(): boolean`; abort, EventTarget and WebSocket
  reuse it. There are no other subscription classes.
- Handles have explicit close/cancel/abort operations where one exists
  (`Timer.cancel`, `AbortController.abort`, `EventSubscription.close`,
  `Response.cancelBody`, `ReadableStream.cancel`,
  `WritableStream.abort`, `PerformanceObserver.disconnect`,
  `WebSocket.close`). Platform values without a close operation state that no
  finalizer or close duty is added.
- Object identity is not promised for wrapper handles.
- Strings are Tsonic `string`; no JavaScript value coercion or open
  dictionaries are exposed.
- `src/internal/wake.ts` is the single private waiter module shared by async
  wrappers. It supplies an empty task to a waiting operation, coalesces wakes
  and makes waits cancellable and reusable. Payload stays in Tsonic. No family
  adds another waiter or wake mechanism.
- See [the native table](../design.md#8-javascript-implementation-boundary) for Promises, byte views, iterables and closing.

## Native globals and DOM-only names

Included are the standard JavaScript/Node globals that have a concrete
portable wrapper here: `fetch`, `Headers`, `Request`, `Response`, `Blob`,
`File`, `FormData`, `URL`, `URLSearchParams`, `AbortController`,
`AbortSignal`, `Event`, `EventTarget`, `WebSocket`, `ReadableStream`,
`WritableStream`, `TransformStream`, `CompressionStream`,
`DecompressionStream`, `setTimeout`, `setInterval`, `setImmediate`,
`clearTimeout`, `clearInterval`, `clearImmediate`, `queueMicrotask`,
`performance`, `PerformanceObserver`, `crypto`, `TextEncoder`, `TextDecoder`,
`structuredClone`, `Date`, `Math`, `console`, URI/base64 and numeric globals.
The standard Intl formatter and locale classes, top-level `supportedValuesOf`
and top-level `getCanonicalLocales` are exported by the public `js:intl`
module. A program uses `import * as Intl from "js:intl"` and constructs
`new Intl.NumberFormat("de", options)`. There is no invented `Intl` class or
formatter factories on `js:globals`.

DOM-only names are not globals on every target and are omitted: `window`,
`document`, `navigator`, `location`, `XMLHttpRequest`, `localStorage`,
`sessionStorage`, `DOMParser`, `MutationObserver`, `ResizeObserver`,
`IntersectionObserver`, `requestAnimationFrame`, `EventSource`. No DOM event
classes are exposed. `DOMException` is omitted: Tsonic `throw`/`catch` use
`Error` only, so a wrapper class could be neither thrown nor caught. Error name
and reason travel in the `Error` message prefix.

## Lane conflicts and dependencies

- `node:stream` owns `Readable`, `Writable` and `Duplex` for `node:stream`.
  This lane exposes the separate standard web stream globals as concrete
  byte-oriented classes. Conversion between them and `node:stream` wrappers is
  a parent-level integration decision. No `DuplexLike` or duplicate
  `node:stream` class is defined.
- `node:worker_threads` owns `MessageChannel`, `MessagePort` and
  `BroadcastChannel`. `node:net` owns TCP sockets. `WebSocket` is the standard
  global protocol wrapper here and is not a `node:net` socket or a subclass of
  one.
- `node:zlib` owns the `node:zlib` module. The standard global
  `CompressionStream` and `DecompressionStream` are thin wrappers here. No
  duplicate module API is added.
- Tests are named in each file and use
  `contract/cases/<family>/<name>.ts`; they are written by the parent test
  owner after a complete family lands.

## Language prerequisites

1. Static constants are readonly class fields with constant initializers.
   Runtime services and target-varying static data use methods, and immutable
   instance metadata uses readonly fields.
2. The rest form of min, max and hypot preserves existing two-argument calls.
3. Timer callbacks are owned `() => void` functions with no value parameters.
   `structuredClone<T extends Copyable>` uses the language copy operation.
4. Async bridge operations return Promise and the target converts to Task.
   `AsyncSequence<T>` is a native async iterable.

## Global forms not included

- JSON and regular expressions stay language/library matters as fixed by
  `docs/design.md`.
- No `eval`, `Function`, `Proxy`, `Reflect`, prototype mutation or global
  object mutation.
- No untyped `Unknown` or open record arguments.
