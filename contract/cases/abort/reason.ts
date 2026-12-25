import { AbortSignal, AbortController, console, setTimeout } from "js:globals";

export function main(): void {
    let controller = new AbortController();
    let other = new AbortController();
    const signals: AbortSignal[] = [controller.signal, other.signal];
    let combined = AbortSignal.any(signals);
    let sub = combined.onAbort((): void => { console.log("aborted"); });
    if (combined.aborted() || combined.reason() !== null) throw new Error("initial");
    other.abort("reason");
    controller.abort("other");
    const reason = combined.reason();
    if (!combined.aborted() || reason === null || reason !== "reason") throw new Error("wrong reason");
    if (!sub.isClosed()) throw new Error("signal listener still open");
    sub.close();
    sub.close();
    const late = combined.onAbort((): void => { console.log("late"); });
    if (!late.isClosed()) throw new Error("late subscription");
    try {
        const overflow = AbortSignal.timeout(2147483648);
        throw new Error("timeout accepted");
    } catch (error) {
        if (!error.message.startsWith("ERR_OUT_OF_RANGE:")) throw move(error);
    }
    let timeout = AbortSignal.timeout(0);
    const keepAlive = setTimeout((): void => { throw new Error("timeout missing"); }, 1000);
    const timed = timeout;
    const fired = timeout.onAbort(move((): void => {
        keepAlive.cancel();
        if ((timed.reason() ?? "") !== "TimeoutError") throw new Error("timeout reason");
        console.log("timeout");
    }));
}
