// The grammar of JSON numbers.

function isDigit(code: uint32): boolean {
    return code >= 48 && code <= 57;
}

function skipDigits(from: Position): Position | null {
    let at = from;
    while (true) {
        const code = at.code;
        if (code === null || !isDigit(code)) return at;
        const next = at.next();
        if (next === null) return null;
        at = next;
    }
}

function afterFraction(from: Position): Position | null {
    const code = from.code;
    if (code === null || code !== 46) return from;
    const afterDot = from.next();
    if (afterDot === null) return null;
    const first = afterDot.code;
    if (first === null || !isDigit(first)) return null;
    const afterFirst = afterDot.next();
    if (afterFirst === null) return null;
    return skipDigits(afterFirst);
}

function afterExponent(from: Position): Position | null {
    const code = from.code;
    if (code === null || (code !== 69 && code !== 101)) return from;
    const afterE = from.next();
    if (afterE === null) return null;
    let digits: Position = afterE;
    const sign = digits.code;
    if (sign !== null && (sign === 43 || sign === 45)) {
        const afterSign = digits.next();
        if (afterSign === null) return null;
        digits = afterSign;
    }
    const first = digits.code;
    if (first === null || !isDigit(first)) return null;
    const afterFirst = digits.next();
    if (afterFirst === null) return null;
    return skipDigits(afterFirst);
}

export function numberEnd(text: string, from: Position): Position | null {
    if (from === text.end) return null;
    let at = from;
    const first = at.code;
    if (first === null) return null;
    if (first === 45) {
        const afterMinus = at.next();
        if (afterMinus === null) return null;
        at = afterMinus;
    }
    const digit = at.code;
    if (digit === null) return null;
    if (digit === 48) {
        const afterZero = at.next();
        if (afterZero === null) return null;
        const next = afterZero.code;
        if (next !== null && next >= 48 && next <= 57) return null;
        at = afterZero;
    } else if (digit >= 49 && digit <= 57) {
        const afterOne = at.next();
        if (afterOne === null) return null;
        const afterDigits = skipDigits(afterOne);
        if (afterDigits === null) return null;
        at = afterDigits;
    } else {
        return null;
    }
    const afterFrac = afterFraction(at);
    if (afterFrac === null) return null;
    return afterExponent(afterFrac);
}

export function isNumber(text: string): boolean {
    const end = numberEnd(text, text.start);
    return end !== null && end === text.end;
}
