import type { Highlighter } from "@/types";
import supports_color from "supports-color";
import {
    create_date_highlighter,
    create_datetime_iso_highlighter,
    create_guid_highlighter,
    create_ip4_highlighter,
    create_keyword_highlighter,
    create_number_highlighter,
    create_string_highlighter,
    create_time_highlighter,
    create_unix_path_highlighter,
    create_unix_process_highlighter,
    create_windows_path_highlighter
} from "@/highlighters";

const default_rules: Highlighter[] = [
    create_date_highlighter(),
    create_datetime_iso_highlighter(),
    create_guid_highlighter(),
    create_ip4_highlighter(),
    create_keyword_highlighter(),
    create_number_highlighter(),
    create_string_highlighter(),
    create_time_highlighter(),
    create_unix_path_highlighter(),
    create_unix_process_highlighter(),
    create_windows_path_highlighter()
];

/**
 * Applies highlighting rules to the specified string.
 *
 * If no rules are provided, a default set of built-in highlighters is used.
 *
 * @param value - The input string to highlight.
 * @param rules - Optional list of highlighter rules to apply.
 * @returns The highlighted string.
 */
export function highlight(value: string, rules?: Highlighter[]): string {
    if (!supports_color.stdout) {
        return value;
    }

    const matches: MatchResult[] = [];
    for (const highlighter of rules ?? default_rules) {
        gather_matches(value, highlighter, matches);
    }

    if (matches.length === 0) {
        return value;
    }

    // Stable sort preserves highlighter order when all three keys are equal.
    matches.sort((a, b) => a.start - b.start || b.end - a.end || a.order - b.order);

    // Walk ANSI control sequences in parallel with the sorted matches: CSI (colors, cursor)
    // and OSC (hyperlinks, titles). An OSC payload cannot contain control characters,
    // so an unterminated sequence never extends past the end of the line.
    const ansi = /(?:\x1b\[|\x9b)[0-?]*[ -/]*[@-~]|(?:\x1b\]|\x9d)[^\x00-\x1f\x7f-\x9f]*(?:\x07|\x1b\\|\x9c)/g;
    let sequence = ansi.exec(value);
    let pos = 0;

    const builder: string[] = [];

    for (const match of matches) {
        if (match.start < pos) {
            continue;
        }

        while (sequence && sequence.index + sequence[0].length <= match.start) {
            sequence = ansi.exec(value);
        }

        if (sequence && sequence.index < match.end) {
            continue;
        }

        if (match.start > pos) {
            builder.push(value.slice(pos, match.start));
        }

        builder.push(match.highlighter.apply(match.value));
        pos = match.end;
    }

    if (pos < value.length) {
        builder.push(value.slice(pos));
    }

    return builder.join("");
}

function gather_matches(value: string, highlighter: Highlighter, matches: MatchResult[]) {
    let regex = highlighter.regex;

    if (!regex.global || regex.lastIndex !== 0) {
        regex = new RegExp(regex.source, regex.global ? regex.flags : regex.flags + "g");
    }

    for (const match of value.matchAll(regex)) {
        if (match[0].length > 0) {
            matches.push({
                order: highlighter.order ?? 0,
                start: match.index,
                end: match.index + match[0].length,
                value: match[0],
                highlighter
            });
        }
    }
}

interface MatchResult {
    order: number;
    start: number;
    end: number;
    value: string;
    highlighter: Highlighter;
}
