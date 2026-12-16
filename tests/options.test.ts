import { Writable } from "node:stream";
import { WriteStream } from "node:tty";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { createNumberHighlighter, highlight, type HighlightOptions } from "@/chromalog";

// Only stderr is a terminal. Its color depth comes from Node.js and depends on the environment.
beforeEach(() => {
    const terminal = { isTTY: true, getColorDepth: () => WriteStream.prototype.getColorDepth() };
    vi.spyOn(process, "stdout", "get").mockReturnValue(new Writable() as typeof process.stdout);
    vi.spyOn(process, "stderr", "get").mockReturnValue(Object.assign(new Writable(), terminal) as typeof process.stderr);

    for (const name of ["FORCE_COLOR", "NO_COLOR", "NODE_DISABLE_COLORS", "CI"]) {
        vi.stubEnv(name, undefined);
    }
    vi.stubEnv("TERM", "xterm");
});

afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllEnvs();
});

const highlighters = [createNumberHighlighter(s => `[${s}]`)] as const;

test("automatic detection uses stdout unless stderr is selected", () => {
    expect(highlight("42")).toBe("42");
    expect(highlight("42", highlighters)).toBe("42");
    expect(highlight("42", { highlighters })).toBe("42");
    expect(highlight("42", { highlighters, stream: "stderr" })).toBe("[42]");
    expect(highlight("42", { stream: "stderr" })).toBe("\x1b[34m42\x1b[39m");
});

test("FORCE_COLOR takes precedence over NO_COLOR and stream support", () => {
    vi.stubEnv("NO_COLOR", "1");
    for (const [value, expected] of [["1", "[42]"], ["true", "[42]"], ["", "[42]"], ["0", "42"]]) {
        vi.stubEnv("FORCE_COLOR", value);
        expect(highlight("42", { stream: "stdout", highlighters })).toBe(expected);
        expect(highlight("42", { stream: "stderr", highlighters })).toBe(expected);
    }
});

test("enabled takes precedence over NO_COLOR and stream support", () => {
    const options: HighlightOptions = { stream: "stderr", highlighters };
    vi.stubEnv("NO_COLOR", "1");
    expect(highlight("42", options)).toBe("42");
    expect(highlight("42", { highlighters, enabled: true })).toBe("[42]");

    vi.stubEnv("NO_COLOR", undefined);
    expect(highlight("42", options)).toBe("[42]");
});

test("disabled highlighting skips callbacks even on a supported stream", () => {
    const apply = vi.fn((s: string) => s);
    expect(highlight("42", {
        stream: "stderr",
        enabled: false,
        highlighters: [createNumberHighlighter(apply)]
    })).toBe("42");
    expect(apply).not.toHaveBeenCalled();
});

test("an empty list always replaces the defaults", () => {
    expect(highlight("42", { highlighters: [], enabled: true })).toBe("42");
    expect(highlight("42", { enabled: true })).toBe("\x1b[34m42\x1b[39m");
});
