import { WebSocket, WebSocketCloseEvent, console } from "js:globals";

function send(endpoint: string, coded: boolean): void {
    const socket = new Shared<WebSocket>(new WebSocket(endpoint));
    const active = copy(socket);
    const opened = socket.value.onOpen(move((): void => {
        if (active.value.readyState() !== WebSocket.OPEN) throw new Error("not open");
        active.value.send("sent");
        let bytes: uint8[] = [1, 8, 255];
        active.value.send(bytes);
        bytes[0] = 99;
        if (coded) active.value.close(3001, "done");
        else active.value.close();
        if (active.value.readyState() !== WebSocket.CLOSING) throw new Error("not closing");
        const before = active.value.bufferedAmount();
        active.value.send("closing");
        active.value.send(bytes);
        if (active.value.bufferedAmount() !== before) throw new Error("queued after close");
    }));
    let removed = socket.value.onClose((event: WebSocketCloseEvent): void => {
        throw new Error("removed close listener called");
    });
    removed.close();
    const expectCode: int32 = coded ? 3001 : 1000;
    const expectText = coded ? "done" : "";
    const closed = socket.value.onClose(move((event: WebSocketCloseEvent): void => {
        if (!event.wasClean || event.code !== expectCode || event.reason !== expectText) {
            throw new Error("close handshake");
        }
        console.log("checked");
    }));
    if (opened.isClosed() || closed.isClosed() || !removed.isClosed()) throw new Error("subscription");
}

export function main(): void {
    const url = "ws://127.0.0.1:0";
    send(url + "/plain", false);
    send(url + "/coded", true);
    const failed = new WebSocket(url + "/refused");
    const errors = failed.onError((error: Error): void => {
        if (error.message === "") throw new Error("missing handshake error");
        console.log("checked");
    });
    if (errors.isClosed()) throw new Error("missing error subscription");
}
