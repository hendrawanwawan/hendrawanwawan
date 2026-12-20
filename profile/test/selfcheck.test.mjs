import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { streaks, languages } from "../src/derive.mjs";
import { render } from "../src/cards.mjs";
import { wrap } from "../src/svg.mjs";

const json = async (p) => JSON.parse(await readFile(new URL(`../data/${p}`, import.meta.url), "utf8"));

test("streaks: longest run, and an empty today does not break the current one", () => {
  const days = [1, 2, 0, 3, 1, 0].map((count, i) => ({ date: `2026-01-0${i + 1}`, count }));
  assert.deepEqual(streaks(days, "2026-01-06"), { longest: 2, current: 2 });
  assert.deepEqual(streaks(days, "2026-01-07"), { longest: 2, current: 0 });
  assert.deepEqual(streaks([], "2026-01-01"), { longest: 0, current: 0 });
});

test("languages: shares sum to 1 and the tail folds into Lainnya", () => {
  const repo = (...ls) => ({ languages: { edges: ls.map(([name, size]) => ({ size, node: { name, color: "#000" } })) } });
  const out = languages([repo(["PHP", 60], ["JS", 20]), repo(["PHP", 10], ["Go", 5], ["C", 5])], 2);
  assert.deepEqual(out.map((l) => l.name), ["PHP", "JS", "Lainnya"]);
  assert.ok(Math.abs(out.reduce((s, l) => s + l.pct, 0) - 1) < 1e-9);
});

test("wrap: respects width, cuts long words, ellipsis only when text is dropped", () => {
  assert.deepEqual(wrap("satu dua tiga", 8, 2), ["satu dua", "tiga"]);
  assert.deepEqual(wrap("Sistem Kasir Laundry", 13, 1), ["Sistem Kasir…"]);
  assert.ok(wrap("a ".repeat(100), 10, 2).every((l) => l.length <= 10));
  assert.deepEqual(wrap("abcdefghij", 4, 3), ["abcd", "efgh", "ij"]);
});

test("render: safe, self-contained tiles and a README that only points at real files", async () => {
  const stats = await json("stats.json"), profile = await json("profile.json");
  stats.recent = [{ ...stats.recent[0], name: "x", desc: `<script>alert(1)</script> & "q"` }, ...stats.recent.slice(1)];
  const waka = "<!--START_SECTION:waka-->\nKEEP\n<!--END_SECTION:waka-->";
  const { files, readme } = render(stats, profile, waka);

  for (const [name, svg] of Object.entries(files)) {
    assert.match(svg, /<title>[^<]+<\/title>/, `${name} has no <title>`);
    assert.doesNotMatch(svg, /<script|<foreignObject|<image|\b(href|src)=/i, `${name} has active or external content`);
    assert.ok(svg.length < 150_000, `${name} is ${svg.length} bytes`);
  }
  assert.match(Object.values(files).join(""), /&lt;script&gt;alert\(1\)&lt;\/script&gt; &amp; &quot;q&quot;/);
  for (const [, f] of readme.matchAll(/profile\/dist\/cards\/([\w-]+\.svg)/g)) assert.ok(files[f], `README links missing ${f}`);
  for (const [, url] of readme.matchAll(/srcset="([^"]*)"/g)) assert.ok(!url.includes(","), `srcset splits on commas: ${url}`);
  assert.ok(readme.includes(waka), "WakaTime block must survive regeneration");
  assert.ok(readme.includes("h-waka"), "WakaTime header shows once the block has content");
  assert.ok(!render(stats, profile, "<!--START_SECTION:waka-->\n<!--END_SECTION:waka-->").readme.includes("h-waka"));
});
