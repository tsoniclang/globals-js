# Design

[Public interface](HLD.md) · [Implemented declarations](scope.md)

What a library is, and which contents this one has, is in the specification of Tsonic, [part 16](https://github.com/tsoniclang/tsonic/blob/main/spec/current/lld/16-our-libraries.md). This page has only what belongs to this library.

## 1. Rules

- The names are those of JavaScript. If a function has the name of one in JavaScript, it has its meaning too, as far as this page does not say something else. The differences are in sections 3 and 5. Where the scope says `| null`, that stands for "there is no result". The results of `Math` stay numbers, with `NaN`, the infinities and negative zero.
- The library is written in Tsonic. Native code is only what the platform alone can do: clocks, output, math, system services and native web APIs. Each native function has its rules in `<name>.rules.json`.
- No code runs when a module is loaded.
- A name of the language, such as `Map`, is never declared here.
- `Math` and `console` are classes with static functions and a private constructor. See [Math](web/math.md) for the proposed constants and the required language support.

## 2. Directory structure

The initial files follow. The [module tree](web/overview.md) lists the additions and their contracts.

    tsonic.json                name and targets
    package.json               @tsonic/globals-js
    docs/
      design.md                this file
      scope.md                 every exported declaration
    src/
      globals.ts               passes on every public name
      math.ts                  Math
      math.mjs                 its native functions
      math.rules.json
      console.ts               console
      console.mjs
      console.rules.json
      uri.ts                   encodeURIComponent, decodeURIComponent
      date.ts                  Date
      date/
        calendar.ts            days and dates of the Gregorian calendar
        iso.ts                 reading and writing ISO 8601
      date.mjs                 the clock
      date.rules.json
    contract/cases/            programs with their expected output, the same for every platform
    test/
      run.mjs                  builds and runs the cases, and compares their output

## 3. JSON

Not supported. A program that needs it uses a library.

## 4. Regular expressions

They belong to the language: `/…/`, `RegExp` and `Match`. The rules are in part 19 of the design of the compiler. This library has nothing for them.

## 5. Date

A `Date` is a whole number of milliseconds since the beginning of 1970 in UTC and does not change. It lies between -8,640,000,000,000,000 and 8,640,000,000,000,000. The calendar is computed in Tsonic with whole numbers. `Date.parse` reads `YYYY-MM-DD` and `YYYY-MM-DDTHH:MM`, with `:SS` and `.` and one to nine digits if wanted, and a zone, `Z`, `+HH:MM` or `-HH:MM`, for a text with a time. The zone is taken into account before the limits are checked. A text without a zone is read only if it has no time, and means UTC. Digits behind the milliseconds are cut off before anything is computed, so `1969-12-31T23:59:59.9999Z` is -1. Years are taken as they are written, also in `UTC`: 99 is the year 99 and not 1999 as in JavaScript. Years have four digits, or a sign and six. Everything else, and a day that does not exist, is `null`. The [local time operations](web/date.md) use the host without changing these UTC rules.

## 6. Tests

`contract/cases/<module>/<name>.ts` has `main`, and `<name>.out` its output. `contract/cases/programs` has longer programs that use many parts of the language together, such as a parser, a table and undo and redo. The first line says what each of them covers. The cases run with the library built by the compiler.

## 7. Files and handles

`src/globals.ts` re-exports each global name once. `src/intl.ts` owns the
separate public `js:intl` module. Each group listed in
[the tree](web/overview.md) owns its public Tsonic classes and functions,
the minimum native calls and their rules. New private helper modules belong
in `internal` in `tsonic.json`. No private constructor accepts a platform
value from a caller. A class returned by the host stays behind a typed
handle. A close, abort or removal applies to that handle across all aliases.
The program thread invokes stored, owned callbacks. Host-only values never
become platform types in a public signature.

`test/scope.mjs` will compare names and complete public signatures in both
directions, including class members and the exports of `globals.ts`.
Cases check ordinary use, limits and errors, including cleanup on early exit.

## 8. JavaScript implementation boundary

The type table in tsonic-js, design part 6, section 8 governs each native
operation. Apply these rules to every matching signature and callback.

| Signature | JavaScript implementation and verification |
| --- | --- |
| `Task<R>` | Return a Promise. The target performs conversion in both directions and observes late rejections. Validate inside the task. A task close ends its wait. To cancel work use an owned guard whose drop aborts it. Hand off that guard with a live result. Test closing before and after settlement, including a late handle and a late error. |
| Byte arrays and slices | The target passes Uint8Array, including Buffer. Read a lent slice only until return. Retain only owned input. Transfer the result permanently. Never give away storage that a pool will overwrite. |
| Other values | A nonbyte slice has data, start and count. A 64-bit integer is a bigint. Map absence to null. |
| `AsyncSequence<T>` | A native async iterable yields one item per request. Early close calls return once. An outstanding read can defer completion. Use a drop guard to destroy a stream when immediate cancellation is promised. |
| Subscription or callback | Specify the actual time, repetition, overlap, failure and thread rules on each call. Observe the Promise of an asynchronous callback. Deliver its failure to the owning operation or its documented error channel. |

A native helper does not import target internals, implement a scheduler,
infer the layout of a wrapper or retain a loan. Only exact described calls
use bare imports. For a missing form, declare a small typed native operation
with its rules. Keep the library's decisions in Tsonic. Each group verifies
the required compiler features against the build that implements them.

## 9. Portable sources

The calendar and ISO routines in `src/date/calendar.ts` and `src/date/iso.ts`
and the copy operation in `src/clone.ts` are independent of a platform.
Other implementations can verify their copies byte for byte. Keep the
clock, time zone conversion and host services in their respective native
operations. Do not split a host-backed class solely to share a declaration.
