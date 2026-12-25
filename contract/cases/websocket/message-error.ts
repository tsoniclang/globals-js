import { WebSocket, console, WebSocketMessage } from "js:globals";

export function main(): void {
    const socket = new WebSocket("ws://127.0.0.1:0");
    const first = socket.onMessage((value: WebSocketMessage): void => {
        if (is<string>(value.data)) throw new Error("listener failure");
    });
    const last = socket.onMessage((value: WebSocketMessage): void => {
        if (is<string>(value.data)) console.log("later message listener");
    });
}
