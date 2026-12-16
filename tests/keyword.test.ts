import { describe, expect, test } from "vitest";
import { highlight } from "@/highlight";
import { create_keyword_highlighter } from "@/highlighters";

describe("keyword", () => {
    const keywords = [
        "GET", "HEAD", "POST", "PUT", "PATCH", "DELETE", "OPTIONS", "CONNECT",
        "TRC", "TRACE", "VRB", "VERBOSE", "DBG", "DEBUG",
        "INF", "INFO", "NOTICE", "WRN", "WARN", "WARNING",
        "ERR", "ERROR", "FTL", "FATAL", "CRIT", "CRITICAL",
        "true", "false", "null", "undefined", "NaN", "Infinity"
    ];

    test("highlights keywords", () => {
        const highlighter = create_keyword_highlighter(s => `[kw: ${s}]`);
        for (let keyword of keywords) {
            expect(
                highlight(`(${keyword})-(${keyword})`, [highlighter])
            ).toBe(`([kw: ${keyword}])-([kw: ${keyword}])`);
        }
    });

    test("does not highlight non-keywords", () => {
        const highlighter = create_keyword_highlighter(s => `[kw: ${s}]`);
        for (let keyword of keywords) {
            expect(
                highlight(`A${keyword}-${keyword}B`, [highlighter])
            ).toBe(`A${keyword}-${keyword}B`);
        }
    });

    const mark = (s: string) => `[${s}]`;

    test("adds, replaces and removes individual keywords without changing the defaults", () => {
        const words = { ERROR: mark, AUDIT: mark, GET: false, INFO: undefined } as const;
        const highlighter = create_keyword_highlighter({ words });

        expect(highlight("ERROR AUDIT audit GET INFO", [highlighter]))
            .toBe("[ERROR] [AUDIT] audit GET \x1b[36mINFO\x1b[39m");
        expect(highlight("ERROR AUDIT GET", [create_keyword_highlighter()]))
            .toBe("\x1b[31mERROR\x1b[39m AUDIT \x1b[42;30m GET \x1b[0m");
        expect(highlight("GET", [highlighter, { regex: /GET/g, apply: mark }])).toBe("[GET]");
    });

    test("keeps TRACE as a log level and distinguishes new keyword styles", () => {
        expect(highlight("TRACE NOTICE CRITICAL undefined"))
            .toBe("\x1b[90mTRACE\x1b[39m \x1b[36mNOTICE\x1b[39m \x1b[31mCRITICAL\x1b[39m \x1b[31mundefined\x1b[39m");
    });

    test("matches the longest literal keyword and escapes regex characters", () => {
        const words = { C: mark, "C++": mark, "a.b": mark, "(foo|bar)": mark, "[x]": mark };
        const highlighter = create_keyword_highlighter({ words });
        expect(highlight("C C++ a.b axb (foo|bar) foo [x]", [highlighter]))
            .toBe("[C] [C++] [a.b] axb [(foo|bar)] foo [[x]]");
    });

    test("respects Unicode letters, combining marks and numbers at word boundaries", () => {
        const highlighter = create_keyword_highlighter({ words: { ОШИБКА: mark } });
        const text = "ОШИБКАМИ текстERROR INFO\u0301 INFO٢";
        expect(highlight("ОШИБКА " + text, [highlighter])).toBe("[ОШИБКА] " + text);
    });

    test("allows words that are also properties of Object.prototype", () => {
        const words = { toString: mark, constructor: mark, ["__proto__"]: mark };
        expect(highlight("toString constructor __proto__", [create_keyword_highlighter({ words })]))
            .toBe("[toString] [constructor] [__proto__]");
    });

    test("an empty key and a fully disabled dictionary never produce matches", () => {
        const words = Object.fromEntries(keywords.map(word => [word, false] as const));
        const highlighter = create_keyword_highlighter({ words: { ...words, "": mark } });
        expect(highlighter.regex.test(" INFO ")).toBe(false);
    });
});
