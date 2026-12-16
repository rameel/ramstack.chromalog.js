import { cyan, gray, green, red, yellow } from "@/colors";
import type { Highlighter } from "@/types";

const colors = [gray, green, cyan, yellow, red];

/**
 * Creates a highlighter for standalone HTTP status codes from 100 to 599.
 * By default each status class has its own color.
 *
 * Uses a higher priority to win exact ties with the built-in highlighters.
 */
export function create_http_status_highlighter(apply?: (m: string) => string): Highlighter {
    return {
        order: -1,
        regex: /\b(?<!\d\.)[1-5]\d{2}\b(?!\.\d|%)/g,
        apply: apply ?? (s => colors[Number(s[0]) - 1](s))
    };
}
