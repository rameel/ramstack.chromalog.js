import { styleText } from "node:util";
import { create_default_highlighters } from "@/highlighters";
import type { Highlighter } from "@/types";

const default_highlighters = create_default_highlighters();

/**
 * Applies highlighters to the specified string.
 *
 * @param value - The input string to highlight.
 * @param highlighters - The complete list of highlighters. Omit it to use the built-in ones.
 * @returns The highlighted string, or the original input when stdout does not support colors.
 */
export function highlight(value: string, highlighters?: readonly Highlighter[]): string {
    if (!supports_color(process.stdout)) {
        return value;
    }

    const matches: MatchResult[] = [];
    for (const highlighter of highlighters ?? default_highlighters) {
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

function supports_color(stream: NodeJS.WriteStream): boolean {
    // styleText checks the stream, FORCE_COLOR and NO_COLOR, and leaves the text unchanged without color support.
    return styleText("red", "x", { stream }) !== "x";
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
