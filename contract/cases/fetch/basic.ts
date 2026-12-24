import { console, fetch, Request, RequestInit, AbortController } from "js:globals";

export async function main(): Task<void> {
    const url = "data:text/plain,hello";
    let controller = new AbortController();
    let init = new RequestInit();
    init.signal = controller.signal;
    const input = new Request(url, init);
    let first = await fetch(input);
    if (!first.ok || first.status !== 200 || first.bodyUsed()) throw new Error("status");
    let second = first.clone();
    first.cancelBody();
    console.log(await second.text());
    if (!second.bodyUsed()) throw new Error("bodyUsed");
    try { const data = await second.bytes(); } catch (error) {
        if (error.message.startsWith("ERR_BODY_USED")) console.log("used");
        else throw move(error);
    }
    controller.abort("stopped");
    try { const result = await fetch(url, move(init)); } catch (error) {
        console.log(error.message);
    }
}
