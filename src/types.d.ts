/**
 * Describes a single highlighting rule.
 *
 * A highlighter defines how to detect a fragment of text using a regular
 * expression and how to transform the matched value into a highlighted
 * representation.
 */
export interface Highlighter {
    /**
     * Optional priority of the rule.
     *
     * Used only when two rules match exactly the same fragment of text.
     * Lower values have higher priority.
     *
     * Defaults to `0`.
     */
    order?: number;

    /**
     * Regular expression used to find matches in the input string.
     *
     * Matching starts at zero and finds all matches, even without `/g`.
     * The original expression's `lastIndex` is preserved.
     */
    regex: RegExp;

    /**
     * Transforms a matched substring into its highlighted form.
     *
     * @param m - The matched substring.
     * @returns The highlighted representation of the match.
     */
    apply: (m: string) => string;
}

/** Options for the keyword highlighter. */
export interface KeywordOptions {
    /** Case-sensitive literal words. A function adds or restyles a word, false removes it. */
    words?: Readonly<Record<string, Highlighter["apply"] | false | undefined>>;
}
