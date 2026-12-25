import { WebSocket, console } from "js:globals";
export function main(): void {
    try { const socket = new WebSocket("invalid"); } catch (error) {
        if (error.message.startsWith("ERR_NOT_SUPPORTED:")) {
            console.log("unsupported");
            return;
        }
        if (!error.message.startsWith("ERR_INVALID_ARG_VALUE:")) throw move(error);
        console.log("invalid");
    }
    const protocols: string[] = ["dup", "dup"];
    try { const socket = new WebSocket("ws://127.0.0.1:0", protocols); } catch (error) {
        if (!error.message.startsWith("ERR_INVALID_ARG_VALUE:")) throw move(error);
        console.log("duplicate");
    }
}
