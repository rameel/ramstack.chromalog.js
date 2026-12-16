import { expect, test } from "vitest";
import { createDurationHighlighter, highlight } from "@/chromalog";

const duration = createDurationHighlighter(s => `<${s}>`);

test("matches compact and spaced units including both Unicode micro symbols", () => {
    for (const value of [
        "120ms", "120 ms", "1.25s", "1.25 s", "3m", "3 m", "3min", "3 min",
        "250µs", "250 μs", "250 us", "42\tns", "1 d", "12 h"
    ]) {
        expect(highlight(`elapsed=${value}.`, [duration])).toBe(`elapsed=<${value}>.`);
    }
});

test("matches composite durations as one span", () => {
    for (const value of ["1h23m45s", "1h 23m 45s", "1 h 23 m 45.678 s", "2d4h3min2s5ms4us1ns"]) {
        expect(highlight(value, [duration])).toBe(`<${value}>`);
    }
});

test("keeps neighboring measurements and lines separate", () => {
    expect(highlight("120 ms 250 ms 1h\n30m 60\nms", [duration]))
        .toBe("<120 ms> <250 ms> <1h>\n<30m> 60\nms");
});

test("does not match unit prefixes, identifiers, sizes, clock times or plain numbers", () => {
    const text = "123 120 MB 12MB 3 meters 5 seconds 10msExtra 5MHz id42ms 3m_1 14:30:00 00:01:23.456";
    expect(highlight(text, [duration])).toBe(text);
});
