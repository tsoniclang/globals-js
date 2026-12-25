// Retain the platform handle only while it is pending. In particular,
// Node's refresh() could otherwise restart an already fired timeout.
export class NativeTimer {
    timer = null;
    cancelled = false;

    constructor(clear) {
        this.clear = clear;
    }

    cancel() {
        if (this.timer !== null) this.clear(this.timer);
        this.timer = null;
        this.cancelled = true;
    }

    once(callback) {
        return () => {
            this.timer = null;
            callback();
        };
    }
}
