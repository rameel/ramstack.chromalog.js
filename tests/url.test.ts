import { expect, test } from "vitest";
import { createUrlHighlighter, highlight } from "@/chromalog";

const url = createUrlHighlighter(s => `<${s}>`);

test("matches URLs with ports, query strings, fragments and IPv6 hosts", () => {
    for (const value of [
        "https://api.example.com:8443/orders/42?retry=3&active=true#result",
        "HTTP://localhost:8080/", "ftp://files.example.org/log.gz",
        "ws://[::1]:3000/socket", "wss://example.org/events"
    ]) {
        expect(highlight(`url=${value}`, [url])).toBe(`url=<${value}>`);
    }
});

test("keeps surrounding punctuation outside URLs and balanced delimiters inside", () => {
    expect(highlight("(https://example.org/wiki/Foo_(bar)), https://[::1].", [url]))
        .toBe("(<https://example.org/wiki/Foo_(bar)>), <https://[::1]>.");
});

test("matches file URLs in ESM stack traces", () => {
    expect(highlight("at main (file:///home/user/app.js:10:5)\nat file:///C:/app/index.js:7:1", [url]))
        .toBe("at main (<file:///home/user/app.js:10:5>)\nat <file:///C:/app/index.js:7:1>");
});

test("ignores unrelated schemes, incomplete URLs and local paths", () => {
    const text = "ssh://host/path http:///missing ftp:// file:/// testhttps://example.org //comment /a/b";
    expect(highlight(text, [url])).toBe(text);
});
