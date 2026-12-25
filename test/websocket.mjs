// Minimal loopback peer for the installed WebSocket client. No external service.
import { createHash } from "node:crypto";
import { createServer } from "node:http";
import { once } from "node:events";

export async function withFrames(check) {
    const server = createServer();
    const peers = new Set();
    server.on("upgrade", (request, socket) => {
        peers.add(socket);
        socket.once("close", () => peers.delete(socket));
        const accept = createHash("sha1")
            .update(request.headers["sec-websocket-key"] + "258EAFA5-E914-47DA-95CA-C5AB0DC85B11")
            .digest("base64");
        socket.write([
            "HTTP/1.1 101 Switching Protocols",
            "Upgrade: websocket",
            "Connection: Upgrade",
            "Sec-WebSocket-Accept: " + accept, "", ""
        ].join("\r\n"));
        // Text "ok", binary 01 02 ff, normal close (1000).
        socket.write(Buffer.from([0x81, 2, 111, 107, 0x82, 3, 1, 2, 255, 0x88, 2, 3, 232]));
        socket.once("data", () => socket.end());
        socket.on("error", () => socket.destroy());
    });
    server.listen(0, "127.0.0.1");
    await once(server, "listening");
    try {
        return await check("ws://127.0.0.1:" + server.address().port);
    } finally {
        for (const socket of peers) socket.destroy();
        server.close();
    }
}
