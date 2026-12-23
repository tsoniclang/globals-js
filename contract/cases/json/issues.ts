// Owns the checks for JSON issue codes, spans, duplicate keys and depth limits.
import { JSON, JsonIssue } from "../../../src/json";
import { console } from "../../../src/console";

function report(text: string, withRelated: boolean): void {
    const parsed = JSON.parse(text);
    if (!is<JsonIssue>(parsed)) throw new Error('expected a JSON issue');
    let line = `${parsed.code} ${parsed.span.start}-${parsed.span.end}`;
    if (withRelated) {
        if (parsed.related === null) throw new Error('missing related span');
        line += ` related ${parsed.related.start}-${parsed.related.end}`;
    }
    console.log(line);
}

function nested(count: uint32, close: boolean): string {
    let text = '';
    for (let i: uint32 = 0; i < count; i += 1) text += '[';
    if (close) {
        for (let i: uint32 = 0; i < count; i += 1) text += ']';
    }
    return text;
}

function readable(text: string): boolean {
    const parsed = JSON.parse(text);
    return !is<JsonIssue>(parsed);
}

export function main(): void {
    report('', false);
    report('@', false);
    report('"\n', false);
    report('"\\q', false);
    report('"\\uD83D"', false);
    report('01', false);
    report('{"a":1,"a":2}', true);
    report('0 1', false);
    report(nested(129, true), false);
    console.log(`depth128 ${readable(nested(128, true)) ? 'yes' : 'no'}`);
}
