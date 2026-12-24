## js:globals

### Web streams

Concrete byte-oriented web stream globals. Chunks are `uint8[]`. There are no
generic or untyped chunk streams and no `DuplexLike` wrapper. `node:stream`
wrappers remain in `node-js`. Use `Readable.from(web.values())` and
`ReadableStream.from(node.values())` to connect the two stream families.

```ts
export class StreamStrategy {
    constructor(highWaterMark: int64);
    readonly highWaterMark: int64;
}

export class ReadableStreamDefaultController {
    constructor(handle: NativeReadableStreamDefaultController);
    enqueue(chunk: owned<uint8[]>): void;
    close(): void;
    error(message: string): void;
    desiredSize(): int64 | null;
}

export class ReadableStreamSource {
    constructor(
        start: owned<((controller: ReadableStreamDefaultController) => Task<void>) | null>,
        pull: owned<((controller: ReadableStreamDefaultController) => Task<void>) | null>,
        cancel: owned<((reason: string) => Task<void>) | null>
    );
    readonly start: ((controller: ReadableStreamDefaultController) => Task<void>) | null;
    readonly pull: ((controller: ReadableStreamDefaultController) => Task<void>) | null;
    readonly cancel: ((reason: string) => Task<void>) | null;
}

export class ReadableStreamReadResult {
    constructor(done: boolean, value: owned<uint8[] | null>);
    readonly done: boolean;
    readonly value: uint8[] | null;
}

export class ReadableStreamDefaultReader {
    constructor(handle: NativeReadableStreamDefaultReader);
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
    static from(source: owned<AsyncSequence<uint8[]>>): ReadableStream;
    values(): AsyncSequence<uint8[]>;
    getReader(): ReadableStreamDefaultReader;
    locked(): boolean;
    cancel(reason: string): Task<void>;
    pipeTo(destination: WritableStream): Task<void>;
    pipeThrough(transform: TransformStream): ReadableStream;
    tee(): ReadableStream[];
}

export class WritableStreamDefaultController {
    constructor(handle: NativeWritableStreamDefaultController);
    error(message: string): void;
    signal(): AbortSignal;
}

export class WritableStreamSink {
    constructor(
        write: owned<((chunk: owned<uint8[]>, controller: WritableStreamDefaultController) => Task<void>) | null>,
        close: owned<(() => Task<void>) | null>,
        abort: owned<((reason: string) => Task<void>) | null>
    );
    readonly write: ((chunk: owned<uint8[]>, controller: WritableStreamDefaultController) => Task<void>) | null;
    readonly close: (() => Task<void>) | null;
    readonly abort: ((reason: string) => Task<void>) | null;
}

export class WritableStreamDefaultWriter {
    constructor(handle: NativeWritableStreamDefaultWriter);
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
    constructor(handle: NativeTransformStreamDefaultController);
    enqueue(chunk: owned<uint8[]>): void;
    terminate(): void;
    error(message: string): void;
    desiredSize(): int64 | null;
}

export class TransformStreamTransformer {
    constructor(
        start: owned<((controller: TransformStreamDefaultController) => Task<void>) | null>,
        transform: owned<((chunk: owned<uint8[]>, controller: TransformStreamDefaultController) => Task<void>) | null>,
        flush: owned<((controller: TransformStreamDefaultController) => Task<void>) | null>
    );
    readonly start: ((controller: TransformStreamDefaultController) => Task<void>) | null;
    readonly transform: ((chunk: owned<uint8[]>, controller: TransformStreamDefaultController) => Task<void>) | null;
    readonly flush: ((controller: TransformStreamDefaultController) => Task<void>) | null;
}

export class TransformStream {
    constructor();
    constructor(transformer: owned<TransformStreamTransformer>);
    constructor(transformer: owned<TransformStreamTransformer>, writableStrategy: StreamStrategy, readableStrategy: StreamStrategy);
    readable(): ReadableStream;
    writable(): WritableStream;
}

export class CompressionStream {
    constructor(format: string);
    readable(): ReadableStream;
    writable(): WritableStream;
}

export class DecompressionStream {
    constructor(format: string);
    readable(): ReadableStream;
    writable(): WritableStream;
}
```

```ts
// src/internal/streams.ts (internal handles, not exported from globals.ts)
export class NativeReadableStreamDefaultController {
    private constructor();
}
export class NativeReadableStreamDefaultReader {
    private constructor();
}
export class NativeWritableStreamDefaultController {
    private constructor();
}
export class NativeWritableStreamDefaultWriter {
    private constructor();
}
export class NativeTransformStreamDefaultController {
    private constructor();
}
```

**Behavior.** These wrappers follow the platform WHATWG byte-stream rules.
A `ReadableStreamSource`, `WritableStreamSink` and `TransformStreamTransformer`
each have one constructor. Their callback fields are nullable owned functions.
A null field means that callback is not installed. An absent source `start`,
`pull` or `cancel` does nothing. An absent sink `write` discards a chunk, an
absent `close` or `abort` completes. An absent transformer `transform` passes
the chunk through unchanged, and an absent `start` or `flush` does nothing.
A `ReadableStream` is read through one `getReader()` or through `values()` at a
time. `ReadableStreamDefaultReader.read()` resolves with a result whose `done`
is true at EOF and whose `value` is an owned byte copy for a chunk.
`releaseLock` unlocks without closing. `cancel(reason)` cancels and waits.
`locked()` reports a held reader or writer. `tee()` returns two byte streams.
`pipeTo` writes every chunk to the destination and waits for completion.
`pipeThrough` connects a transform. `WritableStream` writes owned `uint8[]`
chunks through one `getWriter()` at a time. `write`, `close` and `abort`
return `Task`. `releaseLock` unlocks. `closed()` and `ready()` wait for the
writer state. `TransformStream` connects its writable side to its readable
side. The transformer callbacks are owned, and `enqueue` moves ownership of
each output chunk into the readable queue.

`ReadableStream.values()` acquires one reader during the call and returns an
`AsyncSequence<uint8[]>` backed by that reader. Each item is an owned chunk.
EOF ends the sequence. Closing the sequence early cancels the reader and
releases the lock. Calling `values()` on a locked stream fails with
`Error` prefix `ERR_STREAM_LOCKED`. `ReadableStream.from(sequence)` takes
ownership of one `AsyncSequence<uint8[]>`, reads chunks one at a time and
enqueues each owned chunk. EOF closes the stream. Cancelling the stream closes
the sequence early and waits for any outstanding source read to settle.
`ReadableStream.fromBytes` is a concrete factory that enqueues one owned byte
array and closes.

`CompressionStream` and `DecompressionStream` are byte transforms for the
literal format names `gzip`, `deflate` and `deflate-raw`. Any other format
fails synchronously with `Error` prefix `ERR_INVALID_ARG_VALUE`.
`StreamStrategy.highWaterMark` must be non-negative. A negative value fails
with `ERR_INVALID_ARG_VALUE`. All stream controllers, readers and writers take
typed internal handles from `src/internal/streams.ts`. Programs obtain them
through their stream constructors or callbacks.

**Ownership and errors.** All stream, reader, writer, controller and transform
handles have explicit consumption, cancel or abort paths. There are no
finalizers. `enqueue` and `write` take `owned<uint8[]>`. Reader results return
owned `uint8[] | null`. Underlying source, sink and transformer callbacks are
`owned` and retained by the stream. No loan crosses a callback or await. The
bridge calls at most one stream callback at a time and waits for its `Task`
before invoking the next. Callbacks may be called later and repeatedly. A
callback failure is delivered to the relevant reader or writer `Task` and
errors the stream. No uncaught error is silently dropped. `releaseLock`,
`locked`, `desiredSize` and controller methods are synchronous.
`getReader()` or `getWriter()` after a lock is held fails with `Error` prefix
`ERR_STREAM_LOCKED`. Operations on a locked or released reader or writer fail
with the platform stream error text. Stream operations do not take a `mut`
receiver because each handle is an external resource.

**JavaScript implementation.** `streams.mjs` wraps platform `ReadableStream`,
`WritableStream`, `TransformStream`, `CompressionStream`,
`DecompressionStream` and their readers, writers and controllers. Native
callback wrappers return Promise, and the target converts between Tsonic Task
and Promise under design section 8. No runtime conversion helper is added here.
Source `values()` async iterables become `AsyncSequence<uint8[]>` through the
target conversion. `streams.rules.json` states callbacks are owned and called
later, repeatedly, on the program thread, serialized per stream, with failures
delivered to the stream. Byte chunks are moved and never lent. Stream handles
are program-thread. No module code runs at import time. Internal waits use
`src/internal/wake.ts`.

**Omissions.** `TextEncoderStream` and `TextDecoderStream` are omitted because
chunks are byte-only here. Encoding text is done with `TextEncoder` and
`TextDecoder` and byte streams. `ByteLengthQueuingStrategy` and
`CountQueuingStrategy` are omitted because `StreamStrategy` fixes the
high-water mark. `pipeTo` options (`preventClose`, `preventAbort`,
`preventCancel`, signal) are omitted. Use explicit cancel or abort on the
endpoints. Compression stream formats are limited to the three standard names.
The `node:zlib` module remains separate.

**Tests.** `contract/cases/streams/read-bytes.ts`, `read-eof.ts`,
`read-cancel.ts`, `release-lock.ts`, `values-sequence.ts`, `from-sequence.ts`,
`write-bytes.ts`, `write-close.ts`, `write-abort.ts`, `transform-bytes.ts`,
`pipe-to.ts`, `pipe-through.ts`, `tee-stream.ts`,
`compression-round-trip.ts`, `invalid-compression-format.ts`,
`source-pull.ts`, `source-null-fields.ts`, `locked-stream.ts`.
