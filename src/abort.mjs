// Owns the JavaScript natives for AbortController, AbortSignal and abort listener tokens.

export function nativeCreateAbortController() {
    return new AbortController();
}

export function nativeAbortControllerSignal(controller) {
    return controller.signal;
}

export function nativeAbortControllerAbort(controller, reason) {
    controller.abort(reason);
}

export function nativeAbortSignalAbort(reason) {
    return AbortSignal.abort(reason);
}

export function nativeAbortSignalTimeout(milliseconds) {
    return AbortSignal.timeout(milliseconds);
}

export function nativeAbortSignalAny(signals) {
    return AbortSignal.any(Array.from(signals));
}

export function nativeAbortSignalAborted(signal) {
    return signal.aborted;
}

export function nativeAbortSignalReason(signal) {
    if (!signal.aborted) return null;
    const reason = signal.reason;
    if (typeof reason === "string") return reason;
    if (reason !== null && reason !== undefined && typeof reason.name === "string") {
        return reason.name;
    }
    return "";
}

export function nativeAbortSignalOnAbort(signal, listener) {
    const token = { signal: signal, handler: null, listener: listener };
    const handler = () => {
        const current = token.listener;
        if (token.signal !== null) {
            token.signal.removeEventListener("abort", handler);
            token.signal = null;
        }
        token.handler = null;
        token.listener = null;
        if (current !== null) current();
    };
    token.handler = handler;
    signal.addEventListener("abort", handler, { once: true });
    return token;
}

export function nativeAbortListenerRemove(token) {
    if (token.handler !== null && token.signal !== null) {
        token.signal.removeEventListener("abort", token.handler);
    }
    token.handler = null;
    token.listener = null;
    token.signal = null;
}
