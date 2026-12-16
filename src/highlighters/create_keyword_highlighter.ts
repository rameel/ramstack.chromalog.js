import { cyan, gray, red, white, yellow } from "@/colors";
import type { Highlighter, KeywordOptions } from "@/types";

const black_on_green = (s: string) => "\x1b[42;30m " + s + " \x1b[0m";
const black_on_cyan = (s: string) => "\x1b[46;30m " + s + " \x1b[0m";
const black_on_red = (s: string) => "\x1b[41;30m " + s + " \x1b[0m";

const default_words = new Map<string, Highlighter["apply"]>([
    ["GET", black_on_green],
    ["HEAD", black_on_green],
    ["OPTIONS", black_on_green],
    ["POST", black_on_cyan],
    ["PUT", black_on_cyan],
    ["PATCH", black_on_cyan],
    ["CONNECT", black_on_cyan],
    ["DELETE", black_on_red],
    ["TRC", gray], ["TRACE", gray],
    ["VRB", gray], ["VERBOSE", gray],
    ["DBG", white], ["DEBUG", white],
    ["INF", cyan], ["INFO", cyan], ["NOTICE", cyan],
    ["WRN", yellow], ["WARN", yellow], ["WARNING", yellow],
    ["ERR", red], ["ERROR", red], ["FTL", red], ["FATAL", red],
    ["CRIT", red], ["CRITICAL", red],
    ["true", red], ["false", red], ["null", red],
    ["undefined", red], ["NaN", red], ["Infinity", red]
]);

/**
 * Creates a highlighter for HTTP methods, log levels and common JavaScript values.
 *
 * @param options - A transform for all built-in keywords or per-word overrides.
 * @returns A case-sensitive highlighter that matches whole, literal keywords.
 */
export function create_keyword_highlighter(options?: Highlighter["apply"] | KeywordOptions): Highlighter {
    const words = new Map(default_words);

    if (typeof options !== "function" && options?.words) {
        for (const [word, apply] of Object.entries(options.words)) {
            if (!word || apply === undefined) {
                continue;
            }

            if (apply === false) {
                words.delete(word);
            }
            else {
                words.set(word, apply);
            }
        }
    }

    // Prefer the longest literal when both "C" and "C++" match at the same position.
    const pattern = [...words.keys()]
        .sort((a, b) => b.length - a.length)
        .map(word => word.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"))
        .join("|");

    const boundary = String.raw`[\p{L}\p{M}\p{N}_]`;
    return {
        regex: pattern ? new RegExp(`(?<!${boundary})(?:${pattern})(?!${boundary})`, "gu") : /(?!)/g,
        apply: typeof options === "function" ? options : s => words.get(s)?.(s) ?? s
    };
}
