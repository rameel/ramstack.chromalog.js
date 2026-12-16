import { expect, test } from "vitest";
import { createIp6Highlighter, highlight } from "@/chromalog";

const ip6 = createIp6Highlighter(s => `<${s}>`);

test("matches full, compressed, scoped and mixed IPv6 addresses", () => {
    for (const address of [
        "2001:0DB8:0000:0000:0008:0800:200C:417A",
        "2001:db8::1", "::", "::1", "fe80::1%eth0", "2001:db8::/32",
        "::ffff:192.0.2.1", "0:0:0:0:0:ffff:192.0.2.1", "2001:db8::192.0.2.1"
    ]) {
        expect(highlight(`addr=${address},`, [ip6])).toBe(`addr=<${address}>,`);
    }
});

test("allows compression at any position with at least one group omitted", () => {
    const groups = ["1", "2", "3", "4", "5", "6", "7"];
    for (let left = 0; left <= 7; left++) {
        for (let right = 0; right <= 7 - left; right++) {
            const address = groups.slice(0, left).join(":") + "::" + groups.slice(7 - right).join(":");
            expect(highlight(address, [ip6])).toBe(`<${address}>`);
        }
    }
});

test("leaves brackets, ports and neighboring text outside an IPv6 address", () => {
    expect(highlight("local=[::1]:8080 remote=[2001:db8::a]:443", [ip6]))
        .toBe("local=[<::1>]:8080 remote=[<2001:db8::a>]:443");
});

test("skips times, MAC addresses, scope operators and malformed IPv6 addresses", () => {
    const text = "12:34:56.789 00:11:22:33:44:55 class::method 1::2::3 1:::2 1:2:3:4:5:6:7:8:9 abcd0::1";
    expect(highlight(text, [ip6])).toBe(text);
});

test("skips :: between spaces and before a word made of hex letters", () => {
    const text = "a :: b ::add-mask::secret ::add-path::/bin Vec<T>::add(x) ::face, ::";
    expect(highlight(text, [ip6])).toBe("a :: b ::add-mask::secret ::add-path::/bin Vec<T>::add(x) ::face, <::>");
});

test("keeps :: next to punctuation and short addresses that cannot be words", () => {
    expect(highlight("[::]:80 (::) ::/0 ::a/128 ::abc%eth0 ::dead:beef ::a1 fd00::a-fd00::ff", [ip6]))
        .toBe("[<::>]:80 (<::>) <::/0> <::a/128> <::abc%eth0> <::dead:beef> <::a1> <fd00::a>-<fd00::ff>");
});
