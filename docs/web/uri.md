## js:globals

### URI, base64 and numeric global functions

`src/uri.ts` owns `encodeURIComponent` and `decodeURIComponent`. See [scope](../scope.md) for their declarations.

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
nothing is retained and no function calls program code. `decodeURI` and `decodeURIComponent` reject malformed escapes.
Legacy `unescape` leaves unrecognized escapes literal. A valid surrogate
pair produces one scalar. An isolated surrogate fails with `URI malformed`
because Tsonic text contains only scalar values.
`atob`/`btoa` fail with the documented character error; `parseInt`
fails only with `ERR_OUT_OF_RANGE` for an in-range radix that overflows
`int64`. For larger parsed numbers use `parseFloat`.

**JavaScript implementation.** `core.mjs` calls the platform globals `encodeURI`,
`decodeURI`, `escape`, `unescape`, `atob`, `btoa` and `parseFloat`
and converts the platform results to the typed results above. `core.rules.json`
marks the calls non-reentrant, thread program, no input retention, and failing
only for the documented invalid inputs. `encodeURIComponent`,
`decodeURIComponent`, `isNaN` and `isFinite` are Tsonic functions.

`core.ts` implements `parseInt`. It skips ECMAScript leading whitespace
and line terminators, including U+FEFF and excluding U+0085. It consumes
a sign, the optional hexadecimal prefix for radix 0 or 16 and the longest
valid digit prefix. A checked unsigned magnitude accounts for the extra
negative value of `int64` and avoids rounding through JavaScript Number.

**Omissions.** `eval`, `Function`, `globalThis`, `window` and `self` are
omitted as dynamic-code or global-reflection surfaces. Separate
`TypeError`/`RangeError` classes are omitted; failures are `Error` with text.
Deprecated `uneval` is omitted. Base64url is not promised through
`atob`/`btoa`; callers handle URL-safe alphabets explicitly.

**Installed clients.** `contract/cases/core` contains `host-conversions.ts`.
`contract/cases/uri` contains `decode.ts`, `encode.ts`.

**Required checks.** encode uri reserved, decode uri reserved, invalid uri
escape, escape legacy, base64 round trip, base64 invalid, parse float prefix,
parse int radix, parse int overflow, is nan finite, isolated surrogates, paired
surrogates, leading BOM and NEL.
