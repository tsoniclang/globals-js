import { WebSocket, console, WebSocketCloseEvent } from "js:globals";

export function main(): void {
    const socket = new WebSocket("ws://127.0.0.1:0");
    const first = socket.onClose((value: WebSocketCloseEvent): void => {
        throw new Error("listener failure");
    });
    const last = socket.onClose((value: WebSocketCloseEvent): void => {
        console.log("later close listener");
    });
}
