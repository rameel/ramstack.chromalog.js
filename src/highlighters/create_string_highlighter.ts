import { yellow_bright } from "@/colors";
import type { Highlighter } from "@/types";

/**
 * Creates a highlighter for string literals.
 *
 * Matches single- and double-quoted strings with backslash escapes on one line.
 *
 * @param apply - Optional custom transform function for a matched value.
 * @returns A configured string highlighter.
 */
export function create_string_highlighter(apply?: (m: string) => string): Highlighter {
    return {
        regex: /(?<![\w\\])(?:"(?:[^"\\\r\n\u2028\u2029]|\\.)*"|'(?:[^'\\\r\n\u2028\u2029]|\\.)*')/g,
        apply: apply ?? yellow_bright
    };
}
