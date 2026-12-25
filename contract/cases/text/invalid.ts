import { TextDecoder, TextDecoderOptions, TextDecodeOptions, console } from "js:globals";

function expect(condition: boolean, message: string): void {
    if (!condition) {
        throw new Error(message);
    }
}

export function main(): void {
    let opts = new TextDecoderOptions();
    opts.fatal = true;
    opts.ignoreBOM = false;
    expect((opts.fatal ?? false) === true, "options fatal");
    expect((opts.ignoreBOM ?? true) === false, "options ignoreBOM");

    let d = new TextDecoder("UTF8", opts);
    expect(d.encoding === "utf-8", "canonical encoding");
    expect(d.fatal === true, "fatal option");
    expect(d.ignoreBOM === false, "ignoreBOM option");

    const invalid: uint8[] = [0xFF];
    let bad = "";
    let rejected = false;
    try {
        bad = d.decode(invalid);
    } catch (error) {
        rejected = true;
    }
    expect(rejected, "invalid byte rejected");
    expect(bad === "", "invalid byte no output");

    const clean: uint8[] = [0x41];
    let cleanText = d.decode(clean);
    expect(cleanText === "A", "clean byte after invalid");

    let dflt = new TextDecoder();
    const replacement = dflt.decode(invalid);
    expect(replacement === "\uFFFD", "default replacement");

    let split = new TextDecoder("UTF8", opts);
    const firstPart: uint8[] = [0xE2];
    const secondPart: uint8[] = [0x82, 0xAC];
    let streamOpts = new TextDecodeOptions();
    streamOpts.stream = true;
    let firstText = split.decode(firstPart, streamOpts);
    expect(firstText === "", "split first part");
    let finalOpts = new TextDecodeOptions();
    finalOpts.stream = false;
    let finalText = split.decode(secondPart, finalOpts);
    expect(finalText === "\u20AC", "split final");

    console.log("text invalid ok");
}
