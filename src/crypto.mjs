// Owns the thin JavaScript bridge for Web Crypto and secure randomness.

function failure(error) {
    const code = error.name === "InvalidAccessError" ? "ERR_INVALID_ACCESS" : "ERR_INVALID_ARG_VALUE";
    return new Error(code + ": " + error.message);
}

function copyOptionalBytes(value) {
    if (value === null || value === undefined) return null;
    return new Uint8Array(value);
}

function importAlgorithmParams(name, hash, namedCurve, length) {
    const params = { name };
    if (hash !== null) params.hash = { name: hash };
    if (namedCurve !== null) params.namedCurve = namedCurve;
    if (length !== null) params.length = length;
    return params;
}

function symmetricKeyGenParams(name, length, hash) {
    const params = { name };
    if (name === "HMAC") params.hash = { name: hash };
    if (length !== null) params.length = length;
    return params;
}

function asymmetricKeyGenParams(name, modulusLength, publicExponent, namedCurve, hash) {
    if (name === "RSA-OAEP" || name === "RSA-PSS") {
        return {
            name,
            modulusLength,
            publicExponent: publicExponent,
            hash: { name: hash }
        };
    }
    if (name === "ECDSA" || name === "ECDH") return { name, namedCurve };
    return { name };
}

function cipherParams(name, iv, counter, counterLength, additionalData, tagLength, label) {
    if (name === "AES-CBC") return { name, iv: iv };
    if (name === "AES-CTR") {
        return { name, counter: counter, length: counterLength };
    }
    if (name === "AES-GCM") {
        const params = { name, iv: iv };
        if (additionalData !== null) {
            params.additionalData = additionalData;
        }
        if (tagLength !== null) params.tagLength = tagLength;
        return params;
    }
    if (name === "RSA-OAEP") {
        const params = { name };
        if (label !== null) params.label = label;
        return params;
    }
    return { name };
}

function signParams(name, hash, saltLength) {
    if (name === "RSA-PSS") return { name, saltLength };
    if (name === "ECDSA") return { name, hash: { name: hash } };
    return { name };
}

function deriveParams(name, hash, salt, info, iterations, publicKey) {
    if (name === "HKDF") {
        return {
            name,
            hash: { name: hash },
            salt: salt,
            info: info
        };
    }
    if (name === "PBKDF2") {
        return { name, hash: { name: hash }, salt: salt, iterations };
    }
    return { name, public: publicKey };
}

function buildJwk(
    kty, use, keyOps, alg, kid, x5u, x5c, x5t, x5tS256, ext,
    n, e, d, p, q, dp, dq, qi, k, crv, x, y
) {
    const jwk = { kty };
    if (use !== null) jwk.use = use;
    if (keyOps !== null) jwk.key_ops = keyOps;
    if (alg !== null) jwk.alg = alg;
    if (kid !== null) jwk.kid = kid;
    if (x5u !== null) jwk.x5u = x5u;
    if (x5c !== null) jwk.x5c = x5c;
    if (x5t !== null) jwk.x5t = x5t;
    if (x5tS256 !== null) jwk["x5t#S256"] = x5tS256;
    if (ext !== null) jwk.ext = ext;
    if (n !== null) jwk.n = n;
    if (e !== null) jwk.e = e;
    if (d !== null) jwk.d = d;
    if (p !== null) jwk.p = p;
    if (q !== null) jwk.q = q;
    if (dp !== null) jwk.dp = dp;
    if (dq !== null) jwk.dq = dq;
    if (qi !== null) jwk.qi = qi;
    if (k !== null) jwk.k = k;
    if (crv !== null) jwk.crv = crv;
    if (x !== null) jwk.x = x;
    if (y !== null) jwk.y = y;
    return jwk;
}

function stringOrNull(value) {
    return typeof value === "string" ? value : null;
}

function stringArrayOrNull(value) {
    return Array.isArray(value) ? Array.from(value) : null;
}

function jwkRecord(source) {
    return {
        kty: source.kty,
        use: stringOrNull(source.use),
        key_ops: stringArrayOrNull(source.key_ops),
        alg: stringOrNull(source.alg),
        kid: stringOrNull(source.kid),
        x5u: stringOrNull(source.x5u),
        x5c: stringArrayOrNull(source.x5c),
        x5t: stringOrNull(source.x5t),
        x5tS256: stringOrNull(source["x5t#S256"]),
        ext: source.ext,
        n: stringOrNull(source.n),
        e: stringOrNull(source.e),
        d: stringOrNull(source.d),
        p: stringOrNull(source.p),
        q: stringOrNull(source.q),
        dp: stringOrNull(source.dp),
        dq: stringOrNull(source.dq),
        qi: stringOrNull(source.qi),
        k: stringOrNull(source.k),
        crv: stringOrNull(source.crv),
        x: stringOrNull(source.x),
        y: stringOrNull(source.y)
    };
}

function optionalNumber(value) {
    return typeof value === "number" ? value : null;
}

export function nativeCryptoSubtle() {
    return globalThis.crypto.subtle;
}

export function nativeCryptoGetRandomValues(bytes) {
    try {
        globalThis.crypto.getRandomValues(bytes);
    } catch (error) {
        throw failure(error);
    }
}

export function nativeCryptoRandomUUID() {
    try {
        return globalThis.crypto.randomUUID();
    } catch (error) {
        throw failure(error);
    }
}

export function nativeCryptoKeyInfo(key) {
    const algorithm = key.algorithm;
    return {
        type: key.type,
        extractable: key.extractable,
        name: algorithm.name,
        hash: algorithm.hash?.name ?? null,
        modulusLength: optionalNumber(algorithm.modulusLength),
        publicExponent: copyOptionalBytes(algorithm.publicExponent),
        namedCurve: stringOrNull(algorithm.namedCurve),
        length: optionalNumber(algorithm.length),
        usages: Array.from(key.usages)
    };
}

export async function nativeCryptoDigest(subtle, algorithm, data) {
    try {
        return new Uint8Array(await subtle.digest(algorithm, data));
    } catch (error) {
        throw failure(error);
    }
}

export async function nativeCryptoEncrypt(
    subtle, name, key, data, iv, counter, counterLength, additionalData, tagLength, label
) {
    try {
        const params = cipherParams(
            name, iv, counter, counterLength, additionalData, tagLength, label
        );
        return new Uint8Array(await subtle.encrypt(params, key, data));
    } catch (error) {
        throw failure(error);
    }
}

export async function nativeCryptoDecrypt(
    subtle, name, key, data, iv, counter, counterLength, additionalData, tagLength, label
) {
    try {
        const params = cipherParams(
            name, iv, counter, counterLength, additionalData, tagLength, label
        );
        return new Uint8Array(await subtle.decrypt(params, key, data));
    } catch (error) {
        throw failure(error);
    }
}

export async function nativeCryptoSign(subtle, name, key, data, hash, saltLength) {
    try {
        const params = signParams(name, hash, saltLength);
        return new Uint8Array(await subtle.sign(params, key, data));
    } catch (error) {
        throw failure(error);
    }
}

export async function nativeCryptoVerify(
    subtle, name, key, signature, data, hash, saltLength
) {
    try {
        const params = signParams(name, hash, saltLength);
        const result = await subtle.verify(params, key, signature, data);
        return result === true;
    } catch (error) {
        throw failure(error);
    }
}

export async function nativeCryptoGenerateKey(subtle, name, length, hash, extractable, usages) {
    try {
        const params = symmetricKeyGenParams(name, length, hash);
        return await subtle.generateKey(params, extractable, usages);
    } catch (error) {
        throw failure(error);
    }
}

export async function nativeCryptoGenerateKeyPair(
    subtle, name, modulusLength, publicExponent, namedCurve, hash, extractable, usages
) {
    try {
        const params = asymmetricKeyGenParams(
            name, modulusLength, publicExponent, namedCurve, hash
        );
        const pair = await subtle.generateKey(params, extractable, usages);
        return { publicKey: pair.publicKey, privateKey: pair.privateKey };
    } catch (error) {
        throw failure(error);
    }
}

export async function nativeCryptoImportKey(
    subtle, format, data, name, hash, namedCurve, length, extractable, usages
) {
    try {
        const params = importAlgorithmParams(name, hash, namedCurve, length);
        return await subtle.importKey(
            format, data, params, extractable, usages
        );
    } catch (error) {
        throw failure(error);
    }
}

export async function nativeCryptoImportJwk(
    subtle, format, kty, use, keyOps, alg, kid, x5u, x5c, x5t, x5tS256, ext,
    n, e, d, p, q, dp, dq, qi, k, crv, x, y,
    algorithmName, hash, namedCurve, length, extractable, usages
) {
    try {
        const jwk = buildJwk(
            kty, use, keyOps, alg, kid, x5u, x5c, x5t, x5tS256, ext,
            n, e, d, p, q, dp, dq, qi, k, crv, x, y
        );
        const params = importAlgorithmParams(algorithmName, hash, namedCurve, length);
        return await subtle.importKey(
            format, jwk, params, extractable, usages
        );
    } catch (error) {
        throw failure(error);
    }
}

export async function nativeCryptoExportKey(subtle, format, key) {
    try {
        return new Uint8Array(await subtle.exportKey(format, key));
    } catch (error) {
        throw failure(error);
    }
}

export async function nativeCryptoExportJwk(subtle, key) {
    try {
        return jwkRecord(await subtle.exportKey("jwk", key));
    } catch (error) {
        throw failure(error);
    }
}

export async function nativeCryptoDeriveBits(
    subtle, name, baseKey, hash, salt, info, iterations, publicKey, length
) {
    try {
        const params = deriveParams(name, hash, salt, info, iterations, publicKey);
        return new Uint8Array(await subtle.deriveBits(params, baseKey, length));
    } catch (error) {
        throw failure(error);
    }
}

export async function nativeCryptoDeriveKey(
    subtle, name, baseKey, hash, salt, info, iterations, publicKey,
    derivedName, derivedHash, derivedLength, extractable, usages
) {
    try {
        const params = deriveParams(name, hash, salt, info, iterations, publicKey);
        const derived = symmetricKeyGenParams(derivedName, derivedLength, derivedHash);
        return await subtle.deriveKey(
            params, baseKey, derived, extractable, usages
        );
    } catch (error) {
        throw failure(error);
    }
}

export async function nativeCryptoWrapKey(
    subtle, format, key, wrappingKey, name, iv, counter, counterLength,
    additionalData, tagLength
) {
    try {
        const params = cipherParams(
            name, iv, counter, counterLength, additionalData, tagLength
        );
        return new Uint8Array(await subtle.wrapKey(format, key, wrappingKey, params));
    } catch (error) {
        throw failure(error);
    }
}

export async function nativeCryptoUnwrapKey(
    subtle, format, wrappedKey, unwrappingKey, name, iv, counter, counterLength,
    additionalData, tagLength, algorithmName, hash, namedCurve, length,
    extractable, usages
) {
    try {
        const params = cipherParams(
            name, iv, counter, counterLength, additionalData, tagLength
        );
        const keyParams = importAlgorithmParams(algorithmName, hash, namedCurve, length);
        return await subtle.unwrapKey(
            format, wrappedKey, unwrappingKey, params, keyParams,
            extractable, usages
        );
    } catch (error) {
        throw failure(error);
    }
}
