// Owns Event, EventTarget and the shared EventSubscription in pure Tsonic.
import { reportError } from "./subscriptions/report";
import { performance } from "./performance";
import type { AbortSignal } from "./abort";
import {
    closedSubscriptionHandle,
    SubscriptionHandle
} from "./subscriptions/handle";

export class EventInit {
    bubbles: boolean | null;
    cancelable: boolean | null;
    composed: boolean | null;

    constructor() {
        this.bubbles = null;
        this.cancelable = null;
        this.composed = null;
    }
}

export class Event {
    readonly type: string;
    readonly bubbles: boolean;
    readonly cancelable: boolean;
    readonly composed: boolean;
    readonly timeStamp: float64;
    readonly isTrusted: boolean;
    private destination: EventTarget | null;
    private active: boolean;
    private prevented: boolean;
    private immediate: boolean;

    constructor(type: string) {
        this.type = type;
        this.bubbles = false;
        this.cancelable = false;
        this.composed = false;
        this.timeStamp = performance.now();
        this.isTrusted = false;
        this.destination = null;
        this.active = false;
        this.prevented = false;
        this.immediate = false;
    }

    constructor(type: string, init: EventInit) {
        this.type = type;
        this.bubbles = init.bubbles ?? false;
        this.cancelable = init.cancelable ?? false;
        this.composed = init.composed ?? false;
        this.timeStamp = performance.now();
        this.isTrusted = false;
        this.destination = null;
        this.active = false;
        this.prevented = false;
        this.immediate = false;
    }

    target(): EventTarget | null { return copy(this.destination); }

    currentTarget(): EventTarget | null {
        if (!this.active) return null;
        return copy(this.destination);
    }

    defaultPrevented(): boolean { return this.prevented; }

    preventDefault(this: mut<Event>): void {
        if (this.cancelable) this.prevented = true;
    }

    // There are no ancestors to visit on a standalone EventTarget.
    stopPropagation(this: mut<Event>): void {}

    stopImmediatePropagation(this: mut<Event>): void { this.immediate = true; }

    composedPath(): EventTarget[] {
        let result: EventTarget[] = [];
        const current = this.currentTarget();
        if (current !== null) result.add(move(current));
        return move(result);
    }

    deliver(this: mut<Event>, delivery: Delivery): boolean {
        if (this.active) throw new Error("ERR_EVENT_RECURSION: Event is already being dispatched");
        this.destination = copy(delivery.target);
        this.active = true;
        try {
            for (const item of delivery.items) {
                if (this.immediate) break;
                if (item.subscription.isClosed()) continue;
                if (item.once) closeSubscriptionValue(item.subscription);
                try {
                    item.callback.value.listener(this);
                } catch (error) {
                    reportError(move(error));
                }
            }
        } finally {
            this.active = false;
            this.immediate = false;
        }
        return !this.prevented;
    }
}

class Delivery {
    readonly target: EventTarget;
    readonly items: DispatchItem[];

    constructor(target: EventTarget, items: owned<DispatchItem[]>) {
        this.target = copy(target);
        this.items = move(items);
    }
}

export class AddEventListenerOptions {
    once: boolean | null;
    signal: AbortSignal | null;

    constructor() {
        this.once = null;
        this.signal = null;
    }
}

class ListenerCallback {
    readonly listener: (event: mut<Event>) => void;

    constructor(listener: owned<(event: mut<Event>) => void>) {
        this.listener = move(listener);
    }
}

class ListenerEntry {
    readonly id: uint32;
    readonly type: string;
    readonly once: boolean;
    readonly callback: Shared<ListenerCallback>;
    readonly subscription: EventSubscription;
    signalLink: EventSubscription | null;

    constructor(
        id: uint32,
        type: string,
        once: boolean,
        callback: Shared<ListenerCallback>,
        subscription: EventSubscription
    ) {
        this.id = id;
        this.type = type;
        this.once = once;
        this.callback = copy(callback);
        this.subscription = copy(subscription);
        this.signalLink = null;
    }
}

class DispatchItem {
    readonly callback: Shared<ListenerCallback>;
    readonly once: boolean;
    readonly subscription: EventSubscription;

    constructor(
        callback: Shared<ListenerCallback>,
        once: boolean,
        subscription: EventSubscription
    ) {
        this.callback = copy(callback);
        this.once = once;
        this.subscription = copy(subscription);
    }
}

class TargetState {
    nextId: uint32;
    entries: ListenerEntry[];

    constructor() {
        let entries: ListenerEntry[] = [];
        this.nextId = 1;
        this.entries = move(entries);
    }
}

function closedSubscription(): EventSubscription {
    const handle = closedSubscriptionHandle();
    return new EventSubscription(handle);
}

function closeSubscriptionValue(subscription: EventSubscription): void {
    let current = copy(subscription);
    current.close();
}

function allocateId(state: Shared<Mutex<TargetState>>): uint32 {
    let id: uint32 = 0;
    {
        using guard = state.value.lock();
        id = guard.value.nextId;
        guard.value.nextId = guard.value.nextId + 1;
    }
    return id;
}

function addEntry(
    state: Shared<Mutex<TargetState>>,
    id: uint32,
    type: string,
    once: boolean,
    callback: Shared<ListenerCallback>,
    subscription: EventSubscription
): void {
    const entry = new ListenerEntry(id, type, once, callback, subscription);
    {
        using guard = state.value.lock();
        guard.value.entries.add(move(entry));
    }
}

function setSignalLink(
    state: Shared<Mutex<TargetState>>,
    id: uint32,
    link: EventSubscription
): void {
    {
        using guard = state.value.lock();
        let i: uint32 = 0;
        while (i < guard.value.entries.count) {
            if (guard.value.entries[i].id === id) {
                guard.value.entries[i].signalLink = copy(link);
                break;
            }
            i += 1;
        }
    }
}

function detachEntry(weak: Weak<Mutex<TargetState>>, id: uint32): void {
    const state = weak.upgrade();
    if (state === null) return;
    let removed: ListenerEntry | null = null;
    {
        using guard = state.value.lock();
        let i: uint32 = 0;
        while (i < guard.value.entries.count) {
            if (guard.value.entries[i].id === id) {
                removed = guard.value.entries.remove(i);
                break;
            }
            i += 1;
        }
    }
    if (removed !== null) {
        if (removed.signalLink !== null) {
            closeSubscriptionValue(removed.signalLink);
        }
    }
}

function addListener(
    state: Shared<Mutex<TargetState>>,
    type: string,
    listener: owned<(event: mut<Event>) => void>,
    once: boolean,
    signal: AbortSignal | null
): EventSubscription {
    if (signal !== null && signal.aborted()) {
        return closedSubscription();
    }
    const callback = new Shared<ListenerCallback>(new ListenerCallback(move(listener)));
    const id = allocateId(state);
    const entryId = id;
    const weakState = state.weak();
    const handle = new SubscriptionHandle(move((): void => {
        detachEntry(weakState, entryId);
    }));
    const subscription = new EventSubscription(handle);
    addEntry(state, id, type, once, callback, subscription);
    if (signal !== null) {
        let mutableSignal: AbortSignal = signal;
        const eventHandle = copy(handle);
        const abortListener = move((): void => {
            eventHandle.close();
        });
        const link = mutableSignal.onAbort(move(abortListener));
        if (link.isClosed()) {
            closeSubscriptionValue(subscription);
        } else {
            setSignalLink(state, id, link);
        }
    }
    return move(subscription);
}

export class EventTarget implements Copyable {
    private readonly state: Shared<Mutex<TargetState>>;

    constructor() {
        this.state = new Shared<Mutex<TargetState>>(
            new Mutex<TargetState>(new TargetState())
        );
    }

    addEventListener(
        this: mut<EventTarget>,
        type: string,
        listener: owned<(event: mut<Event>) => void>
    ): EventSubscription {
        return addListener(this.state, type, move(listener), false, null);
    }

    addEventListener(
        this: mut<EventTarget>,
        type: string,
        listener: owned<(event: mut<Event>) => void>,
        options: AddEventListenerOptions
    ): EventSubscription {
        const once = options.once ?? false;
        const signal = options.signal;
        return addListener(this.state, type, move(listener), once, signal);
    }

    dispatchEvent(this: mut<EventTarget>, event: mut<Event>): boolean {
        let items: DispatchItem[] = [];
        {
            using guard = this.state.value.lock();
            let i: uint32 = 0;
            while (i < guard.value.entries.count) {
                if (guard.value.entries[i].type === event.type) {
                    items.add(new DispatchItem(
                        guard.value.entries[i].callback,
                        guard.value.entries[i].once,
                        guard.value.entries[i].subscription
                    ));
                }
                i += 1;
            }
        }
        const delivery = new Delivery(this, move(items));
        return event.deliver(delivery);
    }
}

export class EventSubscription implements Copyable {
    private readonly handle: SubscriptionHandle;

    constructor(handle: SubscriptionHandle) {
        this.handle = copy(handle);
    }

    close(this: mut<EventSubscription>): void {
        this.handle.close();
    }

    isClosed(): boolean {
        return this.handle.isClosed();
    }
}
