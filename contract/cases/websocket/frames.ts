import { WebSocket, WebSocketMessage, WebSocketCloseEvent, console } from "js:globals";

export function main(): void {
    const socket = new WebSocket("ws://127.0.0.1:0");
    if (socket.readyState() !== WebSocket.CONNECTING) throw new Error("connecting");
    try { socket.send("early"); } catch (error) { console.log("early"); }
    try { socket.close(2000, "bad"); } catch (error) { console.log("invalid"); }
    let removed = socket.onOpen((): void => { console.log("unexpected"); });
    removed.close();
    const opened = socket.onOpen((): void => { console.log("open"); });
    const messages = socket.onMessage((event: WebSocketMessage): void => {
        if (is<string>(event.data)) {
            console.log(event.data);
        } else if (is<uint8[]>(event.data)) {
            if (event.data.count !== 3 || event.data[0] !== 1 || event.data[2] !== 255) throw new Error("bytes");
            console.log("bytes");
        }
    });
    const watch = copy(messages);
    socket.onClose(move((event: WebSocketCloseEvent): void => {
        if (!watch.isClosed() || event.code !== 1000) throw new Error("cleanup");
        console.log("closed");
    }));
}
