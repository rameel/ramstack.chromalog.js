export type {
    DefaultHighlighterName,
    DefaultHighlighterOverrides,
    Highlighter,
    HighlightOptions,
    KeywordOptions
} from "@/types";
export { highlight } from "@/highlight";
export {
    create_default_highlighters as createDefaultHighlighters,
    create_date_highlighter as createDateHighlighter,
    create_datetime_iso_highlighter as createDatetimeIsoHighlighter,
    create_duration_highlighter as createDurationHighlighter,
    create_guid_highlighter as createGuidHighlighter,
    create_http_status_highlighter as createHttpStatusHighlighter,
    create_ip4_highlighter as createIp4Highlighter,
    create_ip6_highlighter as createIp6Highlighter,
    create_key_highlighter as createKeyHighlighter,
    create_keyword_highlighter as createKeywordHighlighter,
    create_number_highlighter as createNumberHighlighter,
    create_string_highlighter as createStringHighlighter,
    create_time_highlighter as createTimeHighlighter,
    create_unix_path_highlighter as createUnixPathHighlighter,
    create_unix_process_highlighter as createUnixProcessHighlighter,
    create_url_highlighter as createUrlHighlighter,
    create_version_highlighter as createVersionHighlighter,
    create_windows_path_highlighter as createWindowsPathHighlighter
} from "@/highlighters";
