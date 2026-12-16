import { gray } from "@/colors";
import type { Highlighter } from "@/types";

/**
 * Creates a highlighter for whitespace-delimited key=value fields.
 * Only the key is matched, leaving the value available to other highlighters.
 *
 * Uses a higher priority to win exact ties with the built-in highlighters.
 */
export function create_key_highlighter(apply?: (m: string) => string): Highlighter {
    return {
        order: -1,
        regex: /(?<!\S)[a-zA-Z_][\w.-]*(?==(?![=>]))/g,
        apply: apply ?? gray
    };
}
