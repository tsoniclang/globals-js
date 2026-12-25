## js:globals

### URI, base64 and numeric global functions

`encodeURIComponent` and `decodeURIComponent` keep their existing declarations
and behavior from `docs/scope.md`; they are not repeated here.

```ts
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
```

**Behavior.** `encodeURI` and `decodeURI` follow JavaScript URI rules:
`encodeURI` leaves unreserved characters and `; , / ? : @ & = + $ #`
unchanged; `decodeURI` decodes percent escapes except those standing for those
reserved characters. Malformed escapes or invalid UTF-8 throw `Error` exactly
as `decodeURIComponent` already does. `escape` and `unescape` implement the
legacy UTF-16 escaping rules; they are included because Node exposes the
names, and new code should use the URI functions. `atob` decodes forgiving
base64 (platform whitespace handling) to Latin-1 text; `btoa` encodes a
Latin-1 text to base64. Invalid alphabet or a character above 0xFF fails with
`Error` prefix `ERR_INVALID_CHARACTER`. `parseFloat` reads the longest leading
decimal or infinity form (no hexadecimal) and returns `null` when the text
yields `NaN`; leading whitespace is accepted, and a correctly spelled overflow
yields an infinity. `parseInt` reads a signed
integer in radix 0 (auto-detect `0x`) or radix 2-36; no leading digits or an
invalid radix (negative, 1, or above 36) returns `null`; a valid radix whose
digits overflow `int64` fails with `ERR_OUT_OF_RANGE`. `isNaN` is true only for `NaN`; `isFinite` is false
for `NaN` and both infinities.

**Ownership and errors.** Inputs and results are owned scalars or texts;
nothing is retained and no function calls program code. `encodeURI`,
`decodeURI`, `escape` and `unescape` throw ordinary `Error` for invalid
escapes; `atob`/`btoa` fail with the documented character error; `parseInt`
fails only with `ERR_OUT_OF_RANGE` for an in-range radix that overflows
`int64`. For larger parsed numbers use `parseFloat`.

**JavaScript implementation.** `core.mjs` calls the platform globals `encodeURI`,
`decodeURI`, `escape`, `unescape`, `atob`, `btoa`, `parseFloat` and `parseInt`
and converts the platform results to the typed results above. `core.rules.json`
marks the calls non-reentrant, thread program, no input retention, and failing
only for the documented invalid inputs. `encodeURIComponent`,
`decodeURIComponent`, `isNaN` and `isFinite` stay in Tsonic.

**Omissions.** `eval`, `Function`, `globalThis`, `window` and `self` are
omitted as dynamic-code or global-reflection surfaces. Separate
`TypeError`/`RangeError` classes are omitted; failures are `Error` with text.
Deprecated `uneval` is omitted. Base64url is not promised through
`atob`/`btoa`; callers handle URL-safe alphabets explicitly.

**Tests.** `contract/cases/core/encode-uri-reserved.ts`,
`decode-uri-reserved.ts`, `invalid-uri-escape.ts`, `escape-legacy.ts`,
`base64-round-trip.ts`, `base64-invalid.ts`, `parse-float-prefix.ts`,
`parse-int-radix.ts`, `parse-int-overflow.ts`, `is-nan-finite.ts`.
