import { TextEncoder, TextEncodeIntoResult, TextDecoderOptions, console } from "js:globals";

export function main(): void {
    const encoder = new TextEncoder();
    if (encoder.encoding !== "utf-8") throw new Error("TextEncoder.encoding");
    const made = new TextEncodeIntoResult(7, 9);
    if (made.read !== 7 || made.written !== 9) throw new Error("TextEncodeIntoResult fields");
    let options = new TextDecoderOptions();
    options.ignoreBOM = true;
    if (!(options.ignoreBOM ?? false)) throw new Error("ignoreBOM");
    let bytes: uint8[] = [170, 0, 0, 0, 0, 221];
    const result = encoder.encodeInto("A€", bytes.slice(1, 5));
    if (result.read !== 2 || result.written !== 4) throw new Error("encodeInto counts");
    if (bytes[0] !== 170 || bytes[1] !== 65 || bytes[2] !== 226 || bytes[3] !== 130 || bytes[4] !== 172 || bytes[5] !== 221) throw new Error("encodeInto bytes");
    console.log("offset ok");
}
