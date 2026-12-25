import { console, performance, PerformanceObserver, PerformanceObserverEntryList, PerformanceObserverInit } from "js:globals";

export function main(): void {
    let observer = new PerformanceObserver((list: PerformanceObserverEntryList): void => {
        const entries = list.getEntriesByType("mark");
        if (entries.count !== 1) throw new Error("unexpected delivery");
        console.log(entries[0].name);
    });
    let init = new PerformanceObserverInit();
    init.type = "mark";
    observer.observe(init);
    performance.mark("discarded");
    observer.disconnect();
    performance.mark("disconnected");
    observer.observe(init);
    performance.mark("resumed");
}
