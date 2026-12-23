// Reading a JSON text with its escapes.
import { Cursor } from "./cursor";
import { Trouble } from "./issue";

function hexDigit(code: uint32): uint32 | null {
    if (code >= '0'.code && code <= '9'.code) return code - '0'.code;
    if (code >= 'A'.code && code <= 'F'.code) return code - 'A'.code + 10;
    if (code >= 'a'.code && code <= 'f'.code) return code - 'a'.code + 10;
    return null;
}

function readHex4(cursor: mut<Cursor>, trouble: mut<Trouble>): uint32 | null {
    const start = cursor.offset() - 2;
    let value: uint32 = 0;
    for (let i: uint32 = 0; i < 4; i += 1) {
        const code = cursor.code();
        if (code === null) {
            const end = cursor.offset();
            trouble.report("end", end, end);
            return null;
        }
        const digit = hexDigit(code);
        if (digit === null) {
            trouble.report("escape", start, cursor.offset() + 1);
            return null;
        }
        value = (value << 4) | digit;
        cursor.next();
    }
    return value;
}

function readUnicode(cursor: mut<Cursor>, trouble: mut<Trouble>, start: uint32): string | null {
    const first = readHex4(cursor, trouble);
    if (first === null) return null;
    const afterFirst = cursor.offset();
    if (first >= 0xdc00 && first <= 0xdfff) {
        trouble.report("surrogate", start, afterFirst);
        return null;
    }
    if (first < 0xd800 || first > 0xdbff) return string.fromCode(first);
    if (!cursor.take('\\'.code) || !cursor.take('u'.code)) {
        trouble.report("surrogate", start, afterFirst);
        return null;
    }
    const second = readHex4(cursor, trouble);
    if (second === null) return null;
    if (second < 0xdc00 || second > 0xdfff) {
        trouble.report("surrogate", start, cursor.offset());
        return null;
    }
    const code = 0x10000 + ((first - 0xd800) << 10) + (second - 0xdc00);
    return string.fromCode(code);
}

function readEscape(cursor: mut<Cursor>, trouble: mut<Trouble>): string | null {
    const start = cursor.offset() - 1;
    const code = cursor.code();
    if (code === null) {
        const end = cursor.offset();
        trouble.report("end", end, end);
        return null;
    }
    cursor.next();
    if (code === '"'.code) return '"';
    if (code === '\\'.code) return '\\';
    if (code === '/'.code) return '/';
    if (code === 'b'.code) return '\b';
    if (code === 'f'.code) return '\f';
    if (code === 'n'.code) return '\n';
    if (code === 'r'.code) return '\r';
    if (code === 't'.code) return '\t';
    if (code === 'u'.code) return readUnicode(cursor, trouble, start);
    trouble.report("escape", start, cursor.offset());
    return null;
}

function addRun(parts: mut<string[]>, cursor: Cursor, start: Position): void {
    if (start < cursor.position()) parts.add(cursor.since(start));
}

export function readString(cursor: mut<Cursor>, trouble: mut<Trouble>): string | null {
    cursor.next();
    let parts: string[] = [];
    let runStart = cursor.position();

    while (true) {
        const code = cursor.code();
        if (code === null) {
            const at = cursor.offset();
            trouble.report("end", at, at);
            return null;
        }
        if (code === '"'.code) {
            addRun(parts, cursor, runStart);
            cursor.next();
            return parts.join('');
        }
        if (code === '\\'.code) {
            addRun(parts, cursor, runStart);
            cursor.next();
            const escaped = readEscape(cursor, trouble);
            if (escaped === null) return null;
            parts.add(escaped);
            runStart = cursor.position();
            continue;
        }
        if (code < 32) {
            trouble.report("control", cursor.offset(), cursor.offset() + 1);
            return null;
        }
        cursor.next();
    }
}
