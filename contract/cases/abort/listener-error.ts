import { AbortController, console } from "js:globals";

export function main(): void {
    let controller = new AbortController();
    let signal = controller.signal;
    const first = signal.onAbort((): void => { throw new Error("listener failure"); });
    const last = signal.onAbort((): void => { console.log("later listener"); });
    controller.abort();
    if (!first.isClosed() || !last.isClosed()) throw new Error("subscription open");
    console.log("returned");
}
