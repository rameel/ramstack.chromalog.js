import type { DefaultHighlighterName, DefaultHighlighterOverrides, Highlighter } from "@/types";
import { create_date_highlighter } from "@/highlighters/create_date_highlighter";
import { create_datetime_iso_highlighter } from "@/highlighters/create_datetime_iso_highlighter";
import { create_duration_highlighter } from "@/highlighters/create_duration_highlighter";
import { create_guid_highlighter } from "@/highlighters/create_guid_highlighter";
import { create_http_status_highlighter } from "@/highlighters/create_http_status_highlighter";
import { create_ip4_highlighter } from "@/highlighters/create_ip4_highlighter";
import { create_ip6_highlighter } from "@/highlighters/create_ip6_highlighter";
import { create_key_highlighter } from "@/highlighters/create_key_highlighter";
import { create_keyword_highlighter } from "@/highlighters/create_keyword_highlighter";
import { create_number_highlighter } from "@/highlighters/create_number_highlighter";
import { create_string_highlighter } from "@/highlighters/create_string_highlighter";
import { create_time_highlighter } from "@/highlighters/create_time_highlighter";
import { create_unix_path_highlighter } from "@/highlighters/create_unix_path_highlighter";
import { create_unix_process_highlighter } from "@/highlighters/create_unix_process_highlighter";
import { create_url_highlighter } from "@/highlighters/create_url_highlighter";
import { create_version_highlighter } from "@/highlighters/create_version_highlighter";
import { create_windows_path_highlighter } from "@/highlighters/create_windows_path_highlighter";

export {
    create_date_highlighter,
    create_datetime_iso_highlighter,
    create_duration_highlighter,
    create_guid_highlighter,
    create_http_status_highlighter,
    create_ip4_highlighter,
    create_ip6_highlighter,
    create_key_highlighter,
    create_keyword_highlighter,
    create_number_highlighter,
    create_string_highlighter,
    create_time_highlighter,
    create_unix_path_highlighter,
    create_unix_process_highlighter,
    create_url_highlighter,
    create_version_highlighter,
    create_windows_path_highlighter,
};

const factories: Record<DefaultHighlighterName, (apply?: Highlighter["apply"]) => Highlighter> = {
    date: create_date_highlighter,
    datetimeIso: create_datetime_iso_highlighter,
    guid: create_guid_highlighter,
    ip4: create_ip4_highlighter,
    ip6: create_ip6_highlighter,
    keyword: create_keyword_highlighter,
    number: create_number_highlighter,
    string: create_string_highlighter,
    time: create_time_highlighter,
    unixPath: create_unix_path_highlighter,
    unixProcess: create_unix_process_highlighter,
    url: create_url_highlighter,
    version: create_version_highlighter,
    windowsPath: create_windows_path_highlighter
};

const names = Object.keys(factories) as DefaultHighlighterName[];

/**
 * Creates a fresh list of built-in highlighters in their default order.
 *
 * @param overrides - Changes by name. A function restyles a highlighter, an object replaces it, false omits it.
 * @throws TypeError if an override names an unknown highlighter.
 */
export function create_default_highlighters(overrides: DefaultHighlighterOverrides = {}): Highlighter[] {
    for (const name of Object.keys(overrides)) {
        if (!Object.hasOwn(factories, name)) {
            throw new TypeError(`Unknown highlighter "${name}". Expected one of ${names.join(", ")}.`);
        }
    }

    const highlighters: Highlighter[] = [];
    for (const name of names) {
        const override = Object.hasOwn(overrides, name) ? overrides[name] : undefined;
        if (override !== false) {
            highlighters.push(typeof override === "function"
                ? factories[name](override)
                : override ?? factories[name]());
        }
    }
    return highlighters;
}
