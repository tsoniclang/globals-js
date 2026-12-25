import { Event, EventInit, EventTarget, AddEventListenerOptions, console } from "js:globals";

export function main(): void {
    let target = new EventTarget();
    let options = new AddEventListenerOptions();
    options.once = true;
    let sub = target.addEventListener("test", (event: mut<Event>): void => {
        if (event.currentTarget() === null || event.target() === null || event.composedPath().count !== 1) throw new Error("path");
        event.preventDefault();
        console.log("once");
    }, options);
    let init = new EventInit();
    init.cancelable = true;
    let first = new Event("test", init);
    if (target.dispatchEvent(first) || !sub.isClosed()) throw new Error("cancel");
    sub.close();
    if (first.currentTarget() !== null || first.composedPath().count !== 0 || first.target() === null) throw new Error("cleanup");
    let second = new Event("test");
    if (!target.dispatchEvent(second)) throw new Error("once");
}
