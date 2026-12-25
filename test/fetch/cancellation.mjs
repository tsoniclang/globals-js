import assert from "node:assert/strict";
import { setImmediate } from "node:timers/promises";
import { beginBody, bodyIterable, cancelWrapper, readChunkFrom, wrapRequest, wrapResponse } from "../../src/fetch/platform.mjs";

import { nativeFetch, nativeFetchGuardCancel, nativeFetchGuardCreate } from "../../src/fetch.mjs";

for (const takeReader of [false, true]) {
    let cancelled = 0;
    const source = new ReadableStream({
        start(controller) { controller.enqueue(Uint8Array.of(7)); },
        cancel() {
            cancelled++;
            throw new Error("late host cancellation error");
        }
    });
    const body = wrapResponse(new Response(source));
    if (takeReader) assert.equal((await readChunkFrom(body)).value[0], 7);
    assert.equal(source.locked, takeReader);
    cancelWrapper(body, "first cancellation");
    cancelWrapper(body, "repeated cancellation");
    await setImmediate();
    assert.equal(cancelled, 1);
    assert.equal(body.reader, null);
    await assert.rejects(readChunkFrom(body), /^Error: first cancellation$/);
}

{
    const wrapper = wrapResponse(new Response(null));
    assert.deepEqual(await readChunkFrom(wrapper), { done: true, value: null });
    assert.deepEqual(await readChunkFrom(wrapper), { done: true, value: null });
    const it = bodyIterable(wrapper)[Symbol.asyncIterator]();
    assert.equal((await it.next()).done, true);
    assert.equal((await it.return()).done, true);
    assert.equal((await it.next()).done, true);
}

for (const result of ["return", "ready", "error"]) {
    let source;
    const wrapper = wrapResponse(new Response(new ReadableStream({ start(c) { source = c; } })));
    beginBody(wrapper, "stream");
    const iterator = bodyIterable(wrapper)[Symbol.asyncIterator]();
    const pending = iterator.next();
    await assert.rejects(iterator.next(), /^Error: SequenceBusy$/);
    if (result === "ready") source.enqueue(Uint8Array.of(1));
    if (result === "error") source.error(new Error("late failure"));
    if (result !== "return") await Promise.resolve();
    assert.equal((await iterator.return()).done, true);
    assert.equal((await pending).done, true);
    assert.equal((await iterator.next()).done, true);
    assert.throws(() => beginBody(wrapper, "bytes"), /ERR_BODY_USED/);
}

for (const canceled of [false, true]) {
    let source;
    const wrapper = wrapResponse(new Response(new ReadableStream({ start(c) { source = c; } })));
    const reading = readChunkFrom(wrapper);
    source.error(canceled ? "read error" : null);
    if (canceled) cancelWrapper(wrapper, "abort requested");
    await assert.rejects(reading, canceled ? /^Error: abort requested$/ : /^Error: Body read failed$/);
}

{
    const guard = nativeFetchGuardCreate();
    const operation = nativeFetch(wrapRequest(new Request("data:,ok")), guard);
    nativeFetchGuardCancel(guard, "");
    nativeFetchGuardCancel(guard, "second");
    await assert.rejects(operation, /^Error: AbortError$/);
    const controller = nativeFetchGuardCreate();
    await assert.rejects(nativeFetch(wrapRequest(new Request("bad-scheme:opaque")), controller), /fetch failed/);
}
