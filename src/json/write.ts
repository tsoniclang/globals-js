// The JSON writer that formats a value as compact text.
import { JsonArray, JsonBoolean, JsonNull, JsonNumber, JsonObject, JsonString, JsonValue } from "./value";
import { mostBytes, mostDepth, mostValues } from "./issue";
function hexDigit(n: uint32): string {
    if (n < 10) return `${n}`;
    return string.fromCode("a".code + n - 10) ?? "a";
}
function escapeFor(code: uint32): string | null {
    if (code === '"'.code) return "\\\"";
    if (code === "\\".code) return "\\\\";
    if (code === 8) return "\\b";
    if (code === 12) return "\\f";
    if (code === 10) return "\\n";
    if (code === 13) return "\\r";
    if (code === 9) return "\\t";
    if (code < 32) return `\\u00${hexDigit(code >> 4)}${hexDigit(code & 15)}`;
    return null;
}
class Writer {
    parts: string[];
    bytes: uint32;
    values: uint32;
    depth: uint32;
    constructor() {
        this.parts = [];
        this.bytes = 0;
        this.values = 0;
        this.depth = 0;
    }
    add(this: mut<Writer>, part: string): void {
        const size = part.byteCount;
        if (size > mostBytes - this.bytes) throw new Error("The JSON text is too large");
        this.bytes += size;
        this.parts.add(copy(part));
    }
    takeValue(this: mut<Writer>): void {
        if (this.values >= mostValues) throw new Error("The JSON text has too many values");
        this.values += 1;
    }
    enter(this: mut<Writer>): void {
        if (this.depth >= mostDepth) throw new Error("The JSON text is too deeply nested");
        this.depth += 1;
    }
    leave(this: mut<Writer>): void {
        this.depth -= 1;
    }
    string(this: mut<Writer>, text: string): void {
        this.add("\"");
        let at = text.start;
        let run = at;
        while (at !== text.end) {
            const code = at.code;
            if (code === null) break;
            const escaped = escapeFor(code);
            const next = at.next() ?? text.end;
            if (escaped !== null) {
                if (run !== at) this.add(text.slice(run, at));
                this.add(escaped);
                run = next;
            }
            at = next;
        }
        if (run !== at) this.add(text.slice(run, at));
        this.add("\"");
    }
    array(this: mut<Writer>, node: JsonArray): void {
        this.enter();
        this.add("[");
        let first = true;
        for (const item of node.items) {
            if (!first) this.add(",");
            first = false;
            this.value(item);
        }
        this.add("]");
        this.leave();
    }
    object(this: mut<Writer>, node: JsonObject): void {
        this.enter();
        this.add("{");
        let first = true;
        for (const entry of node.members) {
            if (!first) this.add(",");
            first = false;
            this.string(entry.key);
            this.add(":");
            this.value(entry.value.value);
        }
        this.add("}");
        this.leave();
    }
    value(this: mut<Writer>, node: JsonValue): void {
        this.takeValue();
        if (is<JsonNull>(node)) {
            this.add("null");
            return;
        }
        if (is<JsonBoolean>(node)) {
            this.add(node.value ? "true" : "false");
            return;
        }
        if (is<JsonString>(node)) {
            this.string(node.value);
            return;
        }
        if (is<JsonNumber>(node)) {
            this.add(node.text);
            return;
        }
        if (is<JsonArray>(node)) {
            this.array(node);
            return;
        }
        this.object(node);
    }
}
export function write(value: JsonValue): string {
    let writer = new Writer();
    writer.value(value);
    return writer.parts.join("");
}
