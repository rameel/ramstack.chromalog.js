import { expect, test } from "vitest";
import {
    createDefaultHighlighters,
    createDurationHighlighter,
    createHttpStatusHighlighter,
    createIp6Highlighter,
    createKeyHighlighter,
    createNumberHighlighter,
    createStringHighlighter,
    createTimeHighlighter,
    createUrlHighlighter,
    createVersionHighlighter,
    highlight,
    type DefaultHighlighterOverrides,
    type Highlighter
} from "@/chromalog";

test("each default list has its own highlighters and expressions", () => {
    const first = createDefaultHighlighters();
    const second = createDefaultHighlighters();
    const text = "INFO 2026-12-16 12:34:56 items[0] 42ms /tmp";

    expect(highlight(text, first)).toBe(highlight(text));
    expect(first).toHaveLength(14);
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
    expect(highlight("INFO E404 items[0]", { highlighters })).toBe(expected);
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

test("URL, IPv6 and version highlighting is on by default and can be disabled", () => {
    const text = "https://example.org ::1 v1.2.3";
    expect(highlight(text)).toBe("\x1b[32mhttps://example.org\x1b[39m \x1b[36m::1\x1b[39m \x1b[35mv1.2.3\x1b[39m");
    const highlighters = createDefaultHighlighters({ url: false, ip6: false, version: false, number: false });
    expect(highlight(text, highlighters)).toBe(text);
});

test("whole URLs and quoted strings take precedence over embedded values", () => {
    const highlighters = createDefaultHighlighters({
        url: createUrlHighlighter(s => `[url ${s}]`),
        ip6: createIp6Highlighter(s => `[ip6 ${s}]`),
        version: createVersionHighlighter(s => `[version ${s}]`),
        string: createStringHighlighter(s => `[string ${s}]`)
    });
    const url = "https://[::1]:443/v1.2.3?active=true";
    expect(highlight(`${url} ::1 v1.2.3 "${url}"`, highlighters))
        .toBe(`[url ${url}] [ip6 ::1] [version v1.2.3] [string "${url}"]`);
});

test("keys, HTTP status codes and durations are opt-in and compose with the defaults", () => {
    expect(highlight("status=503 elapsed=120ms")).toBe("status=\x1b[34m503\x1b[39m elapsed=\x1b[34m120ms\x1b[39m");

    const defaults = createDefaultHighlighters({
        number: createNumberHighlighter(s => `[number ${s}]`),
        time: createTimeHighlighter(s => `[time ${s}]`)
    });
    const optional = [
        createKeyHighlighter(s => `[key ${s}]`),
        createHttpStatusHighlighter(s => `[status ${s}]`),
        createDurationHighlighter(s => `[duration ${s}]`)
    ];
    const text = "14:30:00 status=503 elapsed=120ms timeout=3 m retries=2 ERROR=1";
    const expected = "[time 14:30:00] [key status]=[status 503] [key elapsed]=[duration 120ms] "
        + "[key timeout]=[duration 3 m] [key retries]=[number 2] [key ERROR]=[number 1]";

    // The optional highlighters win exact ties regardless of their position in the list.
    expect(highlight(text, [...optional, ...defaults])).toBe(expected);
    expect(highlight(text, [...defaults, ...optional])).toBe(expected);
});
