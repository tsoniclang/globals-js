// The JSON value tree, spans, members and issues.
import { isNumber } from "./number";

function isFinite(value: float64): boolean {
    return value === value && value !== 1.0 / 0.0 && value !== -1.0 / 0.0;
}

function hasOnlyDigits(text: string): boolean {
    let first = true;
    let digits: uint32 = 0;
    for (const c of text) {
        if (first && c === "-".code) {
            first = false;
            continue;
        }
        if (c < "0".code || c > "9".code) return false;
        digits += 1;
        first = false;
    }
    return digits > 0;
}

export class Span implements ImplicitlyCopyable {
    readonly start: uint32;
    readonly end: uint32;

    constructor(start: uint32, end: uint32) {
        this.start = start;
        this.end = end;
    }
}

export class JsonNull {
    readonly span: Span | null;

    constructor(span: Span | null) {
        this.span = span;
    }
}

export class JsonBoolean {
    readonly value: boolean;
    readonly span: Span | null;

    constructor(value: boolean, span: Span | null) {
        this.value = value;
        this.span = span;
    }
}

export class JsonString {
    readonly value: string;
    readonly span: Span | null;

    constructor(value: owned<string>, span: Span | null) {
        this.value = move(value);
        this.span = span;
    }
}

export class JsonNumber {
    readonly text: string;
    readonly span: Span | null;

    private constructor(text: owned<string>, span: Span | null) {
        this.text = move(text);
        this.span = span;
    }

    static from(text: string, span: Span | null): JsonNumber | null {
        if (!isNumber(text)) return null;
        return new JsonNumber(copy(text), span);
    }

    static of(value: float64): JsonNumber | null {
        if (!isFinite(value)) return null;
        return new JsonNumber(`${value}`, null);
    }

    toFloat64(): float64 | null {
        const value = float64.parse(this.text);
        if (value === null || !isFinite(value)) return null;
        return value;
    }

    toInt64(): int64 | null {
        if (!hasOnlyDigits(this.text)) return null;
        return int64.parse(this.text);
    }
}

export class JsonArray {
    items: JsonValue[];
    readonly span: Span | null;

    constructor(items: owned<JsonValue[]>, span: Span | null) {
        this.items = move(items);
        this.span = span;
    }
}

export class JsonMember {
    value: JsonValue;
    readonly key: Span | null;

    constructor(value: owned<JsonValue>, key: Span | null) {
        this.value = move(value);
        this.key = key;
    }
}

export class JsonObject {
    members: Map<string, JsonMember>;
    readonly span: Span | null;

    constructor(members: owned<Map<string, JsonMember>>, span: Span | null) {
        this.members = move(members);
        this.span = span;
    }
}

export type JsonValue = JsonNull | JsonBoolean | JsonString | JsonNumber | JsonArray | JsonObject;

export class JsonIssue {
    readonly code: string;
    readonly span: Span;
    readonly related: Span | null;

    constructor(code: owned<string>, span: Span, related: Span | null) {
        this.code = move(code);
        this.span = span;
        this.related = related;
    }
}
