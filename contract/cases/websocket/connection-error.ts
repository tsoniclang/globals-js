import { WebSocket, console } from "js:globals";

export function main(): void {
    const socket = new WebSocket("ws://127.0.0.1:0");
    const first = socket.onError((value: Error): void => {
        throw new Error("listener failure");
    });
    const last = socket.onError((value: Error): void => {
        console.log("later connection listener");
    });
    socket.close();
}
