import { expect, test } from "vitest";
import { createHttpStatusHighlighter, highlight } from "@/chromalog";

test("applies a different default color to each HTTP status class", () => {
    const status = createHttpStatusHighlighter();
    for (const [value, color] of [["100", "90"], ["201", "32"], ["304", "36"], ["404", "33"], ["599", "31"]]) {
        expect(highlight(value, [status])).toBe(`\x1b[${color}m${value}\x1b[39m`);
    }
});

test("matches whole codes and supports custom formatting", () => {
    const status = createHttpStatusHighlighter(s => `<${s}>`);
    const text = "HTTP/1.1 503 status=200 099 600 1200 E404 123ms 200.1 0.500 100%";
    expect(highlight(text, [status])).toBe("HTTP/1.1 <503> status=<200> 099 600 1200 E404 123ms 200.1 0.500 100%");
});
