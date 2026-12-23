// Owns the checks for JSON number text, conversions and number validation.
import { JSON, JsonIssue, JsonNumber } from "../../../src/json";
import { console } from "../../../src/console";

function written(text: string): string {
    const parsed = JSON.parse(text);
    if (is<JsonIssue>(parsed)) throw new Error(`invalid JSON number: ${text}`);
    return JSON.stringify(parsed);
}

function int64Of(text: string): int64 | null {
    const number = JsonNumber.from(text, null);
    if (number === null) throw new Error(`invalid JSON number: ${text}`);
    return number.toInt64();
}

function float64Of(text: string): float64 | null {
    const number = JsonNumber.from(text, null);
    if (number === null) throw new Error(`invalid JSON number: ${text}`);
    return number.toFloat64();
}

function shown(x: int64 | null): string {
    return x === null ? 'null' : `${x}`;
}

function shownFloat(x: float64 | null): string {
    return x === null ? 'null' : `${x}`;
}

function fromResult(text: string): string {
    const number = JsonNumber.from(text, null);
    return number === null ? 'null' : 'number';
}

export function main(): void {
    console.log(`write ${written('-0')}`);
    console.log(`write ${written('1e+2')}`);
    console.log(`write ${written('123456789012345678901234567890')}`);
    console.log(`int64 9223372036854775807 ${shown(int64Of('9223372036854775807'))}`);
    console.log(`int64 9223372036854775808 ${shown(int64Of('9223372036854775808'))}`);
    console.log(`int64 1.0 ${shown(int64Of('1.0'))}`);
    console.log(`int64 1e2 ${shown(int64Of('1e2'))}`);
    console.log(`float64 1e400 ${shownFloat(float64Of('1e400'))}`);
    console.log(`float64 0.1 ${shownFloat(float64Of('0.1'))}`);
    console.log(`from 01 ${fromResult('01')}`);
}
