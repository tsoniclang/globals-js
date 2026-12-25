import { console, ReadableStream, WritableStream, WritableStreamSink, WritableStreamDefaultController } from "js:globals";

export async function main(): Task<void> {
    const bytes: uint8[] = [5, 7];
    const source = ReadableStream.from(move(bytes));
    const pair = source.tee();
    let sink = new WritableStreamSink();
    sink.write = async (data: owned<uint8[]>, controller: WritableStreamDefaultController): Task<void> => {
        let chunk = move(data);
        chunk[0] = 8;
    };
    const out = new WritableStream(move(sink));
    await pair[0].pipeTo(out);
    for await (const data of pair[1].values()) {
        if (data[0] !== 5) throw new Error("pipe mutated sibling");
        console.log("isolated");
    }
}
