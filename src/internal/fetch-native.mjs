// Shared pure helpers for the fetch native bridge. No work at import time.

export function errorText(error, fallback) {
    if (error !== null && error !== undefined
        && typeof error.message === "string" && error.message.length > 0) {
        return error.message;
    }
    return fallback;
}

export function invalidValue(error, fallback) {
    return new Error("ERR_INVALID_ARG_VALUE: " + errorText(error, fallback));
}

export function requestError(error) {
    const text = errorText(error, "Invalid request");
    if (/already been used|body used|unusable|disturbed|not usable/i.test(text)) {
        return new Error("ERR_BODY_USED: " + text);
    }
    return new Error("ERR_INVALID_ARG_VALUE: " + text);
}

export function headerPairsOf(headers) {
    const result = [];
    for (const pair of headers) {
        if (pair[0].toLowerCase() === "set-cookie") continue;
        result.push({ name: pair[0], value: pair[1] });
    }
    if (typeof headers.getSetCookie === "function") {
        for (const value of headers.getSetCookie()) {
            result.push({ name: "set-cookie", value });
        }
    }
    return result;
}

export function wrapRequest(request) {
    return { request, used: false, consumer: null, reader: null, canceled: false, eof: false, cancelMessage: "" };
}

export function wrapResponse(response) {
    return { response, used: false, consumer: null, reader: null, canceled: false, eof: false, cancelMessage: "" };
}

function cancellationError(wrapper) {
    if (typeof wrapper.cancelMessage === "string" && wrapper.cancelMessage.length > 0) {
        return new Error(wrapper.cancelMessage);
    }
    return new Error("ERR_BODY_USED: The body has been cancelled");
}

export function bodyStream(wrapper) {
    return wrapper.response !== undefined ? wrapper.response.body : wrapper.request.body;
}

export function beginBody(wrapper, kind) {
    if (wrapper.canceled) throw cancellationError(wrapper);
    if (wrapper.used && !(kind === "chunk" && wrapper.consumer === "chunk")) {
        throw new Error("ERR_BODY_USED: The body has already been used");
    }
    wrapper.used = true;
    wrapper.consumer = kind;
}

export function cancelWrapper(wrapper, message) {
    if (wrapper.canceled) return;
    wrapper.canceled = true;
    wrapper.cancelMessage = typeof message === "string" ? message : "";
    wrapper.used = true;
    wrapper.consumer = "canceled";
    wrapper.eof = true;
    const reader = wrapper.reader;
    wrapper.reader = null;
    try {
        if (reader !== null) {
            const result = reader.cancel();
            if (result !== null && result !== undefined && typeof result.catch === "function") {
                result.catch(() => { });
            }
            return;
        }
        const stream = bodyStream(wrapper);
        if (stream !== null && stream !== undefined) {
            const result = stream.cancel();
            if (result !== null && result !== undefined && typeof result.catch === "function") {
                result.catch(() => { });
            }
        }
    } catch {
    }
}

export async function readChunkFrom(wrapper) {
    if (wrapper.canceled) throw cancellationError(wrapper);
    if (wrapper.eof) return { done: true, value: null };
    if (wrapper.reader === null) {
        const stream = bodyStream(wrapper);
        if (stream === null || stream === undefined) {
            wrapper.eof = true;
            return { done: true, value: null };
        }
        wrapper.reader = stream.getReader();
    }
    try {
        const result = await wrapper.reader.read();
        if (wrapper.canceled) throw cancellationError(wrapper);
        if (result.done) {
            wrapper.eof = true;
            return { done: true, value: null };
        }
        return { done: false, value: result.value };
    } catch (error) {
        if (error instanceof Error && error.message.startsWith("ERR_BODY_USED")) throw error;
        if (error instanceof Error && wrapper.canceled && wrapper.cancelMessage !== "") throw error;
        if (wrapper.canceled) throw cancellationError(wrapper);
        throw new Error(errorText(error, "Body read failed"));
    }
}

export function bodyIterable(wrapper) {
    return {
        [Symbol.asyncIterator]() {
            let stopped = false;
            let pending = false;
            return {
                next() {
                    if (stopped) return Promise.resolve({ done: true, value: undefined });
                    if (pending) return Promise.reject(new Error("SequenceBusy"));
                    pending = true;
                    return readChunkFrom(wrapper).then(result => {
                        pending = false;
                        if (stopped) return { done: true, value: undefined };
                        if (result.done) {
                            stopped = true;
                            return { done: true, value: undefined };
                        }
                        return { done: false, value: result.value };
                    }, error => {
                        pending = false;
                        if (stopped) return { done: true, value: undefined };
                        throw error;
                    });
                },
                return() {
                    if (!stopped) {
                        stopped = true;
                        cancelWrapper(wrapper, "");
                    }
                    pending = false;
                    return Promise.resolve({ done: true, value: undefined });
                }
            };
        }
    };
}

export async function readAllFrom(wrapper) {
    beginBody(wrapper, "bytes");
    const chunks = [];
    let total = 0;
    for (;;) {
        const result = await readChunkFrom(wrapper);
        if (result.done) break;
        chunks.push(result.value);
        total += result.value.length;
    }
    const bytes = new Uint8Array(total);
    let offset = 0;
    for (const chunk of chunks) {
        bytes.set(chunk, offset);
        offset += chunk.length;
    }
    return bytes;
}
