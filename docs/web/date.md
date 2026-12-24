## js:globals

### Date local time, constructors and formatting

The declarations in `docs/scope.md` for `Date` keep their signatures and UTC
behavior. The class remains immutable: it stores one millisecond value and has
no mutating setters.

```ts
export class Date {
    constructor();
    constructor(milliseconds: int64);
    constructor(year: int32, month: int32);
    constructor(year: int32, month: int32, day: int32);
    constructor(year: int32, month: int32, day: int32, hours: int32);
    constructor(year: int32, month: int32, day: int32, hours: int32, minutes: int32);
    constructor(year: int32, month: int32, day: int32, hours: int32, minutes: int32, seconds: int32);
    constructor(year: int32, month: int32, day: int32, hours: int32, minutes: int32, seconds: int32, milliseconds: int32);

    static now(): int64;
    static parse(text: string): int64 | null;
    static UTC(year: int32, month: int32, day: int32, hours: int32, minutes: int32, seconds: int32, milliseconds: int32): int64 | null;

    getTime(): int64;
    getFullYear(): int32;
    getMonth(): int32;
    getDate(): int32;
    getDay(): int32;
    getHours(): int32;
    getMinutes(): int32;
    getSeconds(): int32;
    getMilliseconds(): int32;
    getTimezoneOffset(): int32;
    getUTCFullYear(): int32;
    getUTCMonth(): int32;
    getUTCDate(): int32;
    getUTCDay(): int32;
    getUTCHours(): int32;
    getUTCMinutes(): int32;
    getUTCSeconds(): int32;
    getUTCMilliseconds(): int32;

    toISOString(): string;
    toUTCString(): string;
    toString(): string;
    toDateString(): string;
    toTimeString(): string;
    toLocaleString(): string;
    toLocaleString(locales: string): string;
    toLocaleString(locales: string, options: DateTimeFormatOptions): string;
    toLocaleDateString(): string;
    toLocaleDateString(locales: string): string;
    toLocaleDateString(locales: string, options: DateTimeFormatOptions): string;
    toLocaleTimeString(): string;
    toLocaleTimeString(locales: string): string;
    toLocaleTimeString(locales: string, options: DateTimeFormatOptions): string;
}
```

`DateTimeFormatOptions` is declared in `intl.md`.

**Behavior.** `new Date()` uses the current wall clock. The millisecond
constructor keeps its existing range check and fails with `Error` prefix
`ERR_OUT_OF_RANGE` outside -8,640,000,000,000,000 to 8,640,000,000,000,000.
Local constructors interpret the parts in the host local timezone using the
platform's calendar rollover: a month outside 0-11 carries into the year and an
out-of-range day rolls to the neighboring month; omitted lower parts default to
day 1 and time 0. Years 0-99 are literal years, not 1900+years. A resulting
millisecond value outside the supported range fails with `ERR_OUT_OF_RANGE`.
`Date.UTC` and `Date.parse` keep their strict UTC rules from `docs/design.md`:
a non-existent date/time gives `null`, and years are taken as written.
Local getters use the native local-time offset at that instant, including DST
transitions and platform-local historical zones; `getTimezoneOffset()` returns
minutes west of UTC (positive west, negative east). Because the host timezone
can change between calls, local getters are evaluated when called; the stored
milliseconds never change. `toISOString` keeps the existing ISO writer.
`toUTCString` uses the platform UTC text form. `toString`, `toDateString` and
`toTimeString` use the platform local text forms. `toLocale*` delegate to
`Intl.DateTimeFormat` with the given locale and options; without a locale the
platform default is used, and the result is plain text.

**Ownership and errors.** `Date` is a value class: it owns only an `int64` and
copies are independent; no handle or close duty exists. Local-time conversion
retains no input. Only the range failures above can fail; `toLocale*` fails
with `Error` for an invalid locale (platform message) or invalid option
(`ERR_INVALID_ARG_VALUE`) and leaves the Date unchanged.

**JavaScript implementation.** `date.mjs` already provides the clock. It adds
`nativeLocalOffset(milliseconds: int64): int32`,
`nativeLocalToMilliseconds(year: int32, month: int32, day: int32, hours: int32, minutes: int32, seconds: int32, milliseconds: int32): int64 | null`
using platform local Date operations (`getTimezoneOffset`, local Date with
`setFullYear` so years 0-99 stay literal), and local/UTC text helpers for the
platform text forms. `date.rules.json` marks the offset/text queries
non-failing for in-range milliseconds, local-to-milliseconds failing only by
returning null for out-of-range results, thread program, and no input
retention. `date/local.ts` computes local wall parts in Tsonic
from the offset and the existing calendar; the bridge text helpers supply the
platform local/UTC text forms; `date/iso.ts` keeps strict parsing and ISO
writing. No `Date.parse` local-time form is added. The existing
`docs/design.md` §5 sentence that local time is not offered must be updated
when these local forms land; its immutability rules stay unchanged.

**Omissions.** All mutating setters (`setTime`, `set*`, `setUTC*`) are omitted
because `Date` is immutable by design; use a new `Date` value. Legacy
`getYear`, `setYear`, `toGMTString` are omitted as Annex B aliases. Local
zone-less date-time parsing remains `null` as fixed by the existing design.
`toJSON` is omitted with the JSON exclusion. No nanosecond or timezone
database API exists in JavaScript `Date`.

**Tests.** `contract/cases/date/local-constructor.ts`,
`local-constructor-rollover.ts`, `local-constructor-year-literal.ts`,
`local-getters.ts`, `timezone-offset.ts`, `date-copy.ts`,
`utc-string.ts`, `local-string.ts`, `locale-format.ts`,
`out-of-range.ts`, `parse-zone-less-time.ts`.
