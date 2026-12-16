import { blue } from "@/colors";
import type { Highlighter } from "@/types";

/**
 * Creates a highlighter for numeric values.
 *
 * Matches decimal numbers with optional exponents and units, and hexadecimal values.
 *
 * @param apply - Optional custom transform function for a matched value.
 * @returns A configured number highlighter.
 */
export function create_number_highlighter(apply?: (m: string) => string): Highlighter {
    return {
        regex: /\b(?:\d+(?:\.\d+)?(?:[eE][+-]?\d+)?(?:[a-zA-Z]{1,3}|%)?|0x[0-9a-fA-F]+)(?!\w)/g,
        apply: apply ?? blue
    };
}
