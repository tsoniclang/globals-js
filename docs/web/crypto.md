## js:globals

### Web Crypto and secure randomness

Standard defensive cryptographic operations only: secure random values, UUID,
digest, encryption/decryption, MAC, signatures, key derivation, key wrapping
and key import/export. No cryptanalysis, key recovery, offensive primitive or
custom cryptography is included.

```ts
export class crypto {
    private constructor();
    static subtle(): SubtleCrypto;
    static getRandomValues(bytes: mut<uint8[]>): void;
    static randomUUID(): string;
}

export class KeyUsage {
    private constructor();
    static encrypt(): KeyUsage;
    static decrypt(): KeyUsage;
    static sign(): KeyUsage;
    static verify(): KeyUsage;
    static deriveKey(): KeyUsage;
    static deriveBits(): KeyUsage;
    static wrapKey(): KeyUsage;
    static unwrapKey(): KeyUsage;
}

export class KeyType {
    private constructor();
    static publicKey(): KeyType;
    static privateKey(): KeyType;
    static secret(): KeyType;
}

export class KeyFormat {
    private constructor();
    static raw(): KeyFormat;
    static pkcs8(): KeyFormat;
    static spki(): KeyFormat;
}

export class DigestAlgorithm {
    private constructor();
    static sha1(): DigestAlgorithm;
    static sha256(): DigestAlgorithm;
    static sha384(): DigestAlgorithm;
    static sha512(): DigestAlgorithm;
}

export class AesAlgorithm {
    private constructor();
    static cbc(): AesAlgorithm;
    static ctr(): AesAlgorithm;
    static gcm(): AesAlgorithm;
    static kw(): AesAlgorithm;
}

export class CryptoKeyAlgorithm {
    private constructor();
    name(): string;
    hash(): DigestAlgorithm | null;
    modulusLength(): int32 | null;
    publicExponent(): uint8[] | null;
    namedCurve(): string | null;
    length(): int32 | null;
}

export class CryptoKey {
    private constructor();
    type(): KeyType;
    extractable(): boolean;
    algorithm(): CryptoKeyAlgorithm;
    usages(): KeyUsage[];
}

export class CryptoKeyPair {
    private constructor();
    publicKey(): CryptoKey;
    privateKey(): CryptoKey;
}

export class AesKeyGenParams {
    constructor(algorithm: AesAlgorithm, length: int32);
    readonly algorithm: AesAlgorithm;
    readonly length: int32;
}

export class AesKeyImportParams {
    constructor(algorithm: AesAlgorithm);
    readonly algorithm: AesAlgorithm;
}

export class AesCbcParams {
    constructor(iv: Slice<uint8>);
    readonly iv: uint8[];
}

export class AesCtrParams {
    constructor(counter: Slice<uint8>, length: int32);
    readonly counter: uint8[];
    readonly length: int32;
}

export class AesGcmParams {
    constructor(iv: Slice<uint8>);
    readonly iv: uint8[];
    additionalData: uint8[] | null;
    tagLength: int32 | null;
}

export class AesKwParams {
    constructor();
}

export class HmacParams {
    constructor(hash: DigestAlgorithm);
    readonly hash: DigestAlgorithm;
}

export class HmacKeyGenParams {
    constructor(hash: DigestAlgorithm);
    readonly hash: DigestAlgorithm;
    length: int32 | null;
}

export class RsaHashedKeyGenParams {
    constructor(modulusLength: int32, publicExponent: Slice<uint8>, hash: DigestAlgorithm);
    readonly modulusLength: int32;
    readonly publicExponent: uint8[];
    readonly hash: DigestAlgorithm;
}

export class RsaHashedImportParams {
    constructor(hash: DigestAlgorithm);
    readonly hash: DigestAlgorithm;
}

export class RsaPssParams {
    constructor(saltLength: int32);
    readonly saltLength: int32;
}

export class RsaOaepParams {
    constructor();
    label: uint8[] | null;
}

export class EcKeyGenParams {
    constructor(namedCurve: string);
    readonly namedCurve: string;
}

export class EcKeyImportParams {
    constructor(namedCurve: string);
    readonly namedCurve: string;
}

export class EcdsaParams {
    constructor(hash: DigestAlgorithm);
    readonly hash: DigestAlgorithm;
}

export class EcdhKeyDeriveParams {
    constructor(publicKey: CryptoKey);
    readonly publicKey: CryptoKey;
}

export class HkdfParams {
    constructor(hash: DigestAlgorithm, salt: Slice<uint8>, info: Slice<uint8>);
    readonly hash: DigestAlgorithm;
    readonly salt: uint8[];
    readonly info: uint8[];
}

export class Pbkdf2Params {
    constructor(hash: DigestAlgorithm, salt: Slice<uint8>, iterations: int32);
    readonly hash: DigestAlgorithm;
    readonly salt: uint8[];
    readonly iterations: int32;
}

export class Ed25519Params {
    constructor();
}

export type ImportKeyAlgorithm =
    | AesKeyImportParams
    | HmacParams
    | RsaHashedImportParams
    | EcKeyImportParams
    | Ed25519Params;

export class SubtleCrypto {
    private constructor();
    digest(algorithm: DigestAlgorithm, data: owned<uint8[]>): Task<uint8[]>;
    encrypt(algorithm: owned<AesCbcParams | AesCtrParams | AesGcmParams>, key: CryptoKey, data: owned<uint8[]>): Task<uint8[]>;
    decrypt(algorithm: owned<AesCbcParams | AesCtrParams | AesGcmParams>, key: CryptoKey, data: owned<uint8[]>): Task<uint8[]>;
    sign(algorithm: owned<HmacParams | RsaPssParams | EcdsaParams | Ed25519Params>, key: CryptoKey, data: owned<uint8[]>): Task<uint8[]>;
    verify(algorithm: owned<HmacParams | RsaPssParams | EcdsaParams | Ed25519Params>, key: CryptoKey, signature: owned<uint8[]>, data: owned<uint8[]>): Task<boolean>;
    generateKey(algorithm: owned<AesKeyGenParams | HmacKeyGenParams>, extractable: boolean, usages: owned<KeyUsage[]>): Task<CryptoKey>;
    generateKey(algorithm: owned<RsaHashedKeyGenParams | EcKeyGenParams | Ed25519Params>, extractable: boolean, usages: owned<KeyUsage[]>): Task<CryptoKeyPair>;
    importKey(format: KeyFormat, keyData: owned<uint8[]>, algorithm: owned<ImportKeyAlgorithm>, extractable: boolean, usages: owned<KeyUsage[]>): Task<CryptoKey>;
    exportKey(format: KeyFormat, key: CryptoKey): Task<uint8[]>;
    deriveBits(algorithm: owned<HkdfParams | Pbkdf2Params | EcdhKeyDeriveParams>, baseKey: CryptoKey, length: int32 | null): Task<uint8[]>;
    deriveKey(algorithm: owned<HkdfParams | Pbkdf2Params | EcdhKeyDeriveParams>, baseKey: CryptoKey, derivedKeyAlgorithm: owned<AesKeyGenParams | HmacKeyGenParams>, extractable: boolean, usages: owned<KeyUsage[]>): Task<CryptoKey>;
    wrapKey(format: KeyFormat, key: CryptoKey, wrappingKey: CryptoKey, wrapAlgorithm: owned<AesCbcParams | AesCtrParams | AesGcmParams | AesKwParams>): Task<uint8[]>;
    unwrapKey(format: KeyFormat, wrappedKey: owned<uint8[]>, unwrappingKey: CryptoKey, unwrapAlgorithm: owned<AesCbcParams | AesCtrParams | AesGcmParams | AesKwParams>, unwrappedKeyAlgorithm: owned<ImportKeyAlgorithm>, extractable: boolean, usages: owned<KeyUsage[]>): Task<CryptoKey>;
}
```

**Behavior.** `getRandomValues` fills the caller's array in place and fails
with `ERR_INVALID_ARG_VALUE` when its length exceeds 65536 bytes;
`randomUUID` returns a version-4 UUID text. `subtle` is the platform Web Crypto
implementation. AES key generation/import requires an `AesAlgorithm` mode
(`cbc`, `ctr`, `gcm`, `kw`); the operation parameter classes identify their
mode by class. `generateKey` returns one `CryptoKey` for AES/HMAC and a
`CryptoKeyPair` for RSA/EC/Ed25519. `importKey` accepts `raw` bytes with
`AesKeyImportParams`/`HmacParams` and `pkcs8`/`spki` bytes for
RSA/EC/Ed25519 with a matching algorithm object;
a format/algorithm mismatch fails at the task. `exportKey` requires an
extractable key; otherwise the task fails with `ERR_INVALID_ACCESS`. `deriveBits`
takes a length for HKDF/PBKDF2; a null length is accepted only for ECDH and
means the full shared secret. `deriveKey` derives an AES or HMAC key.
`wrapKey`/`unwrapKey` accept the four AES modes, including `AesKwParams` for
AES-KW. Algorithm constructors copy `Slice<uint8>` parameters synchronously into
stored `uint8[]` arrays; options with arrays use `uint8[] | null` or `uint8[]`.

**Ownership and errors.** Every `subtle` operation returns a `Task`; invalid
algorithm parameters, wrong key usage/type, malformed ciphertext, bad tags,
unsupported formats and algorithm availability are task failures, not sync
throws. Async byte inputs (`data`, `signature`, `keyData`, `wrappedKey`) are
`owned<uint8[]>`; async algorithm objects and usage arrays are `owned<...>` so
no input loan crosses the await. Results are owned `uint8[]`, `boolean` or
owned keys. `CryptoKey` and `CryptoKeyPair` are immutable handles with no close
duty; the platform owns their key material and concurrent reads are allowed.
No key material is logged or included in error text. Key usages and algorithm
mappings are closed; unknown usages are rejected by the compiler, not silently
ignored.

**JavaScript implementation.** `crypto.mjs` calls the platform global `crypto`, its
`getRandomValues`, `randomUUID` and `subtle` methods, maps the closed algorithm
classes to platform algorithm names and parameters, and rejects unsupported
combinations. `crypto.rules.json` marks subtle operations asynchronous, failing,
program-thread, no program callbacks, keys immutable, and owned inputs kept
only for the task lifetime. The target converts tasks to and from Promises under design section 8; no runtime helper is added here.
`crypto.subtle()` returns a runtime service. Only compile-time values can be static constants.

**Omissions.** JWK import/export is omitted because JSON is not in the
language. `X25519` key agreement is omitted because platform Web Crypto
support and algorithm naming vary; ECDH P-256/P-384/P-521 is covered through
`EcKeyGenParams`/`EcdhKeyDeriveParams`. Non-extractable key persistence,
serialization, hardware key enumeration, non-standard primitives and algorithm
parameter combinations outside the closed classes are omitted. SHA-1 digest is
included only for standard compatibility and is not recommended for new
signatures. No custom cryptography or offensive use is designed.

**Tests.** `contract/cases/crypto/random-values-length.ts`,
`random-uuid-shape.ts`, `digest-sha256.ts`, `aes-gcm-round-trip.ts`,
`aes-gcm-bad-tag.ts`, `aes-cbc-round-trip.ts`, `hmac-sign-verify.ts`,
`rsa-oaep-encrypt.ts`, `rsa-pss-sign-verify.ts`, `ecdsa-sign-verify.ts`,
`pbkdf2-derive-bits.ts`, `hkdf-derive-key.ts`,
`import-raw-export-raw.ts`, `non-extractable-export.ts`,
`wrap-unwrap-key.ts`, `wrong-key-usage.ts`, `unsupported-algorithm.ts`.
