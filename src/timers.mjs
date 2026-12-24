import { NativeTimer } from "./internal/timers.mjs";

export function nativeSetTimeout(callback, milliseconds) {
    const handle = new NativeTimer(clearTimeout);
    handle.timer = setTimeout(handle.once(callback), milliseconds);
    return handle;
}

export function nativeSetInterval(callback, milliseconds) {
    const handle = new NativeTimer(clearInterval);
    handle.timer = setInterval(callback, milliseconds);
    return handle;
}

export function nativeSetImmediate(callback) {
    const handle = new NativeTimer(clearImmediate);
    handle.timer = setImmediate(handle.once(callback));
    return handle;
}

export function nativeQueueMicrotask(callback) { queueMicrotask(callback); }
export function nativeCancel(handle) { handle.cancel(); }
export function nativeRefresh(handle) { handle.timer?.refresh?.(); }
export function nativeHasRef(handle) { return handle.timer?.hasRef() ?? false; }
export function nativeRef(handle) { handle.timer?.ref(); }
export function nativeUnref(handle) { handle.timer?.unref(); }
export function nativeCancelled(handle) { return handle.cancelled; }
