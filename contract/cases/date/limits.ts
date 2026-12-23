// Checks Date limits, out-of-range errors and signed years.
import { Date } from "../../../src/date";
import { console } from "../../../src/console";

const MIN_TIME: int64 = -8_640_000_000_000_000;
const MAX_TIME: int64 = 8_640_000_000_000_000;

function showDate(milliseconds: int64 | null): string {
    if (milliseconds === null) return "null";
    return new Date(milliseconds).toISOString();
}

function reportParse(label: string, text: string): void {
    console.log(`${label}: ${showDate(Date.parse(text))}`);
}

function reportUtc(label: string, year: int32, month: int32, day: int32): void {
    const value = Date.UTC(year, month, day, 0, 0, 0, 0);
    console.log(`${label}: ${showDate(value)}`);
}

function reportMade(label: string, milliseconds: int64): void {
    try {
        console.log(`${label}: ${new Date(milliseconds).toISOString()}`);
    } catch {
        console.log(`${label}: error`);
    }
}

export function main(): void {
    reportParse("parse min", "-271821-04-20T00:00:00.000Z");
    reportParse("parse max", "+275760-09-13T00:00:00.000Z");
    reportParse("parse below", "-271821-04-19T23:59:59.999Z");
    reportParse("parse above", "+275760-09-13T00:00:00.001Z");

    reportUtc("utc min", -271821, 3, 20);
    reportUtc("utc max", 275760, 8, 13);
    const below = Date.UTC(-271821, 3, 19, 23, 59, 59, 999);
    console.log(`utc below: ${showDate(below)}`);
    const above = Date.UTC(275760, 8, 13, 0, 0, 0, 1);
    console.log(`utc above: ${showDate(above)}`);

    reportMade("made min", MIN_TIME);
    reportMade("made max", MAX_TIME);
    reportMade("made below", MIN_TIME - 1);
    reportMade("made above", MAX_TIME + 1);

    reportParse("parse plus", "+010000-01-01T00:00:00.000Z");
    reportParse("parse minus", "-000001-01-01T00:00:00.000Z");
    reportUtc("utc plus", 10000, 0, 1);
    reportUtc("utc minus", -1, 0, 1);
}
