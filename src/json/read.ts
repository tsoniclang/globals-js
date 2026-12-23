// The single JSON reader from text to a value tree.
import { Cursor } from "./cursor";
import { Trouble, mostBytes, mostDepth, mostValues } from "./issue";
import { numberEnd } from "./number";
import { readString } from "./text";
import { Span, JsonValue, JsonNull, JsonBoolean, JsonString } from "./value";
import { JsonNumber, JsonArray, JsonMember, JsonObject, JsonIssue } from "./value";

class Reader {
    private readonly text: string;
    private cursor: Cursor;
    private trouble: Trouble;
    private values: uint32;
    private depth: uint32;
    constructor(text: string) {
        this.text = text;
        this.cursor = new Cursor(text, text.start);
        this.trouble = new Trouble();
        this.values = 0;
        this.depth = 0;
    }
    run(this: mut<Reader>): JsonValue | JsonIssue {
        const value = this.value();
        if (value === null) return this.failure();
        this.cursor.skipSpace();
        if (this.cursor.code() === null) return move(value);
        this.failAt("trailing");
        return this.failure();
    }
    private value(this: mut<Reader>): JsonValue | null {
        this.cursor.skipSpace();
        const start = this.cursor.offset();
        const code = this.cursor.code();
        if (code === null) return this.failAt("end");
        if (this.values >= mostValues) return this.failAt("count");
        this.values += 1;
        if (code === '['.code) return this.list(start);
        if (code === '{'.code) return this.object(start);
        if (code === '"'.code) {
            const text = readString(this.cursor, this.trouble);
            if (text === null) return null;
            return new JsonString(move(text), new Span(start, this.cursor.offset()));
        }
        if (code === 't'.code || code === 'f'.code || code === 'n'.code) return this.word(start, code);
        if (code === '-'.code || (code >= '0'.code && code <= '9'.code)) return this.number(start);
        return this.failAt("syntax");
    }
    private enter(this: mut<Reader>): boolean {
        if (this.depth >= mostDepth) {
            this.failAt("depth");
            return false;
        }
        this.depth += 1;
        return true;
    }
    private list(this: mut<Reader>, start: uint32): JsonValue | null {
        if (!this.enter()) return null;
        this.cursor.next();
        let items: JsonValue[] = [];
        let closed = false;
        this.cursor.skipSpace();
        if (this.cursor.take(']'.code)) {
            closed = true;
        } else {
            while (true) {
                const item = this.value();
                if (item === null) break;
                items.add(move(item));
                this.cursor.skipSpace();
                if (this.cursor.take(']'.code)) {
                    closed = true;
                    break;
                }
                if (!this.expectText(",")) break;
            }
        }
        this.depth -= 1;
        if (!closed) return null;
        return new JsonArray(move(items), new Span(start, this.cursor.offset()));
    }
    private object(this: mut<Reader>, start: uint32): JsonValue | null {
        if (!this.enter()) return null;
        this.cursor.next();
        let members = new Map<string, JsonMember>();
        this.cursor.skipSpace();
        if (this.cursor.take('}'.code)) {
            this.depth -= 1;
            return new JsonObject(move(members), new Span(start, this.cursor.offset()));
        }
        while (true) {
            const head = this.cursor.code();
            if (head === null || head !== '"'.code) {
                this.failAt("syntax");
                break;
            }
            const keyStart = this.cursor.offset();
            const key = readString(this.cursor, this.trouble);
            if (key === null) break;
            const keySpan = new Span(keyStart, this.cursor.offset());
            if (members.has(key)) {
                this.trouble.reportRelated("duplicate", keySpan.start, keySpan.end, members[key].key ?? keySpan);
                break;
            }
            this.cursor.skipSpace();
            if (!this.expectText(":")) break;
            const value = this.value();
            if (value === null) break;
            members.set(key, new JsonMember(move(value), keySpan));
            this.cursor.skipSpace();
            if (this.cursor.take('}'.code)) {
                this.depth -= 1;
                return new JsonObject(move(members), new Span(start, this.cursor.offset()));
            }
            if (!this.expectText(",")) break;
            this.cursor.skipSpace();
        }
        this.depth -= 1;
        return null;
    }
    private word(this: mut<Reader>, start: uint32, code: uint32): JsonValue | null {
        if (code === 't'.code) {
            if (!this.expectText("true")) return null;
            return new JsonBoolean(true, new Span(start, this.cursor.offset()));
        }
        if (code === 'f'.code) {
            if (!this.expectText("false")) return null;
            return new JsonBoolean(false, new Span(start, this.cursor.offset()));
        }
        if (!this.expectText("null")) return null;
        return new JsonNull(new Span(start, this.cursor.offset()));
    }
    private number(this: mut<Reader>, start: uint32): JsonValue | null {
        const from = this.cursor.position();
        const end = numberEnd(this.text, from);
        if (end === null) return this.failAt("number");
        this.cursor.goTo(end);
        const finish = this.cursor.offset();
        const digits = this.cursor.since(from);
        return JsonNumber.from(digits, new Span(start, finish));
    }
    private expectText(this: mut<Reader>, text: string): boolean {
        for (const c of text) {
            if (!this.cursor.take(c)) {
                this.failAt("syntax");
                return false;
            }
        }
        return true;
    }
    private failAt(this: mut<Reader>, code: string): JsonValue | null {
        const at = this.cursor.offset();
        const current = this.cursor.code();
        if (current === null) {
            this.trouble.report("end", at, at);
            return null;
        }
        const width: uint32 = current > 0xffff ? 2 : 1;
        this.trouble.report(code, at, at + width);
        return null;
    }
    private failure(): JsonIssue {
        if (this.trouble.issue === null) throw new Error("The JSON reader stopped without an issue");
        return new JsonIssue(copy(this.trouble.issue.code), this.trouble.issue.span, this.trouble.issue.related);
    }
}
export function read(text: string): JsonValue | JsonIssue {
    if (text.byteCount > mostBytes) {
        return new JsonIssue("size", new Span(0, text.offset16(text.end)), null);
    }
    let reader = new Reader(text);
    return reader.run();
}
