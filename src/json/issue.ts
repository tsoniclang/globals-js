// The JSON reader's first issue and its limits.
import { JsonIssue, Span } from "./value";

export const mostBytes: uint32 = 16_777_216;
export const mostDepth: uint32 = 128;
export const mostValues: uint32 = 250_000;

export class Trouble {
    issue: JsonIssue | null;

    constructor() {
        this.issue = null;
    }

    report(this: mut<Trouble>, code: string, start: uint32, end: uint32): void {
        if (this.issue !== null) return;
        this.issue = new JsonIssue(copy(code), new Span(start, end), null);
    }

    reportRelated(this: mut<Trouble>, code: string, start: uint32, end: uint32, related: Span): void {
        if (this.issue !== null) return;
        this.issue = new JsonIssue(copy(code), new Span(start, end), related);
    }
}
