## js:globals

### Web streams

Concrete byte-oriented web stream globals. Chunks are `uint8[]`; there are no
generic or untyped chunk streams and no `DuplexLike` wrapper. `node:stream`
wrappers remain in `node-js`; conversion between these web globals and
`node:stream` is a parent integration decision.

```ts
export class StreamStrategy {
    constructor(highWaterMark: int64);
    readonly highWaterMark: int64;
}

export class ReadableStreamDefaultController {
    private constructor();
    enqueue(chunk: owned<uint8[]>): void;
    close(): void;
    error(message: string): void;
    desiredSize(): int64 | null;
}

export class ReadableStreamSource {
    private constructor();
    static start(start: owned<(controller: ReadableStreamDefaultController) => Task<void>>): ReadableStreamSource;
    static pull(pull: owned<(controller: ReadableStreamDefaultController) => Task<void>>): ReadableStreamSource;
    static cancel(cancel: owned<(reason: string) => Task<void>>): ReadableStreamSource;
    static startPull(start: owned<(controller: ReadableStreamDefaultController) => Task<void>>, pull: owned<(controller: ReadableStreamDefaultController) => Task<void>>): ReadableStreamSource;
    static startCancel(start: owned<(controller: ReadableStreamDefaultController) => Task<void>>, cancel: owned<(reason: string) => Task<void>>): ReadableStreamSource;
    static pullCancel(pull: owned<(controller: ReadableStreamDefaultController) => Task<void>>, cancel: owned<(reason: string) => Task<void>>): ReadableStreamSource;
    static startPullCancel(start: owned<(controller: ReadableStreamDefaultController) => Task<void>>, pull: owned<(controller: ReadableStreamDefaultController) => Task<void>>, cancel: owned<(reason: string) => Task<void>>): ReadableStreamSource;
}

export class ReadableStreamReadResult {
    private constructor();
    done(): boolean;
    value(): uint8[] | null;
}

export class ReadableStreamDefaultReader {
    private constructor();
    read(): Task<ReadableStreamReadResult>;
    cancel(reason: string): Task<void>;
    releaseLock(): void;
    closed(): Task<void>;
}

export class ReadableStream {
    constructor();
    constructor(source: owned<ReadableStreamSource>);
    constructor(source: owned<ReadableStreamSource>, strategy: StreamStrategy);
    static fromBytes(data: owned<uint8[]>): ReadableStream;
    getReader(): ReadableStreamDefaultReader;
    locked(): boolean;
    cancel(reason: string): Task<void>;
    pipeTo(destination: WritableStream): Task<void>;
    pipeThrough(transform: TransformStream): ReadableStream;
    tee(): ReadableStream[];
}

export class WritableStreamDefaultController {
    private constructor();
    error(message: string): void;
    signal(): AbortSignal;
}

export class WritableStreamSink {
    private constructor();
    static write(write: owned<(chunk: owned<uint8[]>, controller: WritableStreamDefaultController) => Task<void>>): WritableStreamSink;
    static close(close: owned<() => Task<void>>): WritableStreamSink;
    static abort(abort: owned<(reason: string) => Task<void>>): WritableStreamSink;
    static writeClose(write: owned<(chunk: owned<uint8[]>, controller: WritableStreamDefaultController) => Task<void>>, close: owned<() => Task<void>>): WritableStreamSink;
    static writeAbort(write: owned<(chunk: owned<uint8[]>, controller: WritableStreamDefaultController) => Task<void>>, abort: owned<(reason: string) => Task<void>>): WritableStreamSink;
    static closeAbort(close: owned<() => Task<void>>, abort: owned<(reason: string) => Task<void>>): WritableStreamSink;
    static writeCloseAbort(write: owned<(chunk: owned<uint8[]>, controller: WritableStreamDefaultController) => Task<void>>, close: owned<() => Task<void>>, abort: owned<(reason: string) => Task<void>>): WritableStreamSink;
}

export class WritableStreamDefaultWriter {
    private constructor();
    write(chunk: owned<uint8[]>): Task<void>;
    close(): Task<void>;
    abort(reason: string): Task<void>;
    releaseLock(): void;
    closed(): Task<void>;
    ready(): Task<void>;
    desiredSize(): int64 | null;
}

export class WritableStream {
    constructor();
    constructor(sink: owned<WritableStreamSink>);
    constructor(sink: owned<WritableStreamSink>, strategy: StreamStrategy);
    getWriter(): WritableStreamDefaultWriter;
    locked(): boolean;
    abort(reason: string): Task<void>;
    close(): Task<void>;
}

export class TransformStreamDefaultController {
    private constructor();
    enqueue(chunk: owned<uint8[]>): void;
    terminate(): void;
    error(message: string): void;
    desiredSize(): int64 | null;
}

export class TransformStreamTransformer {
    private constructor();
    static start(start: owned<(controller: TransformStreamDefaultController) => Task<void>>): TransformStreamTransformer;
    static transform(transform: owned<(chunk: owned<uint8[]>, controller: TransformStreamDefaultController) => Task<void>>): TransformStreamTransformer;
    static flush(flush: owned<(controller: TransformStreamDefaultController) => Task<void>>): TransformStreamTransformer;
    static startTransform(start: owned<(controller: TransformStreamDefaultController) => Task<void>>, transform: owned<(chunk: owned<uint8[]>, controller: TransformStreamDefaultController) => Task<void>>): TransformStreamTransformer;
    static startFlush(start: owned<(controller: TransformStreamDefaultController) => Task<void>>, flush: owned<(controller: TransformStreamDefaultController) => Task<void>>): TransformStreamTransformer;
    static transformFlush(transform: owned<(chunk: owned<uint8[]>, controller: TransformStreamDefaultController) => Task<void>>, flush: owned<(controller: TransformStreamDefaultController) => Task<void>>): TransformStreamTransformer;
    static startTransformFlush(start: owned<(controller: TransformStreamDefaultController) => Task<void>>, transform: owned<(chunk: owned<uint8[]>, controller: TransformStreamDefaultController) => Task<void>>, flush: owned<(controller: TransformStreamDefaultController) => Task<void>>): TransformStreamTransformer;
}

export class TransformStream {
    constructor();
    constructor(transformer: owned<TransformStreamTransformer>);
    constructor(transformer: owned<TransformStreamTransformer>, writableStrategy: StreamStrategy, readableStrategy: StreamStrategy);
    readable(): ReadableStream;
    writable(): WritableStream;
}

export class CompressionFormat {
    private constructor();
    static gzip(): CompressionFormat;
    static deflate(): CompressionFormat;
    static deflateRaw(): CompressionFormat;
}

export class CompressionStream {
    constructor(format: CompressionFormat);
    readable(): ReadableStream;
    writable(): WritableStream;
}

export class DecompressionStream {
    constructor(format: CompressionFormat);
    readable(): ReadableStream;
    writable(): WritableStream;
}
```

**Behavior.** These wrappers follow the platform WHATWG byte-stream rules.
A `ReadableStream` is read through one `getReader()` at a time;
`ReadableStreamDefaultReader.read()` resolves with a result whose `done()` is
true at EOF and whose `value()` is an owned byte copy for a chunk; `releaseLock`
unlocks without closing; `cancel(reason)` cancels and waits. `locked()` reports
a held reader/writer. `tee()` returns two byte streams. `pipeTo` writes every
chunk to the destination and waits for completion; `pipeThrough` connects a
transform. `WritableStream` writes owned `uint8[]` chunks through one
`getWriter()` at a time; `write`/`close`/`abort` return `Task`; `releaseLock`
unlocks; `closed()` and `ready()` wait for the writer state. `TransformStream`
connects its writable side to its readable side; the transformer callbacks are
owned and `enqueue` copies ownership of each output chunk into the readable
queue. `CompressionStream` and `DecompressionStream` are byte transforms for
`gzip`, `deflate` and `deflate-raw`. `StreamStrategy.highWaterMark` must be
non-negative; a negative value fails with `ERR_INVALID_ARG_VALUE`.
`ReadableStream.fromBytes` is a concrete convenience factory that enqueues the
owned bytes and closes. If the target platform lacks a required stream global,
its constructor fails with `Error` prefix `ERR_NOT_SUPPORTED`; no polyfill is
added.

**Ownership and errors.** All stream, reader, writer, controller and transform
handles have explicit consumption/cancel/abort paths; there are no finalizers.
`enqueue` takes `owned<uint8[]>`; `write` takes `owned<uint8[]>`; reader
results return owned `uint8[] | null`. Underlying source/sink/transformer
callbacks are `owned` and retained by the stream; no loan crosses a callback
or await. The bridge calls at most one stream callback at a time and waits for
its `Task` before invoking the next; callbacks may be called later and
repeatedly. A callback failure is delivered to the relevant reader/writer
`Task` and errors the stream; no uncaught error is silently dropped.
`releaseLock`, `locked`, `desiredSize` and controller methods are synchronous;
`getReader`/`getWriter` after a lock is held fail with `Error` prefix
`ERR_STREAM_LOCKED`. Operations on a locked or released reader/writer fail
with the platform stream error text. `TextEncoderStream`/`TextDecoderStream`
are omitted because chunks are byte-only here; encoding text is done with
`TextEncoder`/`TextDecoder` and byte streams. `ByteLengthQueuingStrategy` and
`CountQueuingStrategy` are omitted; `StreamStrategy` fixes the high-water mark.
`pipeTo` options (`preventClose`, `preventAbort`, `preventCancel`, signal) are
omitted; use explicit cancel/abort on the endpoints. Compression stream
formats are limited to the three standard names; the `node:zlib` module remains
separate.

**JavaScript implementation.** `streams.mjs` wraps platform `ReadableStream`,
`WritableStream`, `TransformStream`, `CompressionStream`,
`DecompressionStream` and their readers/writers/controllers. It maps Tsonic
`Task`-returning callbacks through the common design’s Task/Promise
conversion; no runtime conversion helper is added here. `streams.rules.json`
states callbacks are owned and called later, repeatedly, on the program thread,
serialized per stream, with failures delivered to the stream; byte chunks are
moved and never lent; stream handles are program-thread; no module code runs at
import time.

**Tests.** `contract/cases/streams/read-bytes.ts`, `read-eof.ts`,
`read-cancel.ts`, `release-lock.ts`, `write-bytes.ts`, `write-close.ts`,
`write-abort.ts`, `transform-bytes.ts`, `pipe-to.ts`, `pipe-through.ts`,
`tee-stream.ts`, `compression-round-trip.ts`, `source-pull.ts`,
`locked-stream.ts`.
