// Owns the JSON class and re-exports the JSON value types.
import { JsonValue, JsonIssue } from "./json/value";
import { read } from "./json/read";
import { write } from "./json/write";

export { Span, JsonNull, JsonBoolean, JsonString, JsonNumber } from "./json/value";
export { JsonArray, JsonMember, JsonObject, JsonValue, JsonIssue } from "./json/value";

export class JSON {
    private constructor() {}

    static parse(text: string): JsonValue | JsonIssue {
        return read(text);
    }

    static stringify(value: JsonValue): string {
        return write(value);
    }
}
