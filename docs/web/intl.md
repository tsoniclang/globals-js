## js:globals

### Internationalization

```ts
export class Intl {
    private constructor();
    static collator(): Collator;
    static collator(locales: string): Collator;
    static collator(locales: string, options: CollatorOptions): Collator;
    static dateTimeFormat(): DateTimeFormat;
    static dateTimeFormat(locales: string): DateTimeFormat;
    static dateTimeFormat(locales: string, options: DateTimeFormatOptions): DateTimeFormat;
    static numberFormat(): NumberFormat;
    static numberFormat(locales: string): NumberFormat;
    static numberFormat(locales: string, options: NumberFormatOptions): NumberFormat;
    static pluralRules(): PluralRules;
    static pluralRules(locales: string): PluralRules;
    static pluralRules(locales: string, options: PluralRulesOptions): PluralRules;
    static relativeTimeFormat(): RelativeTimeFormat;
    static relativeTimeFormat(locales: string): RelativeTimeFormat;
    static relativeTimeFormat(locales: string, options: RelativeTimeFormatOptions): RelativeTimeFormat;
    static durationFormat(): DurationFormat;
    static durationFormat(locales: string): DurationFormat;
    static durationFormat(locales: string, options: DurationFormatOptions): DurationFormat;
    static listFormat(): ListFormat;
    static listFormat(locales: string): ListFormat;
    static listFormat(locales: string, options: ListFormatOptions): ListFormat;
    static segmenter(): Segmenter;
    static segmenter(locales: string): Segmenter;
    static segmenter(locales: string, options: SegmenterOptions): Segmenter;
    static displayNames(locales: string, options: DisplayNamesOptions): DisplayNames;
    static locale(tag: string): Locale;
    static locale(tag: string, options: LocaleOptions): Locale;
    static supportedValuesOf(key: string): string[];
}

export class IntlPart {
    constructor(type: string, value: string, unit: string | null, source: string | null);
    readonly type: string;
    readonly value: string;
    readonly unit: string | null;
    readonly source: string | null;
}

export class CollatorOptions {
    constructor();
    localeMatcher: string | null;
    usage: string | null;
    sensitivity: string | null;
    ignorePunctuation: boolean | null;
    numeric: boolean | null;
    caseFirst: string | null;
    collation: string | null;
}

export class CollatorResolvedOptions {
    constructor(
        locale: string,
        usage: string,
        sensitivity: string,
        ignorePunctuation: boolean,
        collation: string,
        numeric: boolean,
        caseFirst: string
    );
    readonly locale: string;
    readonly usage: string;
    readonly sensitivity: string;
    readonly ignorePunctuation: boolean;
    readonly collation: string;
    readonly numeric: boolean;
    readonly caseFirst: string;
}

export class Collator {
    constructor(handle: NativeCollator);
    compare(a: string, b: string): int32;
    resolvedOptions(): CollatorResolvedOptions;
}

export class DateTimeFormatOptions {
    constructor();
    localeMatcher: string | null;
    timeZone: string | null;
    hour12: boolean | null;
    hourCycle: string | null;
    calendar: string | null;
    numberingSystem: string | null;
    dateStyle: string | null;
    timeStyle: string | null;
    weekday: string | null;
    era: string | null;
    year: string | null;
    month: string | null;
    day: string | null;
    hour: string | null;
    minute: string | null;
    second: string | null;
    fractionalSecondDigits: int32 | null;
    dayPeriod: string | null;
    timeZoneName: string | null;
    formatMatcher: string | null;
}

export class DateTimeResolvedOptions {
    constructor(
        locale: string,
        calendar: string,
        numberingSystem: string,
        timeZone: string,
        hour12: boolean,
        hourCycle: string,
        dateStyle: string | null,
        timeStyle: string | null
    );
    readonly locale: string;
    readonly calendar: string;
    readonly numberingSystem: string;
    readonly timeZone: string;
    readonly hour12: boolean;
    readonly hourCycle: string;
    readonly dateStyle: string | null;
    readonly timeStyle: string | null;
}

export class DateTimeFormat {
    constructor(handle: NativeDateTimeFormat);
    format(milliseconds: int64): string;
    formatRange(start: int64, end: int64): string;
    formatRangeToParts(start: int64, end: int64): IntlPart[];
    formatToParts(milliseconds: int64): IntlPart[];
    resolvedOptions(): DateTimeResolvedOptions;
}

export class NumberFormatOptions {
    constructor();
    localeMatcher: string | null;
    style: string | null;
    currency: string | null;
    currencyDisplay: string | null;
    currencySign: string | null;
    unit: string | null;
    unitDisplay: string | null;
    notation: string | null;
    compactDisplay: string | null;
    signDisplay: string | null;
    useGrouping: boolean | null;
    minimumIntegerDigits: int32 | null;
    minimumFractionDigits: int32 | null;
    maximumFractionDigits: int32 | null;
    minimumSignificantDigits: int32 | null;
    maximumSignificantDigits: int32 | null;
    roundingMode: string | null;
    roundingIncrement: int32 | null;
}

export class NumberResolvedOptions {
    constructor(
        locale: string,
        numberingSystem: string,
        style: string,
        currency: string | null,
        unit: string | null,
        notation: string,
        minimumIntegerDigits: int32,
        minimumFractionDigits: int32,
        maximumFractionDigits: int32
    );
    readonly locale: string;
    readonly numberingSystem: string;
    readonly style: string;
    readonly currency: string | null;
    readonly unit: string | null;
    readonly notation: string;
    readonly minimumIntegerDigits: int32;
    readonly minimumFractionDigits: int32;
    readonly maximumFractionDigits: int32;
}

export class NumberFormat {
    constructor(handle: NativeNumberFormat);
    format(value: float64): string;
    formatRange(start: float64, end: float64): string;
    formatRangeToParts(start: float64, end: float64): IntlPart[];
    formatToParts(value: float64): IntlPart[];
    resolvedOptions(): NumberResolvedOptions;
}

export class PluralRulesOptions {
    constructor();
    localeMatcher: string | null;
    type: string | null;
    minimumIntegerDigits: int32 | null;
    minimumFractionDigits: int32 | null;
    maximumFractionDigits: int32 | null;
    minimumSignificantDigits: int32 | null;
    maximumSignificantDigits: int32 | null;
}

export class PluralRulesResolvedOptions {
    constructor(
        locale: string,
        type: string,
        minimumIntegerDigits: int32,
        minimumFractionDigits: int32,
        maximumFractionDigits: int32
    );
    readonly locale: string;
    readonly type: string;
    readonly minimumIntegerDigits: int32;
    readonly minimumFractionDigits: int32;
    readonly maximumFractionDigits: int32;
}

export class PluralRules {
    constructor(handle: NativePluralRules);
    select(value: float64): string;
    selectRange(start: float64, end: float64): string;
    resolvedOptions(): PluralRulesResolvedOptions;
}

export class RelativeTimeFormatOptions {
    constructor();
    localeMatcher: string | null;
    numeric: string | null;
    style: string | null;
}

export class RelativeTimeFormatResolvedOptions {
    constructor(locale: string, numeric: string, style: string);
    readonly locale: string;
    readonly numeric: string;
    readonly style: string;
}

export class RelativeTimeFormat {
    constructor(handle: NativeRelativeTimeFormat);
    format(value: float64, unit: string): string;
    formatToParts(value: float64, unit: string): IntlPart[];
    resolvedOptions(): RelativeTimeFormatResolvedOptions;
}

export class Duration {
    constructor();
    years: int64 | null;
    months: int64 | null;
    weeks: int64 | null;
    days: int64 | null;
    hours: int64 | null;
    minutes: int64 | null;
    seconds: int64 | null;
    milliseconds: int64 | null;
    microseconds: int64 | null;
    nanoseconds: int64 | null;
}

export class DurationFormatOptions {
    constructor();
    localeMatcher: string | null;
    numberingSystem: string | null;
    style: string | null;
    years: string | null;
    yearsDisplay: string | null;
    months: string | null;
    monthsDisplay: string | null;
    weeks: string | null;
    weeksDisplay: string | null;
    days: string | null;
    daysDisplay: string | null;
    hours: string | null;
    hoursDisplay: string | null;
    minutes: string | null;
    minutesDisplay: string | null;
    seconds: string | null;
    secondsDisplay: string | null;
    milliseconds: string | null;
    millisecondsDisplay: string | null;
    microseconds: string | null;
    microsecondsDisplay: string | null;
    nanoseconds: string | null;
    nanosecondsDisplay: string | null;
    fractionalDigits: int32 | null;
}

export class DurationFormat {
    constructor(handle: NativeDurationFormat);
    format(duration: Duration): string;
    formatToParts(duration: Duration): IntlPart[];
    resolvedOptions(): DurationFormatResolvedOptions;
}

export class DurationFormatResolvedOptions {
    constructor(locale: string, options: DurationFormatOptions);
    readonly locale: string;
    readonly numberingSystem: string;
    readonly style: string;
    readonly years: string;
    readonly yearsDisplay: string;
    readonly months: string;
    readonly monthsDisplay: string;
    readonly weeks: string;
    readonly weeksDisplay: string;
    readonly days: string;
    readonly daysDisplay: string;
    readonly hours: string;
    readonly hoursDisplay: string;
    readonly minutes: string;
    readonly minutesDisplay: string;
    readonly seconds: string;
    readonly secondsDisplay: string;
    readonly milliseconds: string;
    readonly millisecondsDisplay: string;
    readonly microseconds: string;
    readonly microsecondsDisplay: string;
    readonly nanoseconds: string;
    readonly nanosecondsDisplay: string;
    readonly fractionalDigits: int32 | null;
}

export class ListFormatOptions {
    constructor();
    localeMatcher: string | null;
    type: string | null;
    style: string | null;
}

export class ListFormatResolvedOptions {
    constructor(locale: string, type: string, style: string);
    readonly locale: string;
    readonly type: string;
    readonly style: string;
}

export class ListFormat {
    constructor(handle: NativeListFormat);
    format(items: Slice<string>): string;
    formatToParts(items: Slice<string>): IntlPart[];
    resolvedOptions(): ListFormatResolvedOptions;
}

export class SegmenterOptions {
    constructor();
    localeMatcher: string | null;
    granularity: string | null;
}

export class SegmentData {
    constructor(segment: string, index: uint32, isWordLike: boolean | null);
    readonly segment: string;
    readonly index: uint32;
    readonly isWordLike: boolean | null;
}

export class Segments {
    constructor(entries: owned<SegmentData[]>);
    containing(index: uint32): SegmentData | null;
    toArray(): SegmentData[];
}

export class SegmenterResolvedOptions {
    constructor(locale: string, granularity: string);
    readonly locale: string;
    readonly granularity: string;
}

export class Segmenter {
    constructor(handle: NativeSegmenter);
    segment(text: string): Segments;
    resolvedOptions(): SegmenterResolvedOptions;
}

export class DisplayNamesOptions {
    constructor(optionsType: string);
    readonly type: string;
    localeMatcher: string | null;
    style: string | null;
    fallback: string | null;
    languageDisplay: string | null;
}

export class DisplayNamesResolvedOptions {
    constructor(locale: string, style: string, type: string, fallback: string);
    readonly locale: string;
    readonly style: string;
    readonly type: string;
    readonly fallback: string;
}

export class DisplayNames {
    constructor(handle: NativeDisplayNames);
    of(code: string): string | null;
    resolvedOptions(): DisplayNamesResolvedOptions;
}

export class LocaleOptions {
    constructor();
    localeMatcher: string | null;
    calendar: string | null;
    collation: string | null;
    hourCycle: string | null;
    caseFirst: string | null;
    numeric: boolean | null;
    numberingSystem: string | null;
    language: string | null;
    script: string | null;
    region: string | null;
}

export class Locale {
    constructor(handle: NativeLocale);
    baseName(): string;
    language(): string;
    script(): string | null;
    region(): string | null;
    calendar(): string | null;
    collation(): string | null;
    hourCycle(): string | null;
    caseFirst(): string | null;
    numeric(): boolean | null;
    numberingSystem(): string | null;
    toString(): string;
    maximize(): Locale;
    minimize(): Locale;
}
```

```ts
// src/internal/intl.ts (internal handles, not exported from globals.ts)
export class NativeCollator {
    private constructor();
}
export class NativeDateTimeFormat {
    private constructor();
}
export class NativeNumberFormat {
    private constructor();
}
export class NativePluralRules {
    private constructor();
}
export class NativeRelativeTimeFormat {
    private constructor();
}
export class NativeDurationFormat {
    private constructor();
}
export class NativeListFormat {
    private constructor();
}
export class NativeSegmenter {
    private constructor();
}
export class NativeDisplayNames {
    private constructor();
}
export class NativeLocale {
    private constructor();
}
```

**Behavior.** The `Intl` factory methods construct the platform formatter or
locale object with a BCP 47 tag or list. A null option field means the platform
default. `supportedValuesOf` returns a new owned sorted list for `calendar`,
`collation`, `currency`, `numberingSystem`, `timeZone` or `unit`. Any other key
fails with `ERR_INVALID_ARG_VALUE`. `format` returns text. `formatToParts` and
`formatRangeToParts` return ordered owned parts. `DateTimeFormat` takes
milliseconds since the epoch to match `Date.getTime`. `formatRange` fails with
`ERR_INVALID_ARG_VALUE` for an invalid range. `PluralRules.select` and
`selectRange` return the platform category. `RelativeTimeFormat` accepts units
`year`, `quarter`, `month`, `week`, `day`, `hour`, `minute` and `second`. An
unknown unit fails with `ERR_INVALID_ARG_VALUE`. `ListFormat.format` joins a
read slice of texts. `Segmenter.segment` returns an owned `Segments` snapshot
built from its owned entries. `containing` finds the segment at a UTF-16 index
or null. `DisplayNames` requires type `language`, `region`, `script`,
`currency`, `calendar` or `dateTimeField`. `of` returns the localized name or
null. `Locale` parses and canonicalizes a tag. `maximize` and `minimize` return
new handles. Formatter handles are not closeable. They own platform state and
release with their owner. `IntlPart`, resolved option classes, `SegmentData`
and `Segments` are owned plain-data snapshots. Formatter and `Locale` handles
take typed internal handles from `src/internal/intl.ts` and are created through
the `Intl` factories.

**Ownership and errors.** Options classes are copied synchronously when passed
to a factory. No option object, slice or text is retained after the call.
Result handles own platform state. Returned arrays and part or segment values
are owned. No formatter calls program code. Invalid locale tags fail with
`Error` carrying the platform `RangeError` message. Invalid option values and
unknown keys or units fail with `ERR_INVALID_ARG_VALUE`. `ListFormat.format`
takes `Slice<string>` synchronously and never stores it. `Segments.toArray`
returns a new owned array, and `containing` returns a copied snapshot or null.

**JavaScript implementation.** `intl.mjs` calls the platform `Intl`
constructors and `Intl.supportedValuesOf`. It maps option fields to a closed
option request without dynamic values and rejects unknown field combinations
before calling. `intl.ts` checks literal option strings and units with
`ERR_INVALID_ARG_VALUE`. `intl.rules.json` records synchronous, non-reentrant,
program-thread, non-failing except documented validation, and no input
retention. The standard nested formatter classes (`Intl.Collator`,
`Intl.DateTimeFormat` and others) are exposed as `Intl.collator()`,
`Intl.dateTimeFormat()` and matching factories returning the named classes
`Collator`, `DateTimeFormat` and others because Tsonic has no nested classes.
Class names and behavior stay standard. Factory results wrap typed native
handles listed in `src/internal/intl.ts`. `Date.toLocale*` uses
`DateTimeFormat`.

`DurationFormat` uses the platform locale and unit display options. Omitted
parts are absent. At least one part must be present, all nonzero parts have
the same sign and each must be exactly representable as a safe integer.
Reject invalid parts and fractional digit counts outside 0 to 9 before
formatting. The resolved options snapshot requires every resolved string.

**Omissions.** The host exposes no `Intl.MessageFormat`. The full CLDR option matrix beyond the declared fields is not
offered. Unsupported option fields are absent rather than dynamically ignored.
No locale database enumeration beyond `supportedValuesOf`. `Locale` extension
fields beyond `LocaleOptions` are not exposed. Subclasses and
`Symbol.toStringTag` are omitted. `formatMatcher` and `roundingMode` fields are
forwarded to platforms that support them and rejected when unsupported.

**Tests.** `contract/cases/intl/collator-compare.ts`,
`date-format-parts.ts`, `date-format-range.ts`, `number-format-currency.ts`,
`number-format-notation.ts`, `plural-select.ts`, `relative-time.ts`, `duration-format.ts`, `duration-mixed-signs.ts`,
`list-format.ts`, `segmenter-words.ts`, `display-names.ts`,
`locale-maximize.ts`, `supported-values.ts`, `invalid-locale.ts`.
