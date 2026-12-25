import { setTimeout, clearTimeout, setInterval, clearInterval, setImmediate, clearImmediate, queueMicrotask, console } from "js:globals";
export function main(): void {
    const interval = setInterval((): void => { console.log("unexpected interval"); }, 0);
    interval.refresh();
    clearInterval(interval);
    clearInterval(interval);
    interval.refresh();
    if (!interval.cancelled()) throw new Error("interval");
    const timer = setTimeout((): void => { console.log("unexpected timeout"); }, 0);
    timer.unref();
    if (timer.hasRef()) throw new Error("unref");
    timer.ref();
    if (!timer.hasRef()) throw new Error("ref");
    timer.cancel();
    clearTimeout(timer);
    clearTimeout(null);
    const skip = setImmediate((): void => { console.log("unexpected immediate"); });
    clearImmediate(skip);
    clearImmediate(null);
    clearInterval(null);
    if (skip.hasRef() || interval.hasRef() || timer.hasRef()) throw new Error("cleared reference");
    setImmediate((): void => { console.log("immediate"); });
    queueMicrotask((): void => { console.log("microtask"); });
    const large = setTimeout((): void => { console.log("early"); }, 2147483648);
    if (!large.hasRef()) throw new Error("large timer");
    clearTimeout(large);
    if (!large.cancelled()) throw new Error("cancel large");
}
