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
        static acosh(x: float64): float64;
        static asinh(x: float64): float64;
        static atanh(x: float64): float64;
        static clz32(x: int32): int32;
        static expm1(x: float64): float64;
        static fround(x: float64): float64;
        static imul(x: int32, y: int32): int32;
        static log1p(x: float64): float64;
        static random(): float64;
    }

    export class Number {
        static isFinite(value: float64): boolean;
        static isInteger(value: float64): boolean;
        static isNaN(value: float64): boolean;
        static isSafeInteger(value: float64): boolean;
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

## clone.ts

    export function structuredClone<T extends Copyable>(value: T): T;

## core.ts

    export function encodeURI(text: string): string;
    export function decodeURI(text: string): string;
    export function escape(text: string): string;
    export function unescape(text: string): string;
    export function atob(data: string): string;
    export function btoa(data: string): string;
    export function parseFloat(text: string): float64 | null;
    export function parseInt(text: string): int64 | null;
    export function parseInt(text: string, radix: int32): int64 | null;
    export function isNaN(value: float64): boolean;
    export function isFinite(value: float64): boolean;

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


## Regular expressions

None. They belong to the language ([design](design.md), section 4).
