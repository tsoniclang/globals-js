import { WebSocket, console } from "js:globals";
export function main(): void {
    try { const socket = new WebSocket("invalid"); } catch (error) { console.log("invalid"); }
    const protocols: string[] = ["dup", "dup"];
    try { const socket = new WebSocket("ws://127.0.0.1:0", protocols); } catch (error) { console.log("duplicate"); }
}
