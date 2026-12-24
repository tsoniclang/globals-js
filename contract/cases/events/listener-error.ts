import { console, Event, EventTarget } from "js:globals";

export function main(): void {
    let target = new EventTarget();
    target.addEventListener("", (event: mut<Event>): void => {
        console.log("first");
        event.stopPropagation();
    });
    target.addEventListener("", (event: mut<Event>): void => {
        throw new Error("listener failure");
    });
    target.addEventListener("", (event: mut<Event>): void => { console.log("third"); });
    let event = new Event("");
    if (target.dispatchEvent(event)) console.log("true");
}
