import assert from "node:assert/strict";
import { setImmediate } from "node:timers/promises";
import { cancelWrapper, readChunkFrom, wrapResponse } from "../../src/fetch/platform.mjs";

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
