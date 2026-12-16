import { cyan } from "@/colors";
import type { Highlighter } from "@/types";

const group = "[0-9a-f]{1,4}";
// The last two groups can also be written as a dotted IPv4 address.
const pair = `(?:${group}:${group}|(?:\\d{1,3}\\.){3}\\d{1,3})`;
const forms = [`(?:${group}:){6}${pair}`];

// Enumerate the possible lengths of the suffix after ::, leaving at least one group compressed.
for (let right = 7; right >= 0; right--) {
    const prefix = right === 7 ? "" : `(?:${group}(?::${group}){0,${6 - right}})?`;
    const suffix = right === 0 ? "" : right === 1 ? group : `(?:${group}:){${right - 2}}${pair}`;

    forms.push(`${prefix}::${suffix}`);
}

// In ordinary text :: is often an operator or a marker. Skip it between spaces ("a :: b")
// and before a single word made of hex letters ("::add-mask::", "Vec<T>::add(x)").
const ambiguous = String.raw`(?<=\s)::(?=\s)|::[a-f]+(?![\w:/%])`;

const pattern = String.raw`(?<![\w:])(?!${ambiguous})(?:${forms.join("|")})(?:%[\w.-]+)?(?:/\d{1,3})?(?![\w:]|\.\d)`;

/**
 * Creates a highlighter for IPv6 addresses, including compressed forms,
 * IPv4 tails, zone identifiers and prefix lengths. Brackets and ports stay outside the match.
 */
export function create_ip6_highlighter(apply?: (m: string) => string): Highlighter {
    return {
        regex: new RegExp(pattern, "gi"),
        apply: apply ?? cyan
    };
}
