import { magenta } from "@/colors";
import type { Highlighter } from "@/types";

// Each unit can occur once, in descending order. This keeps "1h 2m" together
// and separates adjacent measurements such as "120 ms 250 ms".
const parts = ["d", "h", "m(?:in)?", "s", "ms", "[uµμ]s", "ns"]
    .map(unit => String.raw`(?:[ \t]*\d+(?:\.\d+)?[ \t]*${unit})?`)
    .join("");

// The first character must be a digit and the next character after the match
// cannot be one. This also rules out empty matches when all parts are optional.
const pattern = String.raw`\b(?=\d)${parts}(?![\p{L}\p{M}\p{N}_])`;

/**
 * Creates a highlighter for elapsed times such as 120 ms and 1h23m45s.
 * Both m and min mean minutes.
 *
 * Uses a higher priority to win exact ties with the built-in highlighters.
 */
export function create_duration_highlighter(apply?: (m: string) => string): Highlighter {
    return {
        order: -1,
        regex: new RegExp(pattern, "gu"),
        apply: apply ?? magenta
    };
}
