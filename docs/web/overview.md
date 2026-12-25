# js:globals and js:intl

[Scope](../scope.md) lists the declarations of `js:globals`, `js:intl`
and the public modules they expose. This directory describes their
behavior. The package needs no installed `node:` library.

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
      console.md           console operations
      uri.md               URI, component and legacy escaping
      base64.md            Latin-1 and Base64
      number.md            numeric parsing and predicates

Product source tree (exact):

    src/
      globals.ts                 passes on every js:globals public name
      fetch.ts, fetch.mjs, fetch.rules.json
      fetch/
        body, entities, formdata, request, response     each has .ts, .mjs and .rules.json
        model.ts, helpers.ts
      streams.ts, streams.mjs, streams.rules.json
      websocket.ts, websocket.mjs, websocket.rules.json
      abort.ts, abort.mjs, abort.rules.json
      events.ts
      url.ts, url.mjs, url.rules.json
      timers.ts, timers.mjs, timers.rules.json
      performance.ts, performance.mjs, performance.rules.json
      crypto.ts, crypto.mjs, crypto.rules.json
      crypto/model.ts, crypto/operations.ts, crypto/validation.ts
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
      number.ts, number.mjs, number.rules.json
      base64.ts, base64.mjs, base64.rules.json
      uri.ts, uri.mjs, uri.rules.json
      internal/
        events.ts              shared subscription cleanup
        abort, crypto, fetch, streams, url, websocket    each has .ts and .rules.json
        fetch-native.mjs       shared native fetch helpers
        timers, reporterror    each has .ts, .mjs and .rules.json

Native files are thin Node/JS bridges for platform operations that existing
descriptions cannot express: fetch and body classes, web streams, WebSocket,
platform abort objects, URL parser, timers and the event loop, performance
clock and entries, Web Crypto and random source, Intl formatters, platform
local-time conversion and Math. Event dispatch and cleanup are Tsonic.
Event, abort and WebSocket listener failures go through
`internal/reporterror.mjs`, which uses `nextTick` from Node's `node:process`
to throw after dispatch. No work starts at import. Async calls return Promises,
which the target converts to Tsonic tasks. Native byte values are Uint8Array,
and native 64-bit integers are bigint.

`js:globals` forwards whole URI and component operations from `js:uri`,
Latin-1 conversions from `js:base64` and numeric parsing and predicates
from `js:number`. The math classes in `js:math` use the same predicates.
The installed `globals/host-conversions.ts` checks the forwarded names
together. Direct imports exercise each subject separately.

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
- The target converts a native Promise to a task and stops waiting when
  the task closes. A wrapper that promises cancellation owns a guard.
  Dropping the guard aborts outstanding work. A successful transfer moves
  the guard to the live result. See [fetch](fetch.md) for body ownership.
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

## Module boundaries

- `node:stream` owns `Readable`, `Writable` and `Duplex` for `node:stream`.
  Web stream globals here are byte-oriented classes. A client can pass
  a byte sequence to `Readable.from` to bridge the two interfaces.
- `node:worker_threads` owns `MessageChannel`, `MessagePort` and
  `BroadcastChannel`. `node:net` owns TCP sockets. `WebSocket` is the standard
  global protocol wrapper here and is not a `node:net` socket or a subclass of
  one.
- `node:zlib` owns the `node:zlib` module. The standard global
  `CompressionStream` and `DecompressionStream` are thin wrappers here. No
  duplicate module API is added.

## Test requirements

`test/run.mjs` discovers grouped clients under `contract/cases` and generates
`url/platform.ts`. Module pages identify installed clients and list required
scenarios. An item in a test plan alone does not establish coverage. Section 6
of [the design](../design.md) covers the phase A comparison across targets.

## Language prerequisites

1. Static constants are readonly class fields with constant initializers.
   Runtime services and target-varying static data use methods, and immutable
   instance metadata uses readonly fields.
2. The rest forms of min, max and hypot accept zero or more arguments.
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
