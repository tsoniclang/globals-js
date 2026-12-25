// Owns Request, its platform handle and its construction helpers.
import { FetchInput } from "../internal/fetch";
import type { AbortSignal } from "../abort";
import { ReadableStream } from "../streams";
import type { URL } from "../url";
import type {
    NativeFormData,
    NativeRequest
} from "../internal/fetch";
import type { RequestInit } from "./model";
import { Blob, Headers, recordsOf, headersFromRecords } from "./entities";
import type { HeaderRecord } from "./entities";
import {
    BodyHold,
    ReadCancel,
    createRequestGuard
} from "./body";
import {
    checkCache,
    checkCredentials,
    checkDuplex,
    checkMode,
    checkPriority,
    checkRedirect,
    checkReferrerPolicy,
    decodeUtf8,
    linkedSignal
} from "./helpers";
import { FormData, nativeFormFromPublic, parseFormData } from "./formdata";

type RequestDetails = {
    url: string, method: string, redirect: string, mode: string, credentials: string,
    cache: string, integrity: string, keepalive: boolean, destination: string,
    referrer: string, referrerPolicy: string
};

declare function nativeRequestCreate(
    base: NativeRequest | null, url: string, method: string | null,
    headersPairs: HeaderRecord[] | null, bodyText: string | null, bodyBytes: uint8[] | null,
    bodyForm: NativeFormData | null, redirect: string | null, mode: string | null,
    credentials: string | null, cache: string | null, integrity: string | null,
    keepalive: boolean | null, referrer: string | null, referrerPolicy: string | null,
    duplex: string | null, priority: string | null
): NativeRequest;
declare function nativeRequestCreateStream(
    base: NativeRequest | null, url: string, method: string | null,
    headersPairs: HeaderRecord[] | null, sequence: owned<AsyncSequence<uint8[]>>,
    blobType: string, redirect: string | null, mode: string | null,
    credentials: string | null, cache: string | null, integrity: string | null,
    keepalive: boolean | null, referrer: string | null, referrerPolicy: string | null,
    duplex: string | null, priority: string | null
): NativeRequest;
declare function nativeRequestDetails(request: NativeRequest): RequestDetails;
declare function nativeRequestHeaderPairs(request: NativeRequest): HeaderRecord[];
declare function nativeRequestUsed(request: NativeRequest): boolean;
declare function nativeRequestHasBody(request: NativeRequest): boolean;
declare function nativeRequestClone(request: NativeRequest): NativeRequest;
declare function nativeRequestReplaceHeaders(request: NativeRequest, pairs: HeaderRecord[]): void;
declare function nativeRequestReadAll(request: NativeRequest): Task<uint8[]>;
declare function nativeRequestTakeSequence(request: NativeRequest): AsyncSequence<uint8[]>;

export function createNativeRequest(
    base: NativeRequest | null,
    url: string,
    init: RequestInit | null
): NativeRequest {
    let method: string | null = null;
    let headerPairs: HeaderRecord[] | null = null;
    let redirect: string | null = null;
    let mode: string | null = null;
    let credentials: string | null = null;
    let cache: string | null = null;
    let integrity: string | null = null;
    let keepalive: boolean | null = null;
    let referrer: string | null = null;
    let referrerPolicy: string | null = null;
    let duplex: string | null = null;
    let priority: string | null = null;
    if (init !== null) {
        method = init.method;
        if (init.headers !== null) headerPairs = recordsOf(init.headers);
        redirect = checkRedirect(init.redirect);
        mode = checkMode(init.mode);
        credentials = checkCredentials(init.credentials);
        cache = checkCache(init.cache);
        integrity = init.integrity;
        keepalive = init.keepalive;
        referrer = init.referrer;
        referrerPolicy = checkReferrerPolicy(init.referrerPolicy);
        duplex = checkDuplex(init.duplex);
        priority = checkPriority(init.priority);
        if (init.body !== null) {
            if (is<string>(init.body)) {
                return nativeRequestCreate(base, url, method, headerPairs, init.body, null, null,
                    redirect, mode, credentials, cache, integrity, keepalive, referrer,
                    referrerPolicy, duplex, priority);
            }
            if (is<uint8[]>(init.body)) {
                return nativeRequestCreate(base, url, method, headerPairs, null, init.body, null,
                    redirect, mode, credentials, cache, integrity, keepalive, referrer,
                    referrerPolicy, duplex, priority);
            }
            if (is<FormData>(init.body)) {
                let form = nativeFormFromPublic(init.body);
                return nativeRequestCreate(base, url, method, headerPairs, null, null, form,
                    redirect, mode, credentials, cache, integrity, keepalive, referrer,
                    referrerPolicy, duplex, priority);
            }
            if (is<Blob>(init.body)) {
                let stream = init.body.stream();
                let sequence = stream.values();
                return nativeRequestCreateStream(base, url, method, headerPairs, move(sequence),
                    init.body.type, redirect, mode, credentials, cache, integrity, keepalive,
                    referrer, referrerPolicy, duplex, priority);
            }
            if (is<ReadableStream>(init.body)) {
                let sequence = init.body.values();
                return nativeRequestCreateStream(base, url, method, headerPairs, move(sequence),
                    "", redirect, mode, credentials, cache, integrity, keepalive,
                    referrer, referrerPolicy, duplex, priority);
            }
        }
    }
    return nativeRequestCreate(base, url, method, headerPairs, null, null, null,
        redirect, mode, credentials, cache, integrity, keepalive, referrer,
        referrerPolicy, duplex, priority);
}

export class Request implements ImplicitlyCopyable {
    private readonly handle: NativeRequest;
    readonly url: string;
    readonly method: string;
    readonly headers: Headers;
    readonly redirect: string;
    readonly mode: string;
    readonly credentials: string;
    readonly cache: string;
    readonly integrity: string;
    readonly keepalive: boolean;
    readonly destination: string;
    readonly referrer: string;
    readonly referrerPolicy: string;
    readonly signal: AbortSignal;

    constructor(input: string) {
        const handle = createNativeRequest(null, input, null);
        const signal = linkedSignal(null);
        const info = nativeRequestDetails(handle);
        this.handle = handle; this.signal = signal;
        this.url = info.url; this.method = info.method; this.redirect = info.redirect; this.mode = info.mode;
        this.credentials = info.credentials; this.cache = info.cache; this.integrity = info.integrity;
        this.keepalive = info.keepalive; this.destination = info.destination; this.referrer = info.referrer;
        this.referrerPolicy = info.referrerPolicy; this.headers = headersFromRecords(nativeRequestHeaderPairs(handle));
    }

    constructor(input: string, init: RequestInit) {
        const handle = createNativeRequest(null, input, init);
        const signal = linkedSignal(init.signal);
        const info = nativeRequestDetails(handle);
        this.handle = handle; this.signal = signal;
        this.url = info.url; this.method = info.method; this.redirect = info.redirect; this.mode = info.mode;
        this.credentials = info.credentials; this.cache = info.cache; this.integrity = info.integrity;
        this.keepalive = info.keepalive; this.destination = info.destination; this.referrer = info.referrer;
        this.referrerPolicy = info.referrerPolicy; this.headers = headersFromRecords(nativeRequestHeaderPairs(handle));
    }

    constructor(input: URL) {
        const handle = createNativeRequest(null, input.href(), null);
        const signal = linkedSignal(null);
        const info = nativeRequestDetails(handle);
        this.handle = handle; this.signal = signal;
        this.url = info.url; this.method = info.method; this.redirect = info.redirect; this.mode = info.mode;
        this.credentials = info.credentials; this.cache = info.cache; this.integrity = info.integrity;
        this.keepalive = info.keepalive; this.destination = info.destination; this.referrer = info.referrer;
        this.referrerPolicy = info.referrerPolicy; this.headers = headersFromRecords(nativeRequestHeaderPairs(handle));
    }

    constructor(input: URL, init: RequestInit) {
        const handle = createNativeRequest(null, input.href(), init);
        const signal = linkedSignal(init.signal);
        const info = nativeRequestDetails(handle);
        this.handle = handle; this.signal = signal;
        this.url = info.url; this.method = info.method; this.redirect = info.redirect; this.mode = info.mode;
        this.credentials = info.credentials; this.cache = info.cache; this.integrity = info.integrity;
        this.keepalive = info.keepalive; this.destination = info.destination; this.referrer = info.referrer;
        this.referrerPolicy = info.referrerPolicy; this.headers = headersFromRecords(nativeRequestHeaderPairs(handle));
    }

    constructor(input: Request) {
        nativeRequestReplaceHeaders(input.handle, recordsOf(input.headers));
        const handle = createNativeRequest(input.handle, "", null);
        const signal = linkedSignal(input.signal);
        const info = nativeRequestDetails(handle);
        this.handle = handle; this.signal = signal;
        this.url = info.url; this.method = info.method; this.redirect = info.redirect; this.mode = info.mode;
        this.credentials = info.credentials; this.cache = info.cache; this.integrity = info.integrity;
        this.keepalive = info.keepalive; this.destination = info.destination; this.referrer = info.referrer;
        this.referrerPolicy = info.referrerPolicy; this.headers = headersFromRecords(nativeRequestHeaderPairs(handle));
    }

    constructor(input: Request, init: RequestInit) {
        nativeRequestReplaceHeaders(input.handle, recordsOf(input.headers));
        const handle = createNativeRequest(input.handle, "", init);
        const source = init.signal !== null ? init.signal : input.signal;
        const signal = linkedSignal(source);
        const info = nativeRequestDetails(handle);
        this.handle = handle; this.signal = signal;
        this.url = info.url; this.method = info.method; this.redirect = info.redirect; this.mode = info.mode;
        this.credentials = info.credentials; this.cache = info.cache; this.integrity = info.integrity;
        this.keepalive = info.keepalive; this.destination = info.destination; this.referrer = info.referrer;
        this.referrerPolicy = info.referrerPolicy; this.headers = headersFromRecords(nativeRequestHeaderPairs(handle));
    }

    private constructor(handle: NativeRequest, signal: AbortSignal) {
        const info = nativeRequestDetails(handle);
        this.handle = handle; this.signal = signal;
        this.url = info.url; this.method = info.method; this.redirect = info.redirect; this.mode = info.mode;
        this.credentials = info.credentials; this.cache = info.cache; this.integrity = info.integrity;
        this.keepalive = info.keepalive; this.destination = info.destination; this.referrer = info.referrer;
        this.referrerPolicy = info.referrerPolicy; this.headers = headersFromRecords(nativeRequestHeaderPairs(handle));
    }

    prepare(target: mut<FetchInput<NativeRequest>>): void {
        if (this.bodyUsed()) throw new Error("ERR_BODY_USED: The request body has already been used");
        nativeRequestReplaceHeaders(this.handle, recordsOf(this.headers));
        target.value = this.handle;
    }

    bodyUsed(): boolean {
        return nativeRequestUsed(this.handle);
    }

    body(this: mut<Request>): ReadableStream | null {
        if (!nativeRequestHasBody(this.handle)) return null;
        let sequence = nativeRequestTakeSequence(this.handle);
        return new ReadableStream(move(sequence), new BodyHold(createRequestGuard(this.handle), null));
    }

    values(this: mut<Request>): AsyncSequence<uint8[]> | null {
        if (!nativeRequestHasBody(this.handle)) return null;
        let sequence = nativeRequestTakeSequence(this.handle);
        return move(sequence);
    }

    async bytes(this: mut<Request>): Task<uint8[]> {
        const handle = this.handle;
        const guard = createRequestGuard(handle);
        let active = new ReadCancel(guard, null);
        try {
            const data = await nativeRequestReadAll(handle);
            active.finish();
            return move(data);
        } catch (error) {
            active.complete();
            throw move(error);
        }
    }

    async text(this: mut<Request>): Task<string> {
        const task = this.bytes();
        const data = await move(task);
        return decodeUtf8(data);
    }

    async blob(this: mut<Request>): Task<Blob> {
        const type = this.headers.get("content-type") ?? "";
        const task = this.bytes();
        const data = await move(task);
        return new Blob(data, type);
    }

    async formData(this: mut<Request>): Task<FormData> {
        const type = this.headers.get("content-type") ?? "";
        const task = this.bytes();
        const data = await move(task);
        return await parseFormData(move(data), type);
    }

    clone(this: mut<Request>): Request {
        if (this.bodyUsed()) {
            throw new Error("ERR_BODY_USED: Cannot clone a Request whose body has been consumed");
        }
        nativeRequestReplaceHeaders(this.handle, recordsOf(this.headers));
        const handle = nativeRequestClone(this.handle);
        const signal = linkedSignal(this.signal);
        return new Request(handle, signal);
    }
}
