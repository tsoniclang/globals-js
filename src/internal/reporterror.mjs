import { nextTick } from "node:process";

export function reportError(error) {
    nextTick(() => { throw error; });
}
