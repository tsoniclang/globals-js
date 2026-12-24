## js:globals

### URLs and query parameters

```ts
export class URL {
    constructor(input: string);
    constructor(input: string, base: string);
    static canParse(input: string): boolean;
    static canParse(input: string, base: string): boolean;
    static parse(input: string): URL | null;
    static parse(input: string, base: string): URL | null;
    href(): string;
    setHref(value: string): void;
    origin(): string;
    protocol(): string;
    setProtocol(value: string): void;
    username(): string;
    setUsername(value: string): void;
    password(): string;
    setPassword(value: string): void;
    host(): string;
    setHost(value: string): void;
    hostname(): string;
    setHostname(value: string): void;
    port(): string;
    setPort(value: string): void;
    pathname(): string;
    setPathname(value: string): void;
    search(): string;
    setSearch(value: string): void;
    searchParams(): URLSearchParams;
    hash(): string;
    setHash(value: string): void;
    toString(): string;
    toJSON(): string;
}

export class URLSearchParamsEntry {
    private constructor();
    readonly name: string;
    readonly value: string;
}

export class URLSearchParams {
    constructor();
    constructor(init: string);
    constructor(init: Slice<URLSearchParamsEntry>);
    append(name: string, value: string): void;
    delete(name: string): void;
    get(name: string): string | null;
    getAll(name: string): string[];
    has(name: string): boolean;
    set(name: string, value: string): void;
    sort(): void;
    size(): uint32;
    entries(): URLSearchParamsEntry[];
    keys(): string[];
    values(): string[];
    toString(): string;
    forEach(callback: (entry: URLSearchParamsEntry) => void): void;
}
```

**Behavior.** `URL` and `URLSearchParams` follow the WHATWG URL rules of the
platform. The `URL` constructor fails with `Error` prefix `ERR_INVALID_URL` for
unparseable input or a missing base. `canParse` and `parse` return false or
null instead of failing. Getters read the current native value; setters
validate and update it immediately. `searchParams()` returns a live handle:
changes through it update the URL query, and changes through `search` or
`href` update it. `URLSearchParams` with no input is empty; text input may have
a leading `?`; `Slice<URLSearchParamsEntry>` is copied synchronously in order.
`URLSearchParams` never fails for malformed query text; it parses what it can.
`sort()` uses UTF-16 code-unit order as the platform does. `URL.toJSON` is the
standard string-returning method, not a JSON encoder.

**Ownership and errors.** `URL` and `URLSearchParams` are handles with no close
duty. The handle returned by `searchParams()` names the URL's live parameter
object; it must not be stored past the URL or treated as an independent copy.
`URLSearchParamsEntry` values and all result arrays/texts are owned copies.
No bytes are retained. Constructor validation and setters fail with `Error`
prefix `ERR_INVALID_URL`; array accessors do not fail.

**JavaScript implementation.** `url.mjs` calls global `URL` and `URLSearchParams`, maps
properties to getters and setters, and copies entries into owned values.
`url.rules.json` marks constructors and setters failing for invalid input,
queries non-failing, thread program, and no input retention.

**Omissions.** `URLPattern` is omitted as a routing API not present on every
target and not needed by current programs. `URL.createObjectURL` and
`revokeObjectURL` belong to `Blob`/object URL ownership and are left to the
`node:url`/`node:buffer` modules of `node-js`; they are not duplicated here.
Protocol registration is not offered.

**Tests.** `contract/cases/url/parse-absolute.ts`, `parse-relative-base.ts`,
`invalid-url.ts`, `can-parse.ts`, `href-components.ts`,
`search-params-live.ts`, `search-params-sort.ts`,
`search-params-entries.ts`.
