// Owns the thin JavaScript platform bridge for the web stream globals.

function reasonText(reason) {
    if (typeof reason === "string") return reason;
    if (reason === null || reason === undefined) return "";
    if (typeof reason.message === "string") return reason.message;
    return String(reason);
}

function sizeToInt64(value) {
    if (value === null || value === undefined) return null;
    return BigInt(value);
}

function serialRunner() {
    let chain = Promise.resolve();
    return function wrap(callback) {
        return function serialized(...args) {
            const next = chain.then(() => callback(...args));
            chain = next.then(() => { }, () => { });
            return next;
        };
    };
}

function readableSource(start, pull, cancel) {
    const serial = serialRunner();
    const source = {};
    if (start !== null && start !== undefined) {
        source.start = serial((controller) => start(controller));
    }
    if (pull !== null && pull !== undefined) {
        source.pull = serial((controller) => pull(controller));
    }
    if (cancel !== null && cancel !== undefined) {
        source.cancel = serial((reason) => cancel(reasonText(reason)));
    }
    return source;
}

function writableSink(write, close, abort) {
    const serial = serialRunner();
    const sink = {};
    if (write !== null && write !== undefined) {
        sink.write = serial((chunk, controller) => write(chunk, controller));
    }
    if (close !== null && close !== undefined) {
        sink.close = serial(() => close());
    }
    if (abort !== null && abort !== undefined) {
        sink.abort = serial((reason) => abort(reasonText(reason)));
    }
    return sink;
}

function transformCallbacks(start, transform, flush) {
    const serial = serialRunner();
    const transformer = {};
    if (start !== null && start !== undefined) {
        transformer.start = serial((controller) => start(controller));
    }
    if (transform !== null && transform !== undefined) {
        transformer.transform = serial((chunk, controller) => transform(chunk, controller));
    }
    if (flush !== null && flush !== undefined) {
        transformer.flush = serial((controller) => flush(controller));
    }
    return transformer;
}

export function nativeReadableStreamEmpty() {
    return new ReadableStream();
}

export function nativeReadableStreamCreate(start, pull, cancel) {
    return new ReadableStream(readableSource(start, pull, cancel));
}

export function nativeReadableStreamCreateWithStrategy(start, pull, cancel, highWaterMark) {
    return new ReadableStream(
        readableSource(start, pull, cancel),
        { highWaterMark: Number(highWaterMark) }
    );
}

export function nativeReadableStreamFromSequence(source) {
    return ReadableStream.from(source);
}

export function nativeReadableStreamFromBytes(data) {
    return new ReadableStream({
        start(controller) {
            controller.enqueue(data);
            controller.close();
        }
    });
}

export function nativeReadableStreamValues(stream) {
    return stream.values();
}

export function nativeReadableStreamGetReader(stream) {
    return stream.getReader();
}

export function nativeReadableStreamLocked(stream) {
    return stream.locked;
}

export async function nativeReadableStreamCancel(stream, reason) {
    await stream.cancel(reason);
}

export function nativeReadableStreamTee(stream) {
    const branches = stream.tee();
    // Byte streams already isolate the two owners. BYOB readers are only
    // available on byte streams. Release the probe without pulling data.
    try {
        branches[0].getReader({ mode: "byob" }).releaseLock();
        return branches;
    } catch (error) {
        if (!(error instanceof TypeError)) throw error;
    }

    // Either branch may be faster. Give the first consumer a copy before
    // it can mutate the original still queued for its sibling.
    const delivered = new WeakSet();
    return branches.map(branch => {
        const reader = branch.getReader();
        let reading = false, closed = false, cancelled = false;
        return new ReadableStream({
            start(controller) {
                // A final read may close the branch before delivering its value.
                reader.closed.then(() => {
                    closed = true;
                    if (!reading && !cancelled) controller.close();
                }, error => controller.error(error));
            },
            async pull(controller) {
                reading = true;
                const { done, value } = await reader.read();
                reading = false;
                if (cancelled) return;
                if (!done) {
                    if (delivered.delete(value)) controller.enqueue(value);
                    else {
                        delivered.add(value);
                        controller.enqueue(new Uint8Array(value));
                    }
                }
                if (closed) controller.close();
            },
            cancel(reason) {
                cancelled = true;
                return reader.cancel(reason);
            }
        }, { highWaterMark: 0 });
    });
}

export function nativeReadableControllerEnqueue(controller, chunk) {
    controller.enqueue(chunk);
}

export function nativeReadableControllerClose(controller) {
    controller.close();
}

export function nativeReadableControllerError(controller, message) {
    controller.error(new Error(message));
}

export function nativeReadableControllerDesiredSize(controller) {
    return sizeToInt64(controller.desiredSize);
}

export async function nativeReaderRead(reader) {
    const result = await reader.read();
    const value = result.value === undefined || result.value === null ? null : result.value;
    return { done: result.done === true, value };
}

export async function nativeReaderCancel(reader, reason) {
    await reader.cancel(reason);
}

export function nativeReaderReleaseLock(reader) {
    reader.releaseLock();
}

export async function nativeReaderClosed(reader) {
    await reader.closed;
}

export function nativeWritableStreamEmpty() {
    return new WritableStream();
}

export function nativeWritableStreamCreate(write, close, abort) {
    return new WritableStream(writableSink(write, close, abort));
}

export function nativeWritableStreamCreateWithStrategy(write, close, abort, highWaterMark) {
    return new WritableStream(
        writableSink(write, close, abort),
        { highWaterMark: Number(highWaterMark) }
    );
}

export function nativeWritableStreamGetWriter(stream) {
    return stream.getWriter();
}

export function nativeWritableStreamLocked(stream) {
    return stream.locked;
}

export async function nativeWritableStreamAbort(stream, reason) {
    await stream.abort(reason);
}

export async function nativeWritableStreamClose(stream) {
    await stream.close();
}

export function nativeWritableControllerError(controller, message) {
    controller.error(new Error(message));
}

export function nativeWritableControllerSignal(controller) {
    return controller.signal;
}

export async function nativeWriterWrite(writer, chunk) {
    await writer.write(chunk);
}

export async function nativeWriterClose(writer) {
    await writer.close();
}

export async function nativeWriterAbort(writer, reason) {
    await writer.abort(reason);
}

export function nativeWriterReleaseLock(writer) {
    writer.releaseLock();
}

export async function nativeWriterClosed(writer) {
    await writer.closed;
}

export async function nativeWriterReady(writer) {
    await writer.ready;
}

export function nativeWriterDesiredSize(writer) {
    return sizeToInt64(writer.desiredSize);
}

export function nativeTransformStreamCreate(start, transform, flush) {
    return new TransformStream(transformCallbacks(start, transform, flush));
}

export function nativeTransformStreamCreateWithStrategies(
    start, transform, flush, writableHighWaterMark, readableHighWaterMark
) {
    return new TransformStream(
        transformCallbacks(start, transform, flush),
        { highWaterMark: Number(writableHighWaterMark) },
        { highWaterMark: Number(readableHighWaterMark) }
    );
}

export function nativeTransformReadable(transform) { return transform.readable; }
export function nativeTransformWritable(transform) { return transform.writable; }
export function nativePipeThrough(source, transform) { source.pipeThrough(transform); }

export function nativeTransformControllerEnqueue(controller, chunk) {
    controller.enqueue(chunk);
}

export function nativeTransformControllerTerminate(controller) {
    controller.terminate();
}

export function nativeTransformControllerError(controller, message) {
    controller.error(new Error(message));
}

export function nativeTransformControllerDesiredSize(controller) {
    return sizeToInt64(controller.desiredSize);
}

function byteTransformCreate(format, name) {
    try {
        if (name === "compression") return new CompressionStream(format);
        return new DecompressionStream(format);
    } catch (error) {
        throw new Error("ERR_INVALID_ARG_VALUE: " + error.message);
    }
}

export function nativeCompressionStreamCreate(format) {
    return byteTransformCreate(format, "compression");
}

export function nativeDecompressionStreamCreate(format) {
    return byteTransformCreate(format, "decompression");
}

export function nativeCreatePipeAbort() {
    return { controller: new AbortController() };
}

export function nativePipeAbortAbort(handle, reason) {
    if (handle.controller.signal.aborted) return;
    const message = reason === "" ? "AbortError" : "AbortError: " + reason;
    handle.controller.abort(new Error(message));
}

export function nativePipeTo(source, destination, preventClose, preventAbort, preventCancel, handle) {
    return source.pipeTo(destination, { preventClose, preventAbort, preventCancel, signal: handle.controller.signal });
}
