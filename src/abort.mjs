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
    return typeof reason === "string" ? reason : reason.name;
}

export function nativeAbortSignalOnAbort(signal, listener) {
    const token = { signal, handler: null };
    token.handler = () => {
        token.signal = null;
        token.handler = null;
        listener();
    };
    signal.addEventListener("abort", token.handler, { once: true });
    return token;
}

export function nativeAbortListenerRemove(token) {
    token.signal.removeEventListener("abort", token.handler);
    token.signal = null;
    token.handler = null;
}
