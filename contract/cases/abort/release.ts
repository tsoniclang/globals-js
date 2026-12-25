import { AbortController, console } from "js:globals";

class Note {
    readonly name: string;

    constructor(name: string) {
        this.name = name;
    }

    show(): void { console.log("called " + this.name); }

    @drop
    release(this: mut<Note>): void {
        try { console.log("released " + this.name); } catch {}
    }
}

export function main(): void {
    let controller = new AbortController();
    let signal = controller.signal;
    const skipped = new Note("removed");
    let token = signal.onAbort(move((): void => { skipped.show(); }));
    token.close();
    token.close();
    const active = new Note("fired");
    let fired = signal.onAbort(move((): void => { active.show(); }));
    controller.abort();
    controller.abort();
    fired.close();
    const late = new Note("late");
    signal.onAbort(move((): void => { late.show(); }));
}
