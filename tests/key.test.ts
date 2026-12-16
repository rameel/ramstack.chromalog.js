import { expect, test } from "vitest";
import { createKeyHighlighter, highlight } from "@/chromalog";

const key = createKeyHighlighter(s => `<${s}>`);

test("matches only the names of whitespace-delimited key=value fields", () => {
    expect(highlight('user_id=42 req.id=abc-1\ttrace-id="a b"\n_ok=true', [key]))
        .toBe('<user_id>=42 <req.id>=abc-1\t<trace-id>="a b"\n<_ok>=true');
});

test("skips comparisons, arrow functions and URL query parameters", () => {
    const text = "a==b x=>y 0123=number https://example.com?foo=1&bar=2";
    expect(highlight(text, [key])).toBe(text);
});
