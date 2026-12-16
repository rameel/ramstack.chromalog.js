import { magenta } from "@/colors";
import type { Highlighter } from "@/types";

/**
 * Creates a highlighter for three-part versions with an optional v prefix,
 * prerelease identifiers and build metadata.
 */
export function create_version_highlighter(apply?: (m: string) => string): Highlighter {
    return {
        regex: /(?<![\w.])v?\d+\.\d+\.\d+(?:-[a-z0-9-]+(?:\.[a-z0-9-]+)*)?(?:\+[a-z0-9-]+(?:\.[a-z0-9-]+)*)?(?!\w|\.\d)/gi,
        apply: apply ?? magenta
    };
}
