import { expect, test } from "vitest";
import { createNumberHighlighter, highlight } from "@/chromalog";

test("matching always starts at zero and preserves lastIndex", () => {
    const number = createNumberHighlighter(s => `[${s}]`);
    const highlighters = [number];
    expect(highlight("42 17", highlighters)).toBe("[42] [17]");
    number.regex.test("42 17");
    expect(highlight("42 17", highlighters)).toBe("[42] [17]");
    expect(number.regex.lastIndex).toBe(2);
});

test("a non-global expression finds every match and retains other flags", () => {
    const regex = /abc/i;
    expect(highlight("abc ABC", [{ regex, apply: s => `[${s}]` }])).toBe("[abc] [ABC]");
    expect(regex.flags).toBe("i");
});
