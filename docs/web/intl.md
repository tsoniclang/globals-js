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
    private constructor();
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
    private constructor();
    readonly locale: string;
    readonly usage: string;
    readonly sensitivity: string;
    readonly ignorePunctuation: boolean;
    readonly collation: string;
    readonly numeric: boolean;
    readonly caseFirst: string;
}

export class Collator {
    private constructor();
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
    private constructor();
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
    private constructor();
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
    private constructor();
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
    private constructor();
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
    private constructor();
    readonly locale: string;
    readonly type: string;
    readonly minimumIntegerDigits: int32;
    readonly minimumFractionDigits: int32;
    readonly maximumFractionDigits: int32;
}

export class PluralRules {
    private constructor();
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
    private constructor();
    readonly locale: string;
    readonly numeric: string;
    readonly style: string;
}

export class RelativeTimeFormat {
    private constructor();
    format(value: float64, unit: string): string;
    formatToParts(value: float64, unit: string): IntlPart[];
    resolvedOptions(): RelativeTimeFormatResolvedOptions;
}

export class ListFormatOptions {
    constructor();
    localeMatcher: string | null;
    type: string | null;
    style: string | null;
}

export class ListFormatResolvedOptions {
    private constructor();
    readonly locale: string;
    readonly type: string;
    readonly style: string;
}

export class ListFormat {
    private constructor();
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
    private constructor();
    readonly segment: string;
    readonly index: uint32;
    readonly isWordLike: boolean | null;
}

export class Segments {
    private constructor();
    containing(index: uint32): SegmentData | null;
    toArray(): SegmentData[];
}

export class SegmenterResolvedOptions {
    private constructor();
    readonly locale: string;
    readonly granularity: string;
}

export class Segmenter {
    private constructor();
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
    private constructor();
    readonly locale: string;
    readonly style: string;
    readonly type: string;
    readonly fallback: string;
}

export class DisplayNames {
    private constructor();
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
    private constructor();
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

**Behavior.** The `Intl` factory methods construct the platform formatter or
locale object with a BCP 47 tag or list; a null option field means the platform
default. `supportedValuesOf` returns a new owned sorted list for `calendar`,
`collation`, `currency`, `numberingSystem`, `timeZone` or `unit`; any other key
fails with `ERR_INVALID_ARG_VALUE`. `format` returns text; `formatToParts` and
`formatRangeToParts` return ordered owned parts. `DateTimeFormat` takes
milliseconds since the epoch to match `Date.getTime`. `formatRange` fails with
`ERR_INVALID_ARG_VALUE` for an invalid range. `PluralRules.select` and
`selectRange` return the platform category. `RelativeTimeFormat` accepts units
`year`, `quarter`, `month`, `week`, `day`, `hour`, `minute`, `second`; an
unknown unit fails with `ERR_INVALID_ARG_VALUE`. `ListFormat.format` joins a
read slice of texts. `Segmenter.segment` returns an owned segment snapshot;
`containing` finds the segment at a UTF-16 index or null. `DisplayNames`
requires type `language`, `region`, `script`, `currency`, `calendar` or
`dateTimeField`; `of` returns the localized name or null. `Locale` parses and
canonicalizes a tag; `maximize` and `minimize` return new handles. Formatter
handles are not closeable; they own platform state and release with their
owner.

**Ownership and errors.** Options classes are copied synchronously when passed
to a factory; no option object, slice or text is retained after the call.
Result handles own platform state; returned arrays and part/segment values are
owned. No formatter calls program code. Invalid locale tags fail with `Error`
carrying the platform `RangeError` message; invalid option values and unknown
keys/units fail with `ERR_INVALID_ARG_VALUE`. `ListFormat.format` takes
`Slice<string>` only synchronously and never stores it.

**JavaScript implementation.** `intl.mjs` calls the platform `Intl` constructors and
`Intl.supportedValuesOf`; it maps option fields to a closed option request
without dynamic values and rejects unknown field combinations before calling.
`intl.rules.json` records synchronous, non-reentrant, program-thread,
non-failing except documented validation, and no input retention. The standard
nested formatter classes (`Intl.Collator`, `Intl.DateTimeFormat`, etc.) are
exposed as `Intl.collator()`, `Intl.dateTimeFormat()` factories returning the
named classes `Collator`, `DateTimeFormat` etc., because Tsonic has no nested
classes; class names and behavior stay standard. `Date.toLocale*` uses
`DateTimeFormat`.

**Omissions.** Stage-3 proposals such as `Intl.DurationFormat` and
`Intl.MessageFormat` are omitted until every target platform has a stable
implementation. The full CLDR option matrix beyond the declared fields is not
offered; unsupported option fields are absent rather than dynamically ignored.
No locale database enumeration beyond `supportedValuesOf`. `Locale` extension
fields beyond `LocaleOptions` are not exposed. Subclasses and
`Symbol.toStringTag` are omitted. `formatMatcher` and `roundingMode` fields are
forwarded to platforms that support them and rejected when unsupported.

**Tests.** `contract/cases/intl/collator-compare.ts`,
`date-format-parts.ts`, `date-format-range.ts`, `number-format-currency.ts`,
`number-format-notation.ts`, `plural-select.ts`, `relative-time.ts`,
`list-format.ts`, `segmenter-words.ts`, `display-names.ts`,
`locale-maximize.ts`, `supported-values.ts`, `invalid-locale.ts`.
