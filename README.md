# @ramstack/chromalog
[![NPM](https://img.shields.io/npm/v/@ramstack/chromalog)](https://www.npmjs.com/package/@ramstack/chromalog)
[![MIT](https://img.shields.io/github/license/rameel/ramstack.chromalog.js)](https://github.com/rameel/ramstack.chromalog.js/blob/main/LICENSE)

A small and simple library for log highlighting before printing text to the terminal.

![screenshot](https://raw.githubusercontent.com/rameel/ramstack.chromalog.js/468f2e92d540246f5775d05a2d0daf6487f18af1/assets/screenshot.png)


## Installation
```bash
npm install @ramstack/chromalog
```

Requires Node.js 22.13 or later.


## Basic usage
Call `highlight` with a string to use the built-in highlighters.

```ts
import { highlight } from "@ramstack/chromalog";

console.log(
  highlight("INFO 2024-01-31 12:45:10 User logged in")
);
```

The built-in highlighters recognize the following patterns.

* dates and times
* ISO date-time strings
* numbers
* single- and double-quoted strings with backslash escapes, within one line
* IPv4 and IPv6 addresses, including compressed IPv6 and IPv4-mapped addresses
* HTTP, HTTPS, FTP, WS, WSS and `file:///` URLs
* three-part versions such as `1.2.3` and `v2.0.0-beta.1+build.7`
* GUID / UUID values
* common keywords (log levels, HTTP methods and JavaScript values)
* Unix and Windows paths
* Unix process names


## Customizing the defaults
Use `createDefaultHighlighters()` to add your own highlighters and to restyle, replace or disable the built-in ones by name. Build the list once outside the loop that processes log lines.

```ts
import {
  createDefaultHighlighters,
  highlight,
  type Highlighter
} from "@ramstack/chromalog";

const errorCode: Highlighter = {
  regex: /\bE\d{3}\b/g,
  apply: value => `<${value}>`
};

const highlighters = [
  errorCode,
  ...createDefaultHighlighters({
    number: value => `[${value}]`,
    unixProcess: false
  })
];

console.log(highlight("INFO E404 after 42ms", highlighters));
```

Each name accepts one of the following values.

* A function changes the style and keeps the pattern. For `keyword`, it applies to all built-in keywords.
* A `Highlighter` object replaces the built-in highlighter at the same position.
* `false` removes the highlighter.

Omitted names keep their defaults, and unknown names throw a `TypeError`. Each call creates a fresh list.

The available names are `date`, `datetimeIso`, `guid`, `ip4`, `ip6`, `keyword`, `number`, `string`, `time`, `unixPath`, `unixProcess`, `url`, `version` and `windowsPath`. TypeScript users can import `DefaultHighlighterName` and `DefaultHighlighterOverrides` from the package.

A URL includes its query string and fragment. For a standalone IPv6 address such as `[::1]:8080`, only `::1` is highlighted as the address. A `::` between spaces or before a word such as `::add` is not treated as an address. Dotted dates such as `2026.01.19` take precedence over versions in the default list.


## Optional highlighters
For structured logs, add these highlighters to the defaults. Their `order` is `-1`, so they win exact ties with the built-in highlighters at any position in the array. A custom highlighter needs a lower `order` to win a tie with them.

```ts
import {
  createDefaultHighlighters,
  createDurationHighlighter,
  createHttpStatusHighlighter,
  createKeyHighlighter,
  highlight
} from "@ramstack/chromalog";

const highlighters = [
  createKeyHighlighter(),
  createHttpStatusHighlighter(),
  createDurationHighlighter(),
  ...createDefaultHighlighters()
];

console.log(highlight("GET /orders status=503 elapsed=120 ms retry_in=3 m", highlighters));
```

| Factory                       | Matches                                                                                                                                        | Default style                                                             |
| ----------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------- |
| `createKeyHighlighter`        | Names in whitespace-separated `key=value` fields, including `user_id`, `req.id` and `trace-id`. Values remain available to other highlighters. | Gray                                                                      |
| `createHttpStatusHighlighter` | Standalone codes from 100 through 599, regardless of the surrounding log format                                                                | Gray for 1xx, green for 2xx, cyan for 3xx, yellow for 4xx and red for 5xx |
| `createDurationHighlighter`   | Elapsed times such as `120ms`, `3 m`, `1h23m45s` and `1 h 23 m 45.678 s`                                                                       | Magenta                                                                   |

Durations accept `d`, `h`, `m` or `min`, `s`, `ms`, `us` (also `µs` and `μs`) and `ns`. Components in descending unit order form one match. Spaces and tabs are allowed within a duration, and a line break ends it. The highlighter interprets `m` as minutes even when the surrounding text could mean meters. Values such as `00:01:23` are left to the time highlighter.


## Selecting highlighters
Pass an array to choose exactly which highlighters run.

```ts
import {
  createNumberHighlighter,
  createStringHighlighter,
  highlight
} from "@ramstack/chromalog";

const highlighters = [
  createNumberHighlighter(),
  createStringHighlighter()
];

console.log(
  highlight("value=42 name='test'", highlighters)
);
```

The array replaces the entire default list. An empty array leaves the input unchanged.


## Customizing colors
A styling function receives the matched text and must return a string. Pass it to `createDefaultHighlighters()` under the name of a built-in highlighter. The other highlighters keep their default styles.

This example uses `picocolors`.

```ts
import pc from "picocolors";
import { createDefaultHighlighters, highlight } from "@ramstack/chromalog";

const highlighters = createDefaultHighlighters({
  number: value => pc.bgYellow(pc.black(value))
});

console.log(highlight("INFO price=199", highlighters));
```

Each factory, such as `createNumberHighlighter`, accepts the same function as an optional argument. You can use any coloring library or return plain text if needed.


## Customizing keywords
Pass a `words` object to `createKeywordHighlighter` to change individual keywords. A function adds a keyword or replaces its style. Set a keyword to `false` to remove it. Other keywords keep their default styles.

```ts
import pc from "picocolors";
import {
  createDefaultHighlighters,
  createKeywordHighlighter,
  highlight
} from "@ramstack/chromalog";

const highlighters = createDefaultHighlighters({
  keyword: createKeywordHighlighter({
    words: {
      ERROR: pc.redBright,
      CRITICAL: pc.bgRed,
      AUDIT: pc.green,
      GET: false
    }
  })
});

console.log(highlight("AUDIT OPTIONS /orders", highlighters));
```

Keywords are case-sensitive literal strings. Write `"C++"` directly. The factory escapes special characters and prefers longer words. It checks Unicode letters, marks, numbers and underscores at word boundaries. Empty keys are ignored.

To apply one style to all built-in keywords, use `createDefaultHighlighters({ keyword: pc.yellow })`. For a reusable configuration object, import the `KeywordOptions` type.

The defaults include `OPTIONS` and `CONNECT`, log levels such as `CRIT`, `CRITICAL`, `NOTICE`, `VERBOSE` and `VRB`, and the values `undefined`, `NaN` and `Infinity`. `TRACE` is styled as a log level, not as an HTTP method.


## Writing your own highlighter
A `Highlighter` has three fields.

* `regex` finds matches. Matching starts at zero and finds all occurrences, even without `/g`. The original `lastIndex` is preserved.
* `apply` transforms the matched text into a string.
* `order` is an optional number used to break ties.

```ts
import pc from "picocolors";
import { highlight, type Highlighter } from "@ramstack/chromalog";

const errorCode: Highlighter = {
  regex: /E\d{3}/g,
  apply: pc.red
};

console.log(highlight("Error E404 occurred", [errorCode]));
```


## Highlighter priority (`order`)
When matches overlap, the following criteria apply in order.

1. The earliest start wins.
2. For the same start, the longest match wins.
3. For the same span, the lowest `order` wins. The default is `0`.
4. If all three are equal, the first highlighter in the array wins.

For example, place a custom highlighter for `ERROR` before the defaults to win an exact tie. Inside `"ERROR"`, the quoted string still wins because it starts earlier.


## Color support
The second argument to `highlight` can also be a `HighlightOptions` object. Its optional `highlighters` array works just like a directly supplied array. Omit it to use the defaults.

```ts
import { highlight, type HighlightOptions } from "@ramstack/chromalog";

const options: HighlightOptions = { stream: "stderr" };
console.error(highlight("ERROR Request failed", options));

console.log(highlight("INFO Plain text", { enabled: false }));
```

`highlight` returns a string. The `stream` option only selects which stream to check for color support. The default is `"stdout"`.

1. `enabled: true` runs the highlighters unconditionally. `enabled: false` returns the original text without calling them.
2. Otherwise, the `FORCE_COLOR` environment variable decides for any stream. `FORCE_COLOR=1` enables highlighting, and `FORCE_COLOR=0` disables it.
3. Otherwise, a nonempty `NO_COLOR` environment variable disables highlighting. In Node.js 22, an empty value disables it too.
4. Otherwise, highlighting is enabled when the selected stream is a terminal with color support, as detected by Node.js.

The library does not read command-line flags. To support `--color` and `--no-color`, parse them in your application and pass the result as `enabled`. When neither flag is present, the value is `undefined` and the detection above applies.

```ts
import { parseArgs } from "node:util";
import { highlight } from "@ramstack/chromalog";

const { values } = parseArgs({
  options: { color: { type: "boolean" } },
  allowNegative: true
});

console.log(highlight("INFO Server started", { enabled: values.color }));
```

In worker threads, the standard streams are not terminals, so highlighting is off by default. Check color support in the main thread and pass it to the worker as `enabled`.

Third-party styling functions may perform their own color detection.


## Notes
> [!NOTE]
> * This package is **Node.js only**.
> * Matches that overlap ANSI CSI or OSC sequences, such as colors and hyperlinks, are skipped, even with custom highlighters.
> * Call `highlight` once, before applying other styles. Write `pc.red(highlight(text))` rather than `highlight(pc.red(text))`, where a match resets the outer color for the rest of the text.
> * Built-in highlighters match patterns without validating values.
> * The default HTTP method styles add a space on each side of the method and reset terminal styling afterward.


## Contributions
Bug reports and contributions are welcome.


## License
This package is released as open source under the **MIT License**.
See the [LICENSE](https://github.com/rameel/ramstack.chromalog.js/blob/main/LICENSE) file for more details.
