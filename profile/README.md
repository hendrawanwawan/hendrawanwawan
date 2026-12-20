# Profile README generator

Generates the root `README.md` and every SVG tile it embeds. No dependencies (Node 22+).
Runs daily via `.github/workflows/profile.yml`, or on demand from the Actions tab.

```sh
cd profile
GH_TOKEN=$(gh auth token) node src/index.mjs   # fetch live data, render tiles, write ../README.md
node src/index.mjs --offline                   # render from cached data/stats.json
npm test
```

- **Edit content:** `data/profile.json` (hero text, featured projects, stack icons, socials, CTA, `exclude` repos).
  Never edit the root `README.md`; it is overwritten on every run.
- **Layout / tiles:** `src/cards.mjs` (`layout()` is the README order). Tokens and colours: `src/svg.mjs`.
- **Live data:** `src/github.mjs` (GraphQL) -> `src/derive.mjs` -> cached in `data/stats.json`.
  If GitHub is unreachable the last snapshot is used.
- **WakaTime:** the `waka-readme` workflow fills `<!--START_SECTION:waka-->` in the README; this
  generator carries that block over and shows its header only once it has content.
- **Links:** links inside an SVG loaded via `<img>` do nothing, so every clickable tile is its own SVG
  wrapped in `<a href>`. Light/dark versions are switched with `<picture>`.
- **Private contributions:** add a classic PAT with `read:user` as the repo secret `PROFILE_TOKEN`.
