import { console, ReadableStream } from "js:globals";

export async function main(): Task<void> {
    const bytes: uint8[] = [5, 7];
    const source = ReadableStream.from(move(bytes));
    const pair = source.tee();
    const a = pair[0].getReader();
    const b = pair[1].getReader();
    try { const second = pair[1].getReader(); } catch (error) { console.log("locked"); }
    const item = await a.read();
    let { value } = move(item);
    if (value !== null) value[0] = 8;
    const other = await b.read();
    if (other.value === null || other.value[0] !== 5) throw new Error("shared bytes");
    a.releaseLock();
    b.releaseLock();
    console.log("independent");
}
