import { expect, test } from "vitest";
import { createDateHighlighter, createDefaultHighlighters, createVersionHighlighter, highlight } from "@/chromalog";

const version = createVersionHighlighter(s => `<${s}>`);

test("matches versions with optional prefixes, prerelease and build components", () => {
    const text = "release=1.2.3 v2.0.0-beta.1+sha.89 V10.11.12+build-7.";
    expect(highlight(text, [version])).toBe("release=<1.2.3> <v2.0.0-beta.1+sha.89> <V10.11.12+build-7>.");
});

test("does not match fractions, IPv4 addresses or parts of longer identifiers", () => {
    const text = "1.2 0.75 192.168.1.1/24 1.2.3.4.5 app1.2.3 1.2.3x";
    expect(highlight(text, [version])).toBe(text);
});

test("dates take precedence over versions on an identical span", () => {
    const highlighters = createDefaultHighlighters({
        version,
        date: createDateHighlighter(s => `[${s}]`)
    });
    expect(highlight("2024.01.31 31.01.2024 1.2.3", highlighters)).toBe("[2024.01.31] [31.01.2024] <1.2.3>");
});
