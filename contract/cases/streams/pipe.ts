import { console, ReadableStream, WritableStream, WritableStreamSink, WritableStreamDefaultController, PipeToOptions, AbortSignal } from "js:globals";

export async function main(): Task<void> {
    let sink = new WritableStreamSink();
    sink.write = async (data: owned<uint8[]>, controller: WritableStreamDefaultController): Task<void> => {
        if (data.count !== 2) throw new Error("length");
        console.log("write");
    };
    sink.close = async (): Task<void> => { console.log("close"); };
    const destination = new WritableStream(move(sink));
    const bytes: uint8[] = [1, 2];
    const source = ReadableStream.from(move(bytes));
    let options = new PipeToOptions();
    options.preventClose = true;
    await source.pipeTo(destination, options);
    if (destination.locked()) throw new Error("still locked");
    await destination.close();
    const empty = new ReadableStream();
    const other = new WritableStream();
    options.signal = AbortSignal.abort("stop");
    try { await empty.pipeTo(other, options); } catch (error) {
        if (error.message.startsWith("AbortError")) console.log("aborted");
    }
}
