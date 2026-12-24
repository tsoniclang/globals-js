## js:globals

### Fetch, bodies, headers and requests

```ts
export class HeaderPair {
    constructor(name: string, value: string);
    readonly name: string;
    readonly value: string;
}

export class HeaderEntry {
    private constructor();
    readonly name: string;
    readonly value: string;
}

export class Headers {
    constructor();
    constructor(pairs: Slice<HeaderPair>);
    constructor(init: Headers);
    append(name: string, value: string): void;
    set(name: string, value: string): void;
    get(name: string): string | null;
    getSetCookie(): string[];
    has(name: string): boolean;
    delete(name: string): void;
    entries(): HeaderEntry[];
    keys(): string[];
    values(): string[];
    count(): uint32;
    forEach(callback: (entry: HeaderEntry) => void): void;
}

export class Blob {
    constructor(data: Slice<uint8>, mediaType: string);
    constructor(text: string, mediaType: string);
    size(): int64;
    type(): string;
    bytes(): Task<uint8[]>;
    text(): Task<string>;
    stream(): ReadableStream;
    slice(start: int64): Blob;
    slice(start: int64, end: int64): Blob;
    slice(start: int64, end: int64, mediaType: string): Blob;
}

export class File {
    constructor(data: Slice<uint8>, name: string, mediaType: string, lastModified: int64);
    name(): string;
    lastModified(): int64;
    size(): int64;
    type(): string;
    bytes(): Task<uint8[]>;
    text(): Task<string>;
    stream(): ReadableStream;
    slice(start: int64): Blob;
    slice(start: int64, end: int64): Blob;
    slice(start: int64, end: int64, mediaType: string): Blob;
    blob(): Blob;
}

export class FormDataEntry {
    private constructor();
    readonly name: string;
    readonly text: string | null;
    readonly bytes: uint8[] | null;
    readonly fileName: string | null;
}

export class FormData {
    constructor();
    append(name: string, value: string): void;
    appendBytes(name: string, value: Slice<uint8>, fileName: string): void;
    set(name: string, value: string): void;
    setBytes(name: string, value: Slice<uint8>, fileName: string): void;
    get(name: string): string | null;
    getBytes(name: string): uint8[] | null;
    getAll(name: string): string[];
    has(name: string): boolean;
    delete(name: string): void;
    entries(): FormDataEntry[];
    count(): uint32;
    forEach(callback: (entry: FormDataEntry) => void): void;
}

export class RequestRedirect {
    private constructor();
    static follow(): RequestRedirect;
    static error(): RequestRedirect;
    static manual(): RequestRedirect;
}

export class RequestMode {
    private constructor();
    static cors(): RequestMode;
    static noCors(): RequestMode;
    static sameOrigin(): RequestMode;
    static navigate(): RequestMode;
}

export class RequestCredentials {
    private constructor();
    static omit(): RequestCredentials;
    static sameOrigin(): RequestCredentials;
    static include(): RequestCredentials;
}

export class RequestCache {
    private constructor();
    static defaultCache(): RequestCache;
    static noStore(): RequestCache;
    static reload(): RequestCache;
    static noCache(): RequestCache;
    static forceCache(): RequestCache;
    static onlyIfCached(): RequestCache;
}

export class ReferrerPolicy {
    private constructor();
    static empty(): ReferrerPolicy;
    static noReferrer(): ReferrerPolicy;
    static noReferrerWhenDowngrade(): ReferrerPolicy;
    static sameOrigin(): ReferrerPolicy;
    static origin(): ReferrerPolicy;
    static strictOrigin(): ReferrerPolicy;
    static originWhenCrossOrigin(): ReferrerPolicy;
    static strictOriginWhenCrossOrigin(): ReferrerPolicy;
    static unsafeUrl(): ReferrerPolicy;
}

export class RequestInit {
    constructor();
    method: string | null;
    headers: Headers | null;
    bodyText: string | null;
    bodyBytes: uint8[] | null;
    bodyStream: ReadableStream | null;
    formData: FormData | null;
    blob: Blob | null;
    redirect: RequestRedirect | null;
    mode: RequestMode | null;
    credentials: RequestCredentials | null;
    cache: RequestCache | null;
    integrity: string | null;
    keepalive: boolean | null;
    signal: AbortSignal | null;
    referrer: string | null;
    referrerPolicy: ReferrerPolicy | null;
    duplex: string | null;
    priority: string | null;
}

export class Request {
    constructor(input: string, init: RequestInit | null);
    constructor(input: URL, init: RequestInit | null);
    constructor(input: Request, init: RequestInit | null);
    url(): string;
    method(): string;
    headers(): Headers;
    redirect(): RequestRedirect;
    mode(): RequestMode;
    credentials(): RequestCredentials;
    cache(): RequestCache;
    integrity(): string;
    keepalive(): boolean;
    destination(): string;
    referrer(): string;
    referrerPolicy(): ReferrerPolicy;
    signal(): AbortSignal;
    bodyUsed(): boolean;
    body(): ReadableStream | null;
    bytes(): Task<uint8[]>;
    text(): Task<string>;
    blob(): Task<Blob>;
    formData(): Task<FormData>;
    clone(): Request;
}

export class ResponseInit {
    constructor();
    status: int32 | null;
    statusText: string | null;
    headers: Headers | null;
}

export class Response {
    constructor(body: Slice<uint8>, init: ResponseInit | null);
    constructor(bodyText: string, init: ResponseInit | null);
    constructor(body: owned<ReadableStream>, init: ResponseInit | null);
    constructor();
    static redirect(url: string, status: int32): Response;
    static error(): Response;
    status(): int32;
    statusText(): string;
    ok(): boolean;
    headers(): Headers;
    url(): string;
    redirected(): boolean;
    type(): string;
    bodyUsed(): boolean;
    body(): ReadableStream | null;
    bytes(): Task<uint8[]>;
    text(): Task<string>;
    blob(): Task<Blob>;
    formData(): Task<FormData>;
    clone(): Response;
    readChunk(): Task<uint8[] | null>;
    cancelBody(): void;
}

export function fetch(input: string): Task<Response>;
export function fetch(input: string, init: owned<RequestInit>): Task<Response>;
export function fetch(input: URL): Task<Response>;
export function fetch(input: URL, init: owned<RequestInit>): Task<Response>;
export function fetch(input: Request): Task<Response>;
export function fetch(input: Request, init: owned<RequestInit>): Task<Response>;
```

`ReadableStream` is declared in `streams.md`; `AbortSignal` in `abort.md`.

**Behavior.** `fetch` uses the platform JavaScript network operation and
returns when headers are available. Body operations consume the body once; a
second read fails with `Error` prefix `ERR_BODY_USED`. `body()` returns the
concrete response/request byte stream; `readChunk()` returns owned bytes or
null only at EOF; calling another consumer after `body()`/`readChunk()` starts
fails with `ERR_BODY_USED`; `cancelBody()` cancels the body and makes later
reads fail. `Response` status defaults to 200 when `status` is null; a status
outside 200-599 or a non-empty body with a null-body status (204, 205, 304)
fails with `ERR_INVALID_ARG_VALUE`; no body is allowed for those statuses.
`Headers` names are case-insensitive in lookup and normalized by the platform;
invalid names or forbidden value characters fail with `ERR_INVALID_ARG_VALUE`;
`getSetCookie` returns set-cookie values in order. `Blob.slice` and
`File.slice` use standard relative offsets: a negative start or end counts from
the end, a still-negative offset clamps to zero, an end past size clamps to
size, and end before start gives an empty Blob; `File.slice` returns a `Blob`
as the standard does; `File.blob()` returns a Blob copy with the same bytes and
media type.
`FormData` keeps insertion order and file names for byte entries;
`appendBytes`/`setBytes` copy slices immediately. `RequestInit` accepts at most
one of `bodyText`, `bodyBytes`, `bodyStream`, `formData`, `blob`; more than one
fails with `ERR_INVALID_ARG_VALUE`. `Request`/`Response` clone as the platform
does; clone after a body is consumed fails with `ERR_BODY_USED`. An aborted
`RequestInit.signal` fails the fetch task with `Error` message beginning
`AbortError`. If the platform has no global `fetch`, the returned task fails
with `Error` prefix `ERR_NOT_SUPPORTED`.

**Ownership and errors.** A fetch call never throws synchronously; every
network, DNS, TLS, abort, redirect, decoding and invalid-input error is a task
failure. Constructors and synchronous methods throw `Error` with the listed
code prefix. Byte inputs to synchronous constructors/methods are
`Slice<uint8>` copied during the call; `RequestInit.bodyBytes` is a stored
`uint8[] | null` and `fetch` takes `owned<RequestInit>` so no init loan or
array crosses the await. `Response`/`Request` results are owned `uint8[]`;
`body()` returns a concrete `ReadableStream` handle; dropping a response
does not add a finalizer, and explicit `cancelBody()`/`ReadableStream.cancel()`
release the platform body. A `ReadableStream` passed as a request init stream
or response body is locked/consumed by the platform body and must not be used
through the original wrapper afterward. `Headers`, `Blob`, `File`, `FormData`, `Request`
and `Response` are handles without a close duty except the response/request
body cancellation operations above. `Blob.bytes`/`text` results are owned
copies.

**JavaScript implementation.** `fetch.mjs` calls global `fetch`, `Headers`, `Request`,
`Response`, `Blob`, `File`, `FormData` and platform body streams by their
standard names only inside the wrapper. `fetch.rules.json` marks fetch and
body reads asynchronous, failing, program-thread, keeping owned byte inputs
only for the task lifetime, calling no program callbacks, and releasing the
platform body on cancel. `Blob.stream`, `File.stream` and `Response.body` wrap
the platform byte stream in the `streams.ts` handle without a second stream
implementation. The target converts tasks to and from Promises under design section 8.

**Omissions.** `Response.json`, `Request.json` and `Response.arrayBuffer`/
`Request.arrayBuffer`/`Blob.arrayBuffer` are omitted: JSON is not in the
language and no `ArrayBuffer` type is exposed; use `bytes()`/`text()` and
`FormData`. `FormData` from an HTML form is absent. `Request.mode.navigate` is
available in the enum but platforms enforce navigation rules; no browser-only
policy behavior is added. `Headers` record init from an open map is omitted;
use pairs or another `Headers`. Body streaming is concrete through
`body()`/`bodyStream`, with no `DuplexLike` abstraction; conversion between
this web `ReadableStream` and `node:stream.Readable` is a parent integration
decision. Subclassing fetch classes is omitted. `navigator.sendBeacon`,
`XMLHttpRequest` and `window.fetch` are absent.

**Tests.** `contract/cases/fetch/get-text.ts`, `post-bytes.ts`,
`headers-case-insensitive.ts`, `headers-set-cookie.ts`, `redirect-manual.ts`,
`body-used-twice.ts`, `abort-before-response.ts`, `abort-mid-body.ts`,
`invalid-status.ts`, `blob-slice.ts`, `file-metadata.ts`,
`form-data-entries.ts`, `response-clone.ts`, `request-clone.ts`,
`response-body-stream.ts`, `request-body-stream.ts`,
`response-cancel-body.ts`.


### Response lifetime

The local cancellation guard starts with the request. On success, ownership
moves into the live response and then to any transferred body reader. Never
abort merely because the headers arrived. Closing while waiting aborts the
work. Finishing or explicitly cancelling the body releases its resources.
If a response is cloned, cancelling one reader leaves the other readable.
Test delayed bytes after headers, close before headers, a pending read during
close and release after the last reader. See [Fetch cancellation](https://developer.mozilla.org/en-US/docs/Web/API/Fetch_API/Using_Fetch#canceling_a_request).
