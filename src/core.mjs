export function nativeEncodeURI(text) {
    return encodeURI(text);
}

export function nativeDecodeURI(text) {
    return decodeURI(text);
}

export function nativeEscape(text) {
    return escape(text);
}

export function nativeUnescape(text) {
    const result = unescape(text);
    if (!result.isWellFormed()) throw new Error("URI malformed");
    return result;
}

export function nativeAtob(data) {
    try {
        return atob(data);
    } catch {
        throw new Error("ERR_INVALID_CHARACTER: The base64 text is not valid");
    }
}

export function nativeBtoa(data) {
    try {
        return btoa(data);
    } catch {
        throw new Error("ERR_INVALID_CHARACTER: The text contains a character above 0xFF");
    }
}

export function nativeParseFloat(text) {
    return parseFloat(text);
}
