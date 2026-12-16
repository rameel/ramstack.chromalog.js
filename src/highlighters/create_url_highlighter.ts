import { green } from "@/colors";
import type { Highlighter } from "@/types";

/**
 * Creates a highlighter for HTTP, HTTPS, FTP, WebSocket and local file URLs.
 * Keeps enclosing delimiters and trailing sentence punctuation outside the match.
 */
export function create_url_highlighter(apply?: (m: string) => string): Highlighter {
    return {
        regex: /\b(?:(?:https?|ftp|wss?):\/\/(?![/?#])|file:\/\/\/)(?:[^\s\x00-\x1f\x7f-\x9f<>"'`()\[\]{}]|\([^\s()]*\)|\[[^\s\[\]]*\])+(?<![.,;:!?])/gi,
        apply: apply ?? green
    };
}
