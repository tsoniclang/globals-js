import { performance, PerformanceMarkOptions, PerformanceObserver, PerformanceObserverEntryList, PerformanceObserverInit, console } from "js:globals";

export function main(): void {
    const before = performance.now();
    let observer = new PerformanceObserver((list: PerformanceObserverEntryList): void => {
        console.log("unexpected callback");
    });
    let init = new PerformanceObserverInit();
    init.entryTypes = ["mark", "measure"];
    observer.observe(init);
    let options = new PerformanceMarkOptions();
    options.startTime = 2.0;
    performance.mark("a", options);
    options.startTime = 7.0;
    performance.mark("b", options);
    const elapsed = performance.measure("elapsed", "a", "b");
    if (elapsed.duration !== 5.0 || elapsed.entryType !== "measure") throw new Error("duration");
    const entries = observer.takeRecords();
    observer.disconnect();
    if (entries.count !== 3) throw new Error("entry count");
    const snapshot = performance.getEntriesByName("b", "mark");
    performance.clearMarks();
    performance.clearMeasures("elapsed");
    if (snapshot.count !== 1 || snapshot[0].startTime !== 7.0) throw new Error("snapshot");
    if (performance.now() < before || performance.timeOrigin() <= 0.0) throw new Error("clock");
    console.log("timeline ok");
}
