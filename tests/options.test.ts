import { Writable } from "node:stream";
import { WriteStream } from "node:tty";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { createNumberHighlighter, highlight } from "@/chromalog";

// Replaces stdout. The color depth of a terminal comes from Node.js and depends on the environment.
function mock_stdout(terminal: boolean) {
    const properties = terminal ? { isTTY: true, getColorDepth: () => WriteStream.prototype.getColorDepth() } : {};
    vi.spyOn(process, "stdout", "get")
        .mockReturnValue(Object.assign(new Writable(), properties) as typeof process.stdout);
}

beforeEach(() => {
    for (const name of ["FORCE_COLOR", "NO_COLOR", "NODE_DISABLE_COLORS", "CI"]) {
        vi.stubEnv(name, undefined);
    }
    vi.stubEnv("TERM", "xterm");
});

afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllEnvs();
});

const highlighters = [createNumberHighlighter(s => `[${s}]`)];

test("highlights only when stdout is a terminal and NO_COLOR is not set", () => {
    mock_stdout(false);
    expect(highlight("42", highlighters)).toBe("42");

    mock_stdout(true);
    expect(highlight("42", highlighters)).toBe("[42]");

    vi.stubEnv("NO_COLOR", "1");
    expect(highlight("42", highlighters)).toBe("42");
});

test("FORCE_COLOR takes precedence over NO_COLOR and stream support", () => {
    vi.stubEnv("NO_COLOR", "1");
    for (const [value, expected] of [["1", "[42]"], ["true", "[42]"], ["", "[42]"], ["0", "42"]]) {
        vi.stubEnv("FORCE_COLOR", value);
        for (const terminal of [false, true]) {
            mock_stdout(terminal);
            expect(highlight("42", highlighters)).toBe(expected);
        }
    }
});
