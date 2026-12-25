import { console, Response, ReadableStream } from "js:globals";

export async function main(): Task<void> {
    const input: uint8[] = [4, 6];
    let response = new Response(ReadableStream.from(move(input)));
    const first = await response.readChunk();
    if (first === null || first.count !== 2 || first[0] !== 4) throw new Error("chunk");
    const last = await response.readChunk();
    if (last !== null) throw new Error("eof");
    let other = new Response("abc");
    let body = other.values();
    if (body !== null) {
        for await (const part of move(body)) {
            if (part.count !== 3 || part[2] !== 99) throw new Error("values");
            console.log("read");
        }
    }
}
