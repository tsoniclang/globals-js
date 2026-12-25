// Buffer identity is deliberately unobservable once Tsonic moves the input.
import assert from "node:assert/strict";
import {
    nativeTransformStreamCreate, nativeWriterWrite, nativeReaderRead,
    nativeReadableStreamTee, nativeReadableStreamFromBytes, nativeReadableStreamValues,
    nativeWritableStreamCreate
} from "../../src/streams.mjs";

const bytes = Uint8Array.of(1, 2, 3);
const pass = nativeTransformStreamCreate(null, (chunk, controller) => {
    assert.equal(chunk, bytes);
    controller.enqueue(chunk);
}, null);
const write = nativeWriterWrite(pass.writable.getWriter(), bytes);
const { value } = await nativeReaderRead(pass.readable.getReader());
await write;
assert.equal(value, bytes);
assert.equal(value.buffer, bytes.buffer);
for await (const chunk of nativeReadableStreamValues(nativeReadableStreamFromBytes(bytes))) {
    assert.equal(chunk, bytes);
}
const sink = nativeWritableStreamCreate(chunk => assert.equal(chunk, bytes), null, null);
await nativeWriterWrite(sink.getWriter(), bytes);

for (const first of [0, 1]) {
    const original = Uint8Array.of(8);
    const pair = nativeReadableStreamTee(nativeReadableStreamFromBytes(original));
    const reader = pair[first].getReader();
    const fast = await reader.read();
    await reader.closed;
    fast.value[0] = 5;
    const slow = await pair[1 - first].getReader().read();
    assert.equal(slow.value[0], 8);
    assert.equal(slow.value, original);
}

const byteStream = new ReadableStream({
    type: "bytes",
    start(controller) { controller.enqueue(Uint8Array.of(3)); controller.close(); }
});
const [left, right] = nativeReadableStreamTee(byteStream);
(await left.getReader({ mode: "byob" }).read(new Uint8Array(1))).value[0] = 7;
assert.equal((await right.getReader().read()).value[0], 3);

let reason;
const [a, b] = nativeReadableStreamTee(new ReadableStream({ cancel(value) { reason = value; } }));
await Promise.all([a.cancel("a"), b.cancel("b")]);
assert.deepEqual(reason, ["a", "b"]);
