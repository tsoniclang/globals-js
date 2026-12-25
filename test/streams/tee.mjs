import assert from "node:assert/strict";
import { nativeReadableStreamTee, nativeReadableStreamFromBytes } from "../../src/streams.mjs";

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

const failure = new Error("tee failed");
const broken = nativeReadableStreamTee(new ReadableStream({
    pull(controller) { controller.error(failure); }
}));
await Promise.all(broken.map(branch => assert.rejects(branch.getReader().read(), error => error === failure)));
