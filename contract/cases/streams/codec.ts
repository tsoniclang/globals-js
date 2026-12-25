import { console, ReadableStream, CompressionStream, DecompressionStream } from "js:globals";

export async function main(): Task<void> {
    const data = "abc".toBytes();
    const input = ReadableStream.from(move(data));
    const encode = new CompressionStream("gzip");
    const decode = new DecompressionStream("gzip");
    const encoded = input.pipeTo(encode.writable());
    const decoded = encode.readable().pipeTo(decode.writable());
    let count: uint32 = 0;
    for await (const bytes of decode.readable().values()) {
        for (const b of bytes) {
            if (b !== uint8(97 + count)) throw new Error("value");
            count += 1;
        }
    }
    await move(encoded);
    await move(decoded);
    if (count !== 3) throw new Error("length");
    console.log("gzip");
}
