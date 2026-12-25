import assert from "node:assert/strict";
import { nativeCryptoDigest, nativeCryptoExportJwk, nativeCryptoGetRandomValues } from "../../src/crypto.mjs";

// Public validation runs first. Check how the bridge translates a provider
// refusal independently, using the host's own data and key objects.
const provider = globalThis.crypto;
const oversized = new Uint8Array(65537);
assert.throws(() => provider.getRandomValues(oversized), { name: "QuotaExceededError" });
assert.throws(() => nativeCryptoGetRandomValues(oversized), /^Error: ERR_INVALID_ARG_VALUE:/);

const bytes = Uint8Array.of(1);
await assert.rejects(provider.subtle.digest("unsupported", bytes), { name: "NotSupportedError" });
await assert.rejects(nativeCryptoDigest(provider.subtle, "unsupported", bytes), /^Error: ERR_INVALID_ARG_VALUE:/);

const key = await provider.subtle.generateKey({ name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
await assert.rejects(provider.subtle.exportKey("jwk", key), { name: "InvalidAccessError" });
await assert.rejects(nativeCryptoExportJwk(provider.subtle, key), /^Error: ERR_INVALID_ACCESS:/);
