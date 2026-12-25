// Owns the thin JavaScript platform bridge for the fetch family.
import {
    beginBody,
    bodyIterable,
    cancelWrapper,
    errorText,
    headerPairsOf,
    invalidValue,
    readAllFrom,
    readChunkFrom,
    requestError,
    wrapRequest,
    wrapResponse
} from "./internal/fetch-native.mjs";

// Headers

export function nativeHeadersEmpty() {
    return new Headers();
}

export function nativeHeadersFromPairs(pairs) {
    try {
        return new Headers(pairs.map(pair => [pair.name, pair.value]));
    } catch (error) {
        throw invalidValue(error, "Invalid header");
    }
}

export function nativeHeadersClone(headers) {
    try {
        return new Headers(headers);
    } catch (error) {
        throw invalidValue(error, "Invalid header");
    }
}

export function nativeHeadersAppend(headers, name, value) {
    try {
        headers.append(name, value);
    } catch (error) {
        throw invalidValue(error, "Invalid header");
    }
}

export function nativeHeadersSet(headers, name, value) {
    try {
        headers.set(name, value);
    } catch (error) {
        throw invalidValue(error, "Invalid header");
    }
}

export function nativeHeadersDelete(headers, name) {
    try {
        headers.delete(name);
    } catch (error) {
        throw invalidValue(error, "Invalid header");
    }
}

export function nativeHeadersGet(headers, name) {
    try {
        return headers.get(name);
    } catch (error) {
        throw invalidValue(error, "Invalid header");
    }
}

export function nativeHeadersHas(headers, name) {
    try {
        return headers.has(name);
    } catch (error) {
        throw invalidValue(error, "Invalid header");
    }
}

export function nativeHeadersGetSetCookie(headers) {
    return headers.getSetCookie();
}

export function nativeHeadersEntries(headers) {
    return headerPairsOf(headers);
}

// Blob and File

export function nativeBlobCreateBytes(data, mediaType) {
    return { bytes: new Uint8Array(data), type: mediaType, name: null, lastModified: null };
}

export function nativeFileCreate(data, name, mediaType, lastModified) {
    return { bytes: new Uint8Array(data), type: mediaType, name, lastModified };
}

export function nativeBlobSize(blob) {
    return BigInt(blob.bytes.length);
}

export function nativeBlobType(blob) {
    return blob.type;
}

export function nativeBlobStream(blob) {
    return new Blob([blob.bytes], { type: blob.type }).stream();
}

export function nativeBlobReadBytes(blob) {
    return new Uint8Array(blob.bytes);
}

export function nativeBlobSlice(blob, start, end, mediaType) {
    return {
        bytes: blob.bytes.subarray(Number(start), Number(end)),
        type: mediaType,
        name: null,
        lastModified: null
    };
}

export function nativeFileName(blob) {
    return typeof blob.name === "string" ? blob.name : "";
}

export function nativeFileLastModified(blob) {
    return typeof blob.lastModified === "bigint"
        ? blob.lastModified
        : BigInt(blob.lastModified === null || blob.lastModified === undefined ? 0 : blob.lastModified);
}

// FormData

function setFormEntry(form, entry) {
    const at = form.entries.findIndex(item => item.name === entry.name);
    if (at < 0) {
        form.entries.push(entry);
        return;
    }
    form.entries[at] = entry;
    for (let i = form.entries.length - 1; i >= 0; i -= 1) {
        if (i !== at && form.entries[i].name === entry.name) form.entries.splice(i, 1);
    }
}

function textEntry(name, text) {
    return { name, text, bytes: null, fileName: null, mediaType: "" };
}

function byteEntry(name, data, mediaType, fileName) {
    return { name, text: null, bytes: new Uint8Array(data), fileName, mediaType };
}

function platformFormData(form) {
    const result = new FormData();
    for (const entry of form.entries) {
        if (entry.text !== null) {
            result.append(entry.name, entry.text);
        } else {
            const blob = new Blob([entry.bytes], { type: entry.mediaType });
            result.append(entry.name, blob, entry.fileName === null ? "blob" : entry.fileName);
        }
    }
    return result;
}

export function nativeFormDataEmpty() {
    return { entries: [] };
}

export function nativeFormDataAppendText(form, name, text) {
    form.entries.push(textEntry(name, text));
}

export function nativeFormDataSetText(form, name, text) {
    setFormEntry(form, textEntry(name, text));
}

export function nativeFormDataAppendBytes(form, name, data, fileName) {
    form.entries.push(byteEntry(name, data, "", fileName));
}

export function nativeFormDataSetBytes(form, name, data, fileName) {
    setFormEntry(form, byteEntry(name, data, "", fileName));
}

export function nativeFormDataAppendBlob(form, name, blob, fileName) {
    form.entries.push({ name, text: null, bytes: blob.bytes, mediaType: blob.type, fileName });
}

export function nativeFormDataSetBlob(form, name, blob, fileName) {
    setFormEntry(form, { name, text: null, bytes: blob.bytes, mediaType: blob.type, fileName });
}

export function nativeFormDataDelete(form, name) {
    form.entries = form.entries.filter(entry => entry.name !== name);
}

export function nativeFormDataEntries(form) {
    return form.entries.map(entry => ({
        name: entry.name,
        text: entry.text,
        bytes: entry.bytes !== null,
        fileName: entry.fileName
    }));
}

export function nativeFormDataBytesAt(form, index) {
    const entry = form.entries[Number(index)];
    return new Uint8Array(entry.bytes === null ? new Uint8Array(0) : entry.bytes);
}

export async function nativeParseFormData(bytes, contentType) {
    try {
        const blob = new Blob([bytes], { type: contentType });
        const init = {};
        if (contentType !== "") init.headers = { "content-type": contentType };
        const response = new Response(blob, init);
        const parsed = await response.formData();
        const entries = [];
        for (const pair of parsed) {
            const name = pair[0];
            const value = pair[1];
            if (typeof value === "string") {
                entries.push({ name, text: value, bytes: null, fileName: null, mediaType: "" });
            } else {
                const data = new Uint8Array(await value.arrayBuffer());
                const fileName = typeof value.name === "string" ? value.name : "blob";
                const mediaType = typeof value.type === "string" ? value.type : "";
                entries.push({ name, text: null, bytes: data, fileName, mediaType });
            }
        }
        return { entries };
    } catch (error) {
        throw invalidValue(error, "Invalid form data");
    }
}

// Guard

export function nativeFetchGuardCreate() {
    return {
        controller: new AbortController(),
        response: null,
        request: null,
        canceled: false,
        finished: false,
        message: ""
    };
}

export function nativeRequestGuard(request) {
    return {
        controller: null,
        response: null,
        request,
        canceled: false,
        finished: false,
        message: ""
    };
}

export function nativeResponseGuard(response) {
    return {
        controller: null,
        response,
        request: null,
        canceled: false,
        finished: false,
        message: ""
    };
}

export function nativeFetchGuardCancel(guard, message) {
    if (guard === null || guard === undefined) return;
    if (guard.canceled || guard.finished) return;
    guard.canceled = true;
    const text = typeof message === "string" ? message : "";
    guard.message = text.length > 0 ? text : "AbortError";
    if (guard.response !== null) {
        const response = guard.response;
        guard.response = null;
        cancelWrapper(response, text);
        return;
    }
    if (guard.request !== null) {
        const request = guard.request;
        guard.request = null;
        cancelWrapper(request, text);
        return;
    }
    if (guard.controller !== null) {
        const controller = guard.controller;
        guard.controller = null;
        try {
            controller.abort(new Error(guard.message));
        } catch {
        }
    }
}

export function nativeFetchGuardFinish(guard) {
    if (guard === null || guard === undefined) return;
    guard.finished = true;
    guard.response = null;
    guard.request = null;
    guard.controller = null;
}

export async function nativeFetch(request, guard) {
    try {
        const controller = guard.controller;
        const options = {};
        if (controller !== null) options.signal = controller.signal;
        const response = await fetch(request.request, options);
        const wrapped = wrapResponse(response);
        guard.response = wrapped;
        guard.controller = null;
        guard.request = null;
        return wrapped;
    } catch (error) {
        if (guard.canceled && guard.response === null) {
            throw new Error(guard.message !== "" ? guard.message : "AbortError");
        }
        throw new Error(errorText(error, "Network request failed"));
    }
}

// Request

function requestInitFrom(method, headersPairs, body, redirect, mode, credentials,
    cache, integrity, keepalive, referrer, referrerPolicy, duplex, priority) {
    const init = {};
    if (method !== null) init.method = method;
    if (headersPairs !== null) init.headers = new Headers(headersPairs.map(pair => [pair.name, pair.value]));
    if (body !== null) init.body = body;
    if (redirect !== null) init.redirect = redirect;
    if (mode !== null) init.mode = mode;
    if (credentials !== null) init.credentials = credentials;
    if (cache !== null) init.cache = cache;
    if (integrity !== null) init.integrity = integrity;
    if (keepalive !== null) init.keepalive = keepalive;
    if (referrer !== null) init.referrer = referrer;
    if (referrerPolicy !== null) init.referrerPolicy = referrerPolicy;
    if (duplex !== null) init.duplex = duplex;
    if (priority !== null) init.priority = priority;
    return init;
}

export function nativeRequestCreate(base, url, method, headersPairs, bodyText, bodyBytes,
    bodyForm, redirect, mode, credentials, cache, integrity, keepalive, referrer,
    referrerPolicy, duplex, priority) {
    try {
        let body = null;
        if (bodyText !== null) body = bodyText;
        else if (bodyBytes !== null) body = bodyBytes;
        else if (bodyForm !== null) body = platformFormData(bodyForm);
        const init = requestInitFrom(method, headersPairs, body, redirect, mode, credentials,
            cache, integrity, keepalive, referrer, referrerPolicy, duplex, priority);
        const request = base !== null ? new Request(base.request, init) : new Request(url, init);
        return wrapRequest(request);
    } catch (error) {
        throw requestError(error);
    }
}

export function nativeRequestCreateStream(base, url, method, headersPairs, sequence, blobType,
    redirect, mode, credentials, cache, integrity, keepalive, referrer, referrerPolicy,
    duplex, priority) {
    try {
        const init = requestInitFrom(method, headersPairs, ReadableStream.from(sequence),
            redirect, mode, credentials, cache, integrity, keepalive, referrer, referrerPolicy,
            duplex !== null ? duplex : "half", priority);
        const request = base !== null ? new Request(base.request, init) : new Request(url, init);
        if (blobType !== "" && !request.headers.has("content-type")) {
            request.headers.append("content-type", blobType);
        }
        return wrapRequest(request);
    } catch (error) {
        throw requestError(error);
    }
}

export function nativeRequestDetails(request) {
    const value = request.request;
    return {
        url: typeof value.url === "string" ? value.url : "",
        method: typeof value.method === "string" ? value.method : "GET",
        redirect: typeof value.redirect === "string" ? value.redirect : "follow",
        mode: typeof value.mode === "string" ? value.mode : "cors",
        credentials: typeof value.credentials === "string" ? value.credentials : "same-origin",
        cache: typeof value.cache === "string" ? value.cache : "default",
        integrity: typeof value.integrity === "string" ? value.integrity : "",
        keepalive: value.keepalive === true,
        destination: typeof value.destination === "string" ? value.destination : "",
        referrer: typeof value.referrer === "string" ? value.referrer : "about:client",
        referrerPolicy: typeof value.referrerPolicy === "string" ? value.referrerPolicy : ""
    };
}

export function nativeRequestHeaderPairs(request) {
    return headerPairsOf(request.request.headers);
}

export function nativeRequestUsed(request) {
    return request.used === true || request.request.bodyUsed === true;
}

export function nativeRequestHasBody(request) {
    const body = request.request.body;
    return body !== null && body !== undefined;
}

export function nativeRequestClone(request) {
    try {
        return wrapRequest(request.request.clone());
    } catch (error) {
        throw requestError(error);
    }
}

export function nativeRequestReplaceHeaders(request, pairs) {
    try {
        new Headers(pairs.map(pair => [pair.name, pair.value]));
        const target = request.request.headers;
        for (const key of Array.from(target.keys())) target.delete(key);
        for (const pair of pairs) target.append(pair.name, pair.value);
    } catch (error) {
        throw invalidValue(error, "Invalid headers");
    }
}

export async function nativeRequestReadAll(request) {
    return readAllFrom(request);
}

export function nativeRequestTakeSequence(request) {
    beginBody(request, "stream");
    return bodyIterable(request);
}

// Response

function responseInitFrom(status, statusText, headerPairs) {
    const init = { status, statusText };
    if (headerPairs !== null) init.headers = new Headers(headerPairs.map(pair => [pair.name, pair.value]));
    return init;
}

export function nativeResponseCreate(bodyText, bodyForm, status, statusText, headerPairs) {
    try {
        let body = null;
        if (bodyText !== null) body = bodyText;
        else if (bodyForm !== null) body = platformFormData(bodyForm);
        return wrapResponse(new Response(body, responseInitFrom(status, statusText, headerPairs)));
    } catch (error) {
        throw invalidValue(error, "Invalid response");
    }
}

export function nativeResponseCreateBytes(body, status, statusText, headerPairs) {
    try {
        return wrapResponse(new Response(
            body, responseInitFrom(status, statusText, headerPairs)));
    } catch (error) {
        throw invalidValue(error, "Invalid response");
    }
}

export function nativeResponseCreateStream(sequence, blobType, status, statusText, headerPairs) {
    try {
        const response = new Response(ReadableStream.from(sequence),
            responseInitFrom(status, statusText, headerPairs));
        if (blobType !== "" && !response.headers.has("content-type")) {
            response.headers.append("content-type", blobType);
        }
        return wrapResponse(response);
    } catch (error) {
        throw invalidValue(error, "Invalid response");
    }
}

export function nativeResponseRedirect(url, status) {
    try {
        return wrapResponse(Response.redirect(url, status));
    } catch (error) {
        throw invalidValue(error, "Invalid redirect");
    }
}

export function nativeResponseError() {
    return wrapResponse(Response.error());
}

export function nativeResponseDetails(response) {
    const value = response.response;
    return {
        status: typeof value.status === "number" ? value.status : 0,
        statusText: typeof value.statusText === "string" ? value.statusText : "",
        ok: value.ok === true,
        url: typeof value.url === "string" ? value.url : "",
        redirected: value.redirected === true,
        type: typeof value.type === "string" ? value.type : "default"
    };
}

export function nativeResponseHeaderPairs(response) {
    return headerPairsOf(response.response.headers);
}

export function nativeResponseUsed(response) {
    return response.used === true || response.response.bodyUsed === true;
}

export function nativeResponseHasBody(response) {
    const body = response.response.body;
    return body !== null && body !== undefined;
}

export function nativeResponseClone(response) {
    try {
        return wrapResponse(response.response.clone());
    } catch (error) {
        throw requestError(error);
    }
}

export async function nativeResponseReadAll(response) {
    return readAllFrom(response);
}

export async function nativeResponseReadChunk(response) {
    beginBody(response, "chunk");
    const result = await readChunkFrom(response);
    if (result.done) return { done: true, value: null };
    return { done: false, value: result.value };
}

export function nativeResponseTakeSequence(response) {
    beginBody(response, "stream");
    return bodyIterable(response);
}

export function nativeResponseCancel(response) {
    cancelWrapper(response, "");
}
