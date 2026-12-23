// Owns the checks for JSON values, members, escapes and spans.
import { JSON, JsonIssue, JsonObject, JsonMember, JsonString, JsonBoolean, Span } from "../../../src/json";
import { console } from "../../../src/console";

function hasWhiteSpace(text: string): boolean {
    for (const c of text) {
        if (c === ' '.code || c === '\t'.code || c === '\n'.code || c === '\r'.code) return true;
    }
    return false;
}

function objectKeys(object: JsonObject): string {
    let keys = '';
    for (const entry of object.members) {
        keys += entry.key;
    }
    return keys;
}

function stringAt(object: JsonObject, key: string): string {
    if (!object.members.has(key)) throw new Error(`missing member: ${key}`);
    const member: borrow<JsonMember> = object.members[key];
    if (!is<JsonString>(member.value)) throw new Error(`member ${key} is not a string`);
    return member.value.value;
}

function keySpanOf(object: JsonObject, key: string): Span {
    if (!object.members.has(key)) throw new Error(`missing member: ${key}`);
    const member: borrow<JsonMember> = object.members[key];
    const span = member.key;
    if (span === null) throw new Error(`missing key span: ${key}`);
    return span;
}

function booleanSpanAt(object: JsonObject, key: string): Span {
    if (!object.members.has(key)) throw new Error(`missing member: ${key}`);
    const member: borrow<JsonMember> = object.members[key];
    if (!is<JsonBoolean>(member.value)) throw new Error(`member ${key} is not a boolean`);
    const span = member.value.span;
    if (span === null) throw new Error(`missing value span: ${key}`);
    return span;
}

function printSpan(label: string, span: Span): void {
    console.log(`${label} ${span.start}-${span.end}`);
}

export function main(): void {
    const source = ' \t\r\n{"z":null,"b":true,"f":false,'
        + '"s":"a\\nb\\tc\\"d\\\\e\\/f\\bg\\fh\\ri\\u0041j\\uD83D\\uDE03k😃",'
        + '"n":-1.5e+2,"a":[0,{"k":"v"},[]]} \n';
    const parsed = JSON.parse(source);
    if (is<JsonIssue>(parsed)) throw new Error('text with values failed');
    console.log('whitespace yes');
    if (!is<JsonObject>(parsed)) throw new Error('root is not an object');
    const compact = JSON.stringify(parsed);
    const kept = compact.contains('"z":null,"b":true,"f":false')
        && compact.contains('"n":-1.5e+2')
        && compact.contains('"a":[0,{"k":"v"},[]]');
    console.log(`values ${kept ? 'yes' : 'no'}`);
    console.log(`compact ${hasWhiteSpace(compact) ? 'no' : 'yes'}`);
    const reloaded = JSON.parse(compact);
    if (is<JsonIssue>(reloaded)) throw new Error('compact output failed');
    console.log(`roundtrip ${JSON.stringify(reloaded) === compact ? 'yes' : 'no'}`);
    console.log(`order ${objectKeys(parsed)}`);
    const decoded = stringAt(parsed, 's');
    const expected = 'a\nb\tc"d\\e/f\bg\fh\riAj😃k😃';
    console.log(`escapes ${decoded === expected ? 'yes' : 'no'}`);
    console.log(`pair ${decoded.contains('j😃k') ? 'yes' : 'no'}`);
    console.log(`four-byte ${decoded.endsWith('😃') ? 'yes' : 'no'}`);

    const spanParsed = JSON.parse('{"😃":0,"n":false}');
    if (is<JsonIssue>(spanParsed)) throw new Error('span text failed');
    if (!is<JsonObject>(spanParsed)) throw new Error('span root is not an object');
    printSpan('key-span', keySpanOf(spanParsed, 'n'));
    printSpan('false-span', booleanSpanAt(spanParsed, 'n'));
}
