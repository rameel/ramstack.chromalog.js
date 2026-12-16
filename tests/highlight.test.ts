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

test("null means the defaults for JavaScript callers", () => {
    expect(highlight("42", null as unknown as undefined)).toBe("\x1b[34m42\x1b[39m");
});

test("an explicit empty array disables the defaults", () => {
    expect(highlight("INFO 42", [])).toBe("INFO 42");
});

test("ANSI sequences are preserved for default and custom highlighters", () => {
    const text = "\x1b[31mError\x1b[0m";
    const number = createNumberHighlighter(s => `[${s}]`);
    expect(highlight(text)).toBe(text);
    expect(highlight(text + " 42", [number])).toBe(text + " [42]");
});

test("a custom match cannot overwrite part or all of a control sequence", () => {
    const text = "a\x1b[38;5;123mX\x1b[0m b";
    const highlighters = [
        { regex: /a.*X/g, apply: () => "lost" },
        { regex: /\d+|b/g, apply: (s: string) => `[${s}]` }
    ];
    expect(highlight(text, highlighters)).toBe("a\x1b[38;5;123mX\x1b[0m [b]");
});

test("OSC hyperlinks and titles are preserved while their visible text is highlighted", () => {
    const url = "https://example.com/v1.2.3/42";
    // BEL, ST and the 8-bit forms of OSC and ST
    for (const [start, end] of [["\x1b]", "\x07"], ["\x1b]", "\x1b\\"], ["\x9d", "\x9c"]]) {
        const open = `${start}8;id=7;${url}${end}`;
        const close = `${start}8;;${end}`;
        expect(highlight(`${open}order${close}`)).toBe(`${open}order${close}`);
        expect(highlight(`${open}42 items${close} 17`))
            .toBe(`${open}\x1b[34m42\x1b[39m items${close} \x1b[34m17\x1b[39m`);
        expect(highlight(open + url + close)).toBe(`${open}\x1b[32m${url}\x1b[39m${close}`);
        expect(highlight(`${start}0;build 42${end}`)).toBe(`${start}0;build 42${end}`);
    }
});

test("an unterminated OSC sequence does not disable highlighting on the following lines", () => {
    expect(highlight("\x1b]0;title\n42 \x07")).toBe("\x1b]\x1b[34m0\x1b[39m;title\n\x1b[34m42\x1b[39m \x07");
});
