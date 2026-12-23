# Scope

[Design](design.md)

Every exported declaration of `js:globals`. `globals.ts` passes on all of them.

## math.ts

    export class Math {
        static abs(x: float64): float64;
        static ceil(x: float64): float64;
        static floor(x: float64): float64;
        static trunc(x: float64): float64;
        static round(x: float64): float64;
        static sign(x: float64): float64;
        static sqrt(x: float64): float64;
        static cbrt(x: float64): float64;
        static hypot(x: float64, y: float64): float64;
        static min(x: float64, y: float64): float64;
        static max(x: float64, y: float64): float64;
        static pow(x: float64, y: float64): float64;
        static exp(x: float64): float64;
        static log(x: float64): float64;
        static log2(x: float64): float64;
        static log10(x: float64): float64;
        static sin(x: float64): float64;
        static cos(x: float64): float64;
        static tan(x: float64): float64;
        static asin(x: float64): float64;
        static acos(x: float64): float64;
        static atan(x: float64): float64;
        static atan2(y: float64, x: float64): float64;
        static sinh(x: float64): float64;
        static cosh(x: float64): float64;
        static tanh(x: float64): float64;
    }

## console.ts

    export class console {
        static log(text: string): void;
        static error(text: string): void;
    }

`log` writes the text and a line feed to the output, `error` to the output for errors.

## uri.ts

    export function encodeURIComponent(text: string): string;
    export function decodeURIComponent(text: string): string;

`encodeURIComponent` keeps `A-Z a-z 0-9 - _ . ! ~ * ' ( )`. `decodeURIComponent` throws an `Error` if `%` is not followed by two hexadecimal digits, or if the bytes are no UTF-8.

## date.ts

    export class Date {
        constructor(milliseconds: int64);
        static now(): int64;
        static parse(text: string): int64 | null;
        static UTC(year: int32, month: int32, day: int32, hours: int32, minutes: int32, seconds: int32, milliseconds: int32): int64 | null;
        getTime(): int64;
        getUTCFullYear(): int32;
        getUTCMonth(): int32;
        getUTCDate(): int32;
        getUTCDay(): int32;
        getUTCHours(): int32;
        getUTCMinutes(): int32;
        getUTCSeconds(): int32;
        getUTCMilliseconds(): int32;
        toISOString(): string;
    }

As in JavaScript, months are 0 to 11 and the days of the week 0 to 6 from Sunday. `UTC` gives `null` for a date or time that does not exist; nothing is carried over. The constructor throws an `Error` for a number outside of the limits.

## json.ts

    export class JSON {
        static parse(text: string): JsonValue | JsonIssue;
        static stringify(value: JsonValue): string;
    }

## json/value.ts

    export class Span { readonly start: uint32; readonly end: uint32; }
    export class JsonNull { readonly span: Span | null; }
    export class JsonBoolean { readonly value: boolean; readonly span: Span | null; }
    export class JsonString { readonly value: string; readonly span: Span | null; }
    export class JsonNumber { readonly text: string; readonly span: Span | null; }
    export class JsonArray { items: JsonValue[]; readonly span: Span | null; }
    export class JsonMember { value: JsonValue; readonly key: Span | null; }
    export class JsonObject { members: Map<string, JsonMember>; readonly span: Span | null; }
    export type JsonValue = JsonNull | JsonBoolean | JsonString | JsonNumber | JsonArray | JsonObject;
    export class JsonIssue { readonly code: string; readonly span: Span; readonly related: Span | null; }

`Span` is an `ImplicitlyCopyable` class. Each constructor takes the fields in this order, and takes over a text, a list, a map and a value (`owned`). The one of `JsonNumber` is private: `JsonNumber.from(text, span): JsonNumber | null` checks the grammar, and `JsonNumber.of(value: float64): JsonNumber | null` gives `null` for a number that is not finite. `toFloat64(): float64 | null` and `toInt64(): int64 | null` give the number.

## regexp.ts

    export class RegExp {
        constructor(pattern: string, flags: string);
        static check(pattern: string, flags: string): PatternIssue | null;
        test(text: string): boolean;
        find(text: string, from: Position): Match | null;
        replace(text: string, by: string): string;
        replaceAll(text: string, by: string): string;
    }
    export class Range { readonly start: Position; readonly end: Position; }
    export class Match {
        readonly range: Range;
        readonly groupCount: uint32;
        group(index: uint32): Range | null;
        named(name: string): Range | null;
    }
    export class PatternIssue { readonly reason: string; readonly offset: uint32; readonly inFlags: boolean; }

`replace` changes the first match, `replaceAll` all of them. The constructor throws an `Error` with the reason and the offset for a wrong pattern. `Range` is an `ImplicitlyCopyable` class. Group 0 is the whole match, and `groupCount` counts it. `by` is a plain text; `$` has no meaning in it.
