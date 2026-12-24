// Normalizes validated Web Crypto algorithm objects into owned plain input records.
import {
    AesCbcParams,
    AesCtrParams,
    AesGcmParams,
    AesKwParams,
    RsaOaepParams,
    RsaHashedKeyGenParams,
    EcKeyGenParams,
    Ed25519Params,
    X25519Params
} from "./model";
import {
    checkCurveName,
    checkEcName,
    checkName,
    validateRsaKeyGen
} from "./validation";

export type CipherParams = {
    name: string,
    iv: uint8[] | null,
    counter: uint8[] | null,
    counterLength: int32 | null,
    additionalData: uint8[] | null,
    tagLength: int32 | null,
    label: uint8[] | null
};

export function normalizeCipher(
    algorithm: owned<AesCbcParams | AesCtrParams | AesGcmParams | RsaOaepParams | AesKwParams>
): CipherParams {
    switch (algorithm) {
        case is<AesCbcParams>: {
            const { name, iv } = move(algorithm);
            checkName(name, "AES-CBC", "AES-CBC algorithm");
            return { name, iv: move(iv), counter: null, counterLength: null,
                additionalData: null, tagLength: null, label: null };
        }
        case is<AesCtrParams>: {
            const { name, counter, length } = move(algorithm);
            checkName(name, "AES-CTR", "AES-CTR algorithm");
            return { name, iv: null, counter: move(counter), counterLength: length,
                additionalData: null, tagLength: null, label: null };
        }
        case is<AesGcmParams>: {
            const { name, iv, additionalData, tagLength } = move(algorithm);
            checkName(name, "AES-GCM", "AES-GCM algorithm");
            return { name, iv: move(iv), counter: null, counterLength: null,
                additionalData: move(additionalData), tagLength, label: null };
        }
        case is<RsaOaepParams>: {
            const { name, label } = move(algorithm);
            checkName(name, "RSA-OAEP", "RSA-OAEP algorithm");
            return { name, iv: null, counter: null, counterLength: null,
                additionalData: null, tagLength: null, label: move(label) };
        }
        case is<AesKwParams>:
            checkName(algorithm.name, "AES-KW", "AES-KW algorithm");
            return { name: "AES-KW", iv: null, counter: null, counterLength: null,
                additionalData: null, tagLength: null, label: null };
    }
}

export type AsymmetricKeyGenInfo = {
    name: string,
    modulusLength: int32 | null,
    publicExponent: uint8[] | null,
    namedCurve: string | null,
    hash: string | null
};

export function normalizeAsymmetricKeyGen(
    algorithm: owned<RsaHashedKeyGenParams | EcKeyGenParams | Ed25519Params | X25519Params>
): AsymmetricKeyGenInfo {
    switch (algorithm) {
        case is<RsaHashedKeyGenParams>:
            validateRsaKeyGen(algorithm);
            const { name, modulusLength, publicExponent, hash } = move(algorithm);
            return { name, modulusLength, publicExponent: move(publicExponent), namedCurve: null, hash };
        case is<EcKeyGenParams>:
            checkEcName(algorithm.name, "EC key generation");
            checkCurveName(algorithm.namedCurve, "EC key generation");
            return {
                name: algorithm.name,
                modulusLength: null,
                publicExponent: null,
                namedCurve: algorithm.namedCurve,
                hash: null
            };
        case is<Ed25519Params>:
            checkName(algorithm.name, "Ed25519", "Ed25519 key generation");
            return {
                name: "Ed25519",
                modulusLength: null,
                publicExponent: null,
                namedCurve: null,
                hash: null
            };
        case is<X25519Params>:
            checkName(algorithm.name, "X25519", "X25519 key generation");
            return {
                name: "X25519",
                modulusLength: null,
                publicExponent: null,
                namedCurve: null,
                hash: null
            };
    }
}
