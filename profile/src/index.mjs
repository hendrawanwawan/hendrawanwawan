// node src/index.mjs [--offline]  ->  profile/dist/cards/*.svg + ../README.md
import { readFile, writeFile, mkdir, rm } from "node:fs/promises";
import { collect } from "./github.mjs";
import { derive } from "./derive.mjs";
import { render } from "./cards.mjs";

const at = (p) => new URL(`../${p}`, import.meta.url);
const README = new URL("../../README.md", import.meta.url);
const profile = JSON.parse(await readFile(at("data/profile.json"), "utf8"));

let stats;
try {
  if (process.argv.includes("--offline")) throw new Error("--offline");
  if (!process.env.GH_TOKEN) throw new Error("GH_TOKEN is not set");
  const today = new Date().toISOString().slice(0, 10);
  stats = derive(await collect(process.env.GH_TOKEN, profile.login), { today, exclude: profile.exclude });
  await writeFile(at("data/stats.json"), JSON.stringify(stats, null, 1) + "\n");
} catch (e) {
  console.warn(`Live fetch skipped (${e.message}); using cached data/stats.json`);
  stats = JSON.parse(await readFile(at("data/stats.json"), "utf8")); // no cache either -> crash, the workflow opens an issue
}

// waka-readme fills this block in README.md on its own schedule; carry it over untouched.
const old = await readFile(README, "utf8").catch(() => "");
const waka = old.match(/<!--START_SECTION:waka-->[\s\S]*?<!--END_SECTION:waka-->/)?.[0] ?? "<!--START_SECTION:waka-->\n<!--END_SECTION:waka-->";

const { files, readme } = render(stats, profile, waka);
await rm(at("dist/cards"), { recursive: true, force: true }); // drop stale tiles
await mkdir(at("dist/cards"), { recursive: true });
await Promise.all(Object.entries(files).map(([name, body]) => writeFile(at(`dist/cards/${name}`), body)));
await writeFile(README, readme);
console.log(`Wrote ${Object.keys(files).length} tiles and README.md`);
