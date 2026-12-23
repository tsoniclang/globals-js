// The place in JSON text and its UTF-16 offset.

function codeUnits(code: uint32): uint32 {
    return code > 0xffff ? 2 : 1;
}

export class Cursor {
    private readonly text: string;
    private at: Position;
    private offset16: uint32;

    constructor(text: string, at: Position) {
        this.text = text;
        this.at = at;
        this.offset16 = text.offset16(at);
    }

    code(): uint32 | null {
        return this.at.code;
    }

    next(this: mut<Cursor>): void {
        const code = this.at.code;
        if (code === null) return;
        const after = this.at.next();
        if (after === null) return;
        this.offset16 += codeUnits(code);
        this.at = after;
    }

    take(this: mut<Cursor>, code: uint32): boolean {
        const current = this.at.code;
        if (current === null || current !== code) return false;
        this.next();
        return true;
    }

    position(): Position {
        return this.at;
    }

    offset(): uint32 {
        return this.offset16;
    }

    goTo(this: mut<Cursor>, to: Position): void {
        while (this.at < to) this.next();
        while (to < this.at) this.previous();
    }

    skipSpace(this: mut<Cursor>): void {
        while (true) {
            const current = this.at.code;
            if (current === null) return;
            if (current !== 32 && current !== 9 && current !== 10 && current !== 13) return;
            this.next();
        }
    }

    since(from: Position): string {
        return this.text.slice(from, this.at);
    }

    private previous(this: mut<Cursor>): void {
        const before = this.at.previous();
        if (before === null) return;
        const code = before.code;
        if (code === null) return;
        this.offset16 -= codeUnits(code);
        this.at = before;
    }
}
