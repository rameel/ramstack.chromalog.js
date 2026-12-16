import { expect, test } from "vitest";
import {
    createDefaultHighlighters,
    createNumberHighlighter,
    highlight,
    type DefaultHighlighterOverrides,
    type Highlighter
} from "@/chromalog";

test("each default list has its own highlighters and expressions", () => {
    const first = createDefaultHighlighters();
    const second = createDefaultHighlighters();
    const text = "INFO 2026-12-16 12:34:56 items[0] 42ms /tmp";

    expect(highlight(text, first)).toBe(highlight(text));
    expect(first).toHaveLength(11);
    first.forEach((highlighter, index) => {
        expect(highlighter).not.toBe(second[index]);
        expect(highlighter.regex).not.toBe(second[index].regex);
        highlighter.apply = () => "changed";
    });
    expect(highlight(text, first)).toContain("changed");
    expect(highlight(text, second)).toBe(highlight(text));
});

test("combine an extra highlighter with replacements, omissions and defaults", () => {
    const overrides: DefaultHighlighterOverrides = {
        unixProcess: false,
        number: createNumberHighlighter(s => `<${s}>`),
        keyword: undefined
    };
    const error: Highlighter = { regex: /E\d{3}/g, apply: s => `!${s}` };
    const highlighters = [error, ...createDefaultHighlighters(overrides)] as const;

    const expected = "\x1b[36mINFO\x1b[39m !E404 items[<0>]";
    expect(highlight("INFO E404 items[0]", highlighters)).toBe(expected);
});

test("a function restyles a built-in highlighter and keeps its expression and order", () => {
    const highlighters = createDefaultHighlighters({
        number: s => `<${s}>`,
        keyword: s => `[${s}]`,
        unixPath: s => `{${s}}`
    });
    expect(highlight("INFO ERROR 42ms /tmp 'x'", highlighters))
        .toBe("[INFO] [ERROR] <42ms> {/tmp} \x1b[93m'x'\x1b[39m");

    const defaults = createDefaultHighlighters();
    expect(highlighters.map(h => [h.regex, h.order])).toEqual(defaults.map(h => [h.regex, h.order]));
});

test("replacements retain their original positions regardless of property order", () => {
    const highlighters = createDefaultHighlighters({
        number: { regex: /abc/g, apply: () => "number" },
        date: { regex: /abc/g, apply: () => "date" }
    });
    expect(highlight("abc", highlighters)).toBe("date");
});

test("unknown highlighter names produce an actionable error in JavaScript", () => {
    const invalid = { number: false, datetime: false } as const;
    expect(() => createDefaultHighlighters(invalid)).toThrow(TypeError);
    expect(() => createDefaultHighlighters(invalid)).toThrow(/"datetime".*datetimeIso/);
    const invalidName = Object.fromEntries([["constructor", false]]);
    expect(() => createDefaultHighlighters(invalidName)).toThrow(/"constructor"/);
});

test("only own properties override built-in highlighters", () => {
    const overrides = Object.create({ number: false });
    expect(highlight("42", createDefaultHighlighters(overrides))).toBe("\x1b[34m42\x1b[39m");
});
