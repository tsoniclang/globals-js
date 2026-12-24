// Owns the JavaScript natives for the standard WebSocket global.

function messageOf(error, fallback) {
    if (error !== null && error !== undefined
        && typeof error.message === "string" && error.message.length > 0) {
        return error.message;
    }
    return fallback;
}

function webSocketClass() {
    const value = globalThis.WebSocket;
    if (typeof value !== "function") {
        throw new Error("ERR_NOT_SUPPORTED: WebSocket is not available on this platform");
    }
    return value;
}

export function nativeWebSocketCreate(url, protocols) {
    const WebSocketClass = webSocketClass();
    try {
        const socket = new WebSocketClass(url, protocols);
        socket.binaryType = "arraybuffer";
        return socket;
    } catch (error) {
        throw new Error("ERR_INVALID_ARG_VALUE: " + messageOf(
            error,
            "Invalid WebSocket URL or protocols"
        ));
    }
}

export function nativeWebSocketUrl(socket) {
    return socket.url;
}

export function nativeWebSocketProtocol(socket) {
    return socket.protocol;
}

export function nativeWebSocketExtensions(socket) {
    return socket.extensions;
}

export function nativeWebSocketReadyState(socket) {
    return socket.readyState;
}

export function nativeWebSocketBufferedAmount(socket) {
    return BigInt(socket.bufferedAmount);
}

export function nativeWebSocketSendText(socket, text) {
    try {
        socket.send(text);
    } catch (error) {
        throw new Error("ERR_INVALID_STATE: " + messageOf(
            error,
            "WebSocket is not open"
        ));
    }
}

export function nativeWebSocketSendBytes(socket, bytes) {
    const copy = new Uint8Array(bytes.length);
    copy.set(bytes);
    try {
        socket.send(copy);
    } catch (error) {
        throw new Error("ERR_INVALID_STATE: " + messageOf(
            error,
            "WebSocket is not open"
        ));
    }
}

export function nativeWebSocketClose(socket) {
    socket.close();
}

export function nativeWebSocketCloseWithCode(socket, code, reason) {
    socket.close(code, reason);
}

function addListener(socket, eventName, listener) {
    const token = {
        socket: socket,
        eventName: eventName,
        handler: null,
        listener: listener
    };
    const handler = event => {
        const current = token.listener;
        if (token.socket === null || current === null) return;
        if (eventName === "close") nativeWebSocketRemove(token);
        current(event);
    };
    token.handler = handler;
    socket.addEventListener(eventName, handler);
    return token;
}

export function nativeWebSocketOnOpen(socket, listener) {
    return addListener(socket, "open", () => {
        listener();
    });
}

export function nativeWebSocketOnMessage(socket, listener) {
    return addListener(socket, "message", event => {
        const data = event.data;
        if (typeof data === "string") {
            listener(true, data, new Uint8Array(0));
            return;
        }
        listener(false, "", new Uint8Array(data));
    });
}

export function nativeWebSocketOnError(socket, listener) {
    return addListener(socket, "error", event => {
        let message = "WebSocket error";
        if (event !== null && event !== undefined) {
            if (event.error !== null && event.error !== undefined
                && typeof event.error.message === "string"
                && event.error.message.length > 0) {
                message = event.error.message;
            } else if (typeof event.message === "string" && event.message.length > 0) {
                message = event.message;
            }
        }
        listener(message);
    });
}

export function nativeWebSocketOnClose(socket, listener) {
    return addListener(socket, "close", event => {
        const code = typeof event.code === "number" ? event.code : 1006;
        const reason = typeof event.reason === "string" ? event.reason : "";
        const wasClean = event.wasClean === true;
        listener(code, reason, wasClean);
    });
}

export function nativeWebSocketRemove(token) {
    if (token.handler !== null && token.socket !== null) {
        token.socket.removeEventListener(token.eventName, token.handler);
    }
    token.handler = null;
    token.listener = null;
    token.socket = null;
}
