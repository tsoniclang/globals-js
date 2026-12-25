import { console, ReadableStream, WritableStream, WritableStreamSink, WritableStreamDefaultController, PipeToOptions, AbortSignal, AbortController } from "js:globals";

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
    let control = new AbortController();
    options.signal = copy(control.signal);
    const waiting = new ReadableStream();
    const target = new WritableStream();
    const transfer = waiting.pipeTo(target, options);
    if (!waiting.locked() || !target.locked()) throw new Error("pipe did not start");
    control.abort("during");
    try { await move(transfer); } catch (error) {
        if (error.message === "AbortError: during") console.log("interrupted");
    }
    if (waiting.locked() || target.locked()) throw new Error("pipe still locked");
    options.signal = AbortSignal.abort("stop");
    try { await empty.pipeTo(other, options); } catch (error) {
        if (error.message.startsWith("AbortError")) console.log("aborted");
    }
}
