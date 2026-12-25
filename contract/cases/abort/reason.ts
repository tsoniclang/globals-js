import { AbortSignal, AbortController, console } from "js:globals";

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
}
