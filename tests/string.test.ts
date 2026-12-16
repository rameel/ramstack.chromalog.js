import { describe, expect, test } from "vitest";
import { highlight } from "@/highlight";
import { create_string_highlighter } from "@/highlighters";

describe("string", () => {
    test("highlights single-quoted string ", () => {
        const highlighter = create_string_highlighter(s => `[string: ${s}]`);
        expect(
            highlight(`Print 'Hello' and continue`, [highlighter])
        ).toBe(`Print [string: 'Hello'] and continue`);

        expect(
            highlight(`It's o'clock now`, [highlighter])
        ).toBe(`It's o'clock now`);
    });

    test("highlights double-quoted string ", () => {
        const highlighter = create_string_highlighter(s => `[string: ${s}]`);
        expect(
            highlight(`Print "Hello" and continue`, [highlighter])
        ).toBe(`Print [string: "Hello"] and continue`);

        expect(
            highlight(`6.7"phone vs 6.8"phone`, [highlighter])
        ).toBe(`6.7"phone vs 6.8"phone`);
    });

    test("keeps escaped quotes and backslashes inside a single string", () => {
        const highlighter = create_string_highlighter(s => `[${s}]`);
        for (const value of [
            String.raw`"hello \"world\""`,
            String.raw`'it\'s ok'`,
            String.raw`"C:\\logs\\"`,
            String.raw`"first\nsecond"`
        ]) {
            expect(highlight(value, [highlighter])).toBe(`[${value}]`);
        }
    });

    test("an unterminated string cannot capture the next line", () => {
        const highlighter = create_string_highlighter(s => `[${s}]`);
        for (const newline of ["\n", "\r", "\r\n", "\u2028", "\u2029"]) {
            const text = `"open${newline}next "closed" 'open\\${newline}'done'`;
            expect(highlight(text, [highlighter])).toBe(`"open${newline}next ["closed"] 'open\\${newline}['done']`);
        }
    });
});
