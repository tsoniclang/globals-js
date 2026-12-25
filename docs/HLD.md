# The installed globals library

A program imports `js:globals` from the installed package. The export list
comes from `src/globals.ts`. Internationalization has a separate public module
`js:intl` with its own standard class names. The compiler has no cases for these names.
The [checked scope](scope.md) defines the form for all targets.
The [module designs](web/overview.md) define behavior and boundaries.
A target that cannot provide an operation lists the omission and its
reason in its scope. Importing it gives the ordinary missing-export
finding. Difficulty of implementation does not justify an omission.

## Responsibilities

The public types, ownership, error conditions and specified results are common
to every implementation of this package. JavaScript uses the host's math,
clock, time zone, encoder, network stack, event loop, cryptographic providers
and internationalization data. Unspecified results may depend on the host.
The installed `node:` package is independent. The JavaScript bridge for
uncaught listener errors uses Node's `nextTick`. Programs using Node streams
or worker entry points import the appropriate modules separately.

The language owns text, numeric types, collections, regular expressions,
task scheduling and cleanup. Typed JSON belongs to `@tsonic/json`. DOM trees,
browser navigation, JavaScript evaluation and arbitrary prototype manipulation
cannot be expressed as portable globals. No module changes the process, starts
work or installs listeners when loaded.

The [common design](design.md) governs the native boundary, portable
source files and testing. The public form includes ownership, thread
requirements, failure timing and cleanup. Each deliberate difference
from JavaScript has a reason on the relevant module page and applies on
every target.

## Excluded JavaScript globals

These boundaries apply across targets. A covered operation that a target has yet to implement remains in its scope.

| Names and operations | Reason |
| --- | --- |
| Arrays, `Map`, `Set`, strings, numbers, errors, regular expressions | The language supplies these types and operations. |
| `Promise`, `Atomics`, `SharedArrayBuffer` | The language supplies tasks, atomic operations and shared storage. |
| `JSON` | Typed JSON belongs to `@tsonic/json`. |
| `process`, `Buffer`, `MessageChannel`, `BroadcastChannel` | The `node:` library provides these facilities. |
| `Object`, `Function`, `Symbol`, `Proxy`, `Reflect`, `eval`, `globalThis`, `require` | Dynamic JavaScript object access, evaluation and loading cannot be expressed by the portable interface. |
| `WeakMap`, `WeakSet`, `FinalizationRegistry` | Their JavaScript garbage collector semantics cannot be guaranteed across targets. |
| `CustomEvent`, `DOMException`, specialized event classes | The library uses simpler event values and language errors. The supported event types are in the [scope](scope.md). |
| Typed arrays, `DataView`, `BigInt` | The public interface uses simpler typed collections, slices and numeric values. |
| `navigator`, web storage, `WebAssembly`, `TextEncoderStream`, `TextDecoderStream`, `URLPattern`, `Temporal` | These APIs are outside the selected public surface. |
| Byte streams that use a buffer supplied by the reader | The streams contract excludes this form of reading. |
