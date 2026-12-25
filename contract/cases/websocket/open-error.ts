import { WebSocket, console } from "js:globals";

export function main(): void {
    const socket = new WebSocket("ws://127.0.0.1:0");
    const first = socket.onOpen((): void => {
        throw new Error("listener failure");
    });
    const last = socket.onOpen((): void => {
        console.log("later open listener");
    });
}
