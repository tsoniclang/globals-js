import {
    ReadableStream, ReadableStreamSource, ReadableStreamDefaultController, StreamStrategy,
    WritableStream, WritableStreamSink, TransformStream, TransformStreamTransformer, console
} from "js:globals";

class Note {
    readonly name: string;

    constructor(name: string) {
        this.name = name;
    }

    show(): void { console.log("called " + this.name); }

    @drop
    release(this: mut<Note>): void {
        try { console.log("released " + this.name); } catch {}
    }
}

export async function main(): Task<void> {
    let source = new ReadableStreamSource();
    const pull = new Note("unused pull");
    source.pull = move(async (controller: ReadableStreamDefaultController): Task<void> => { pull.show(); });
    const readable = new ReadableStream(move(source), new StreamStrategy(0));
    await readable.cancel("done");

    let sink = new WritableStreamSink();
    const close = new Note("close");
    sink.close = move(async (): Task<void> => { close.show(); });
    const writable = new WritableStream(move(sink));
    await writable.close();

    let transformer = new TransformStreamTransformer();
    const flush = new Note("flush");
    transformer.flush = move(async (): Task<void> => { flush.show(); });
    const transform = new TransformStream(move(transformer));
    await transform.writable().close();
}
