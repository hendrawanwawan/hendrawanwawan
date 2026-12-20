// Every tile + the README layout. A tile is { key, width, href?, alt, loud?, draw(theme) } or { raw } for inline HTML.
import { X0, THEMES, ACCENT, LOUD, esc, num, tw, delay, wrap, label, pill, pillWidth, svg } from "./svg.mjs";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];
const monthYear = (ym) => `${MONTHS[Number(ym.slice(5, 7)) - 1]} ${ym.slice(0, 4)}`;
const R = 900 - X0; // right edge of content on a full-width tile

function hero(p) {
  const L = LOUD;
  let x = 40;
  const chips = p.chips.map((c, i) => {
    const s = `<g class="fade" ${delay(0.45 + 0.08 * i)}>${pill(x, 238, c, { fill: "#ffffff14", color: L.soft, stroke: "#ffffff29" })}</g>`;
    x += pillWidth(c) + 10;
    return s;
  }).join("");
  const sw = pillWidth(p.status) + 14;
  const status = `<g class="fade" ${delay(0.65)}><rect x="${x}" y="238" width="${sw}" height="28.6" rx="14.3" fill="#7ce0c324" stroke="#7ce0c366"/>` +
    `<circle cx="${x + 15}" cy="252.3" r="4" fill="${L.mint}"/><circle cx="${x + 15}" cy="252.3" r="4" fill="${L.mint}" class="pulse"/>` +
    `<text x="${x + 27}" y="257" font-size="13" font-weight="600" fill="${L.mint}">${esc(p.status)}</text></g>`;
  const fan = [[-14, L.mint, 0.28], [-4, "#2b2d72", 1], [8, "none", 1]].map(([deg, fill, op], i) =>
    `<g transform="translate(780 150) rotate(${deg})"><rect x="-64" y="-84" width="128" height="168" rx="18" fill="${fill}" fill-opacity="${op}"` +
    `${fill === "none" ? ` stroke="${L.accent}" stroke-width="2"` : ""} class="up" ${delay(0.15 * i)}/></g>`).join("");
  const tag = wrap(p.tagline, 64, 2).map((l, i) => `<tspan x="40" dy="${i ? 22 : 0}">${esc(l)}</tspan>`).join("");
  return svg({ w: 900, h: 300, title: `${p.name}, ${p.role}`, bg: L.bg, body:
    fan + `<text x="780" y="168" text-anchor="middle" class="mono up" font-size="48" font-weight="700" fill="${L.ink}" ${delay(0.5)}>&lt;/&gt;</text>` +
    `<g class="fade">${label(40, 64, p.greeting, L.soft)}</g>` +
    `<text x="40" y="124" font-size="64" font-weight="800" letter-spacing="-1" fill="${L.ink}" class="up" ${delay(0.1)}>${esc(p.name)}<tspan fill="${L.accent}">.</tspan></text>` +
    `<text x="40" y="162" font-size="24" font-weight="600" fill="${L.accent}" class="up" ${delay(0.2)}>${esc(p.role)}</text>` +
    `<text y="194" font-size="15" fill="${L.soft}" class="up" ${delay(0.3)}>${tag}</text>` + chips + status });
}

const stats = (s) => (t) => {
  const a = ACCENT.stats[t.name];
  const years = s.perYear.slice(-5);
  const max = Math.max(...years.map((y) => y.total), 1);
  const bw = 18, gap = years.length > 1 ? (128 - years.length * bw) / (years.length - 1) : 0;
  const bars = years.map((y, i) => {
    const bh = Math.max(2, (80 * y.total) / max), x = 290 + i * (bw + gap);
    return `<rect x="${x.toFixed(1)}" y="${(150 - bh).toFixed(1)}" width="${bw}" height="${bh.toFixed(1)}" rx="4" fill="${a}" fill-opacity="${i === years.length - 1 ? 1 : 0.45}" class="grow-y" ${delay(0.2 + 0.08 * i)}/>` +
      `<text x="${(x + bw / 2).toFixed(1)}" y="168" text-anchor="middle" class="mono" font-size="10" fill="${t.muted}">'${String(y.year).slice(2)}</text>`;
  }).join("");
  const mini = [[s.repos, "repo publik"], [s.prs, "pull request"], [s.followers, "followers"]].map(([v, l], i) =>
    `<text x="${X0 + 130 * i}" y="208" font-size="20" font-weight="700" fill="${a}" class="up" ${delay(0.3 + 0.08 * i)}>${num(v)}</text>` +
    `<text x="${X0 + 130 * i}" y="225" font-size="12" fill="${t.muted}">${l}</text>`).join("");
  return svg({ w: 450, h: 244, title: `${num(s.total)} kontribusi GitHub sejak ${s.since}`, bg: t.tile, stroke: t.stroke, body:
    label(X0, 52, "Kontribusi GitHub", t.muted) +
    `<text x="${X0}" y="118" font-size="52" font-weight="800" letter-spacing="-1" fill="${t.text}" class="up">${num(s.total)}</text>` +
    `<text x="${X0}" y="144" font-size="14" fill="${t.muted}">kontribusi sejak ${s.since}</text>` + bars +
    `<line x1="${X0}" y1="180" x2="${450 - X0}" y2="180" stroke="${t.stroke}"/>` + mini });
};

const streak = (s) => (t) => {
  const a = ACCENT.stats[t.name];
  const pitch = (450 - 2 * X0) / s.last30.length, max = Math.max(...s.last30, 1);
  const bars = s.last30.map((c, i) => {
    const h = c ? Math.max(4, (44 * c) / max) : 3;
    return `<rect x="${(X0 + i * pitch).toFixed(1)}" y="${(212 - h).toFixed(1)}" width="${(pitch - 4).toFixed(1)}" height="${h.toFixed(1)}" rx="2" fill="${c ? a : t.empty}" class="grow-y" ${delay(0.2 + 0.02 * i)}/>`;
  }).join("");
  return svg({ w: 450, h: 244, title: `Streak terpanjang ${s.longest} hari`, bg: t.tile, stroke: t.stroke, body:
    label(X0, 52, "Streak terpanjang", t.muted) + label(450 - X0, 52, "30 hari terakhir", t.muted, 'text-anchor="end"') +
    `<text x="${X0}" y="118" font-size="52" font-weight="800" letter-spacing="-1" fill="${t.text}" class="up">${num(s.longest)}<tspan font-size="20" font-weight="600" fill="${t.muted}" dx="8">hari</tspan></text>` +
    `<text x="${X0}" y="144" font-size="14" fill="${t.muted}">Sekarang <tspan fill="${a}" font-weight="700">${num(s.current)} hari</tspan> · ${num(s.activeDays)} hari aktif</text>` + bars });
};

const langs = (s) => (t) => {
  let x = X0, lx = X0;
  const segs = s.languages.map((l, i) => {
    const w = l.pct * (R - X0), r = `<rect x="${x.toFixed(1)}" y="72" width="${w.toFixed(1)}" height="14" fill="${l.color}" class="grow-x" ${delay(0.1 * i)}/>`;
    x += w;
    return r;
  }).join("");
  const legend = s.languages.map((l, i) => {
    const pct = `${(l.pct * 100).toFixed(1)}%`;
    const g = `<g class="fade" ${delay(0.4 + 0.06 * i)}><circle cx="${lx + 5}" cy="114" r="5" fill="${l.color}"/>` +
      `<text x="${lx + 16}" y="118" font-size="13" font-weight="600" fill="${t.text}">${esc(l.name)}</text>` +
      `<text x="${(lx + 26 + tw(l.name, 13, 0.55)).toFixed(1)}" y="118" class="mono" font-size="12" fill="${t.muted}">${pct}</text></g>`;
    lx += 44 + tw(l.name, 13, 0.55) + tw(pct, 12, 0.62);
    return g;
  }).join("");
  return svg({ w: 900, h: 148, title: `Bahasa paling sering: ${s.languages[0]?.name ?? "-"}`, bg: t.tile, stroke: t.stroke, body:
    label(X0, 52, "Bahasa paling sering", t.muted) + label(R, 52, `dari ${s.repos} repo publik`, t.muted, 'text-anchor="end"') +
    `<clipPath id="bar"><rect x="${X0}" y="72" width="${R - X0}" height="14" rx="7"/></clipPath><g clip-path="url(#bar)">${segs}</g>` + legend });
};

const heatmap = (s) => (t) => {
  const a = ACCENT.stats[t.name], pitch = 15.6, y0 = 78;
  const max = Math.max(...s.lastYear.weeks.flat().map((d) => d.count), 1);
  const op = (c) => (c / max > 0.75 ? 1 : c / max > 0.5 ? 0.75 : c / max > 0.25 ? 0.5 : 0.3);
  const cell = (x, y, c, i) => `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="12" height="12" rx="3" fill="${c ? a : t.empty}"${c ? ` fill-opacity="${op(c)}"` : ""} class="fade" ${delay(0.008 * i)}/>`;
  let last = -9, prevMonth = "";
  const months = [], cells = [];
  s.lastYear.weeks.forEach((w, i) => {
    const m = w[0].date.slice(5, 7);
    if (m !== prevMonth && i - last >= 3 && i < s.lastYear.weeks.length - 2) {
      months.push(`<text x="${(X0 + i * pitch).toFixed(1)}" y="68" font-size="11" fill="${t.muted}">${MONTHS[Number(m) - 1]}</text>`);
      last = i;
    }
    prevMonth = m;
    for (const d of w) cells.push(cell(X0 + i * pitch, y0 + d.wd * pitch, d.count, i + d.wd));
  });
  const scale = [0, 0.3, 0.5, 0.75, 1].map((o, i) =>
    `<rect x="${R - 150 + 48 + i * 15}" y="200" width="11" height="11" rx="3" fill="${o ? a : t.empty}"${o ? ` fill-opacity="${o}"` : ""}/>`).join("");
  return svg({ w: 900, h: 232, title: `${num(s.lastYear.total)} kontribusi dalam setahun terakhir`, bg: t.tile, stroke: t.stroke, body:
    label(X0, 46, "Setahun terakhir", t.muted) + months.join("") + cells.join("") +
    `<text x="${X0}" y="210" font-size="13" fill="${t.muted}"><tspan font-weight="700" fill="${t.text}">${num(s.lastYear.total)}</tspan> kontribusi dalam setahun terakhir</text>` +
    `<text x="${R - 150 + 40}" y="210" text-anchor="end" font-size="11" fill="${t.muted}">Sedikit</text>${scale}` +
    `<text x="${R - 150 + 48 + 5 * 15 + 4}" y="210" font-size="11" fill="${t.muted}">Banyak</text>` });
};

const header = (no, title, note, group) => (t) => {
  const a = ACCENT[group][t.name], x1 = X0 + 34 + tw(title, 20, 0.6) + 16, x2 = R - tw(note, 13) - 16;
  return svg({ w: 900, h: 64, title, body:
    `<text x="${X0}" y="40" class="mono" font-size="13" font-weight="700" fill="${a}">${no}</text>` +
    `<text x="${X0 + 34}" y="41" font-size="20" font-weight="700" fill="${t.text}">${esc(title)}</text>` +
    `<line x1="${x1.toFixed(1)}" y1="35.5" x2="${x2.toFixed(1)}" y2="35.5" stroke="${t.stroke}" class="grow-x"/>` +
    `<text x="${R}" y="40" text-anchor="end" font-size="13" fill="${t.muted}">${esc(note)}</text>` });
};

const project = (p) => (t) => {
  const a = ACCENT.work[t.name], right = 300 - X0;
  const title = wrap(p.title, 22, 2), desc = wrap(p.desc, 34, title.length > 1 ? 2 : 3);
  const dy = 82 + title.length * 22 + 2;
  let cx = X0;
  const chips = [];
  for (const s of p.stack) {
    const w = pillWidth(s, 10, true);
    if (cx + w > right) break;
    chips.push(pill(cx, 178, s, { size: 10, mono: true, fill: "none", color: t.muted, stroke: t.stroke }));
    cx += w + 6;
  }
  const bw = p.real ? pillWidth("KLIEN", 10, true) : 16;
  const badge = p.real ? pill(right - bw, 37, "KLIEN", { size: 10, mono: true, weight: 700, fill: a, color: t.tile })
    : `<text x="${right}" y="52" text-anchor="end" font-size="16" fill="${t.muted}">↗</text>`;
  return svg({ w: 300, h: 224, title: `${p.title}: ${p.desc}`, bg: t.tile, stroke: t.stroke, body:
    label(X0, 50, wrap(p.type, Math.floor((right - X0 - bw - 8) / 8.9), 1)[0], a) + badge +
    `<text font-size="18" font-weight="700" fill="${t.text}" class="up">${title.map((l, i) => `<tspan x="${X0}" y="${82 + 22 * i}">${esc(l)}</tspan>`).join("")}</text>` +
    `<text font-size="13" fill="${t.muted}" class="fade" ${delay(0.2)}>${desc.map((l, i) => `<tspan x="${X0}" y="${dy + 19 * i}">${esc(l)}</tspan>`).join("")}</text>` + chips.join("") });
};

const repo = (r) => (t) => {
  const a = ACCENT.repo[t.name], right = 300 - X0;
  const desc = wrap(r.desc || "Belum ada deskripsi.", 34, 2);
  const lang = r.lang ? `<circle cx="${X0 + 5}" cy="134" r="5" fill="${r.lang.color ?? t.muted}"/><text x="${X0 + 16}" y="138" font-size="12" fill="${t.muted}">${esc(r.lang.name)}</text>` : "";
  const starX = X0 + (r.lang ? 26 + tw(r.lang.name, 12) : 0);
  return svg({ w: 300, h: 168, title: r.name, bg: t.tile, stroke: t.stroke, body:
    `<text x="${X0}" y="52" class="mono up" font-size="15" font-weight="700" fill="${a}">${esc(wrap(r.name, 24, 1)[0])}</text>` +
    `<text font-size="13" fill="${t.muted}"${r.desc ? "" : ' font-style="italic"'}>${desc.map((l, i) => `<tspan x="${X0}" y="${80 + 19 * i}">${esc(l)}</tspan>`).join("")}</text>` +
    lang + (r.stars ? `<text x="${starX.toFixed(1)}" y="138" font-size="12" fill="${t.muted}">★ ${num(r.stars)}</text>` : "") +
    `<text x="${right}" y="138" text-anchor="end" class="mono" font-size="11" fill="${t.muted}">${monthYear(r.pushed)}</text>` });
};

const social = (s, w) => (t) => {
  const a = ACCENT.connect[t.name];
  return svg({ w, h: 92, title: s.label, bg: t.tile, stroke: t.stroke, body:
    label(X0, 46, s.label, a) + `<text x="${w - X0}" y="62" text-anchor="end" font-size="18" fill="${a}">→</text>` +
    `<text x="${X0}" y="70" font-size="14" font-weight="700" fill="${t.text}">${esc(wrap(s.handle, Math.floor((w - 2 * X0 - 24) / 7.7), 1)[0])}</text>` });
};

function footer(c) {
  const L = LOUD, bw = pillWidth(c.button, 15) + 28;
  const dots = [];
  for (let i = 0; i < 8; i++) for (let j = 0; j < 6; j++)
    dots.push(`<circle cx="${740 + i * 16}" cy="${48 + j * 16}" r="2" fill="${(i + j) % 5 ? L.soft : L.accent}" fill-opacity="${(i + j) % 5 ? 0.25 : 1}" class="fade" ${delay(0.03 * (i + j))}/>`);
  return svg({ w: 900, h: 180, title: c.title, bg: L.bg, body: dots.join("") +
    `<text x="40" y="76" font-size="28" font-weight="800" letter-spacing="-.5" fill="${L.ink}" class="up">${esc(c.title)}</text>` +
    `<text x="40" y="106" font-size="16" fill="${L.soft}" class="up" ${delay(0.1)}>${esc(c.text)}</text>` +
    `<g class="up" ${delay(0.2)}><rect x="40" y="124" width="${bw.toFixed(1)}" height="36" rx="18" fill="${L.accent}"/>` +
    `<text x="${(40 + bw / 2).toFixed(1)}" y="147" text-anchor="middle" font-size="15" font-weight="700" fill="${L.bg}">${esc(c.button)}  →</text></g>` });
}

const skillicons = (ids) => {
  // %2C, not ",": srcset splits on commas, so a raw comma cuts the dark-mode URL after the first icon
  const u = (theme) => `https://skillicons.dev/icons?i=${ids.join("%2C")}&amp;theme=${theme}&amp;perline=8`;
  return `<picture><source media="(prefers-color-scheme: dark)" srcset="${u("dark")}"><img src="${u("light")}" alt="Tech stack: ${esc(ids.join(", "))}"></picture>`;
};

export function layout(s, p, waka) {
  const hasWaka = /START_SECTION:waka-->\s*\S/.test(waka) && !/START_SECTION:waka-->\s*<!--END/.test(waka);
  const n = p.socials.length;
  return [
    { key: "hero", width: "100%", href: p.website, alt: `${p.name}, ${p.role}`, loud: true, draw: () => hero(p) },
    { raw: `<br><a href="https://github.com/${s.login}"><img src="https://komarev.com/ghpvc/?username=${s.login}&amp;label=DILIHAT&amp;color=ffb547&amp;labelColor=1a1b4b&amp;style=flat-square" alt="Jumlah kunjungan profil"></a><br>` },
    { key: "stats", width: "50%", href: `https://github.com/${s.login}`, alt: `${num(s.total)} kontribusi GitHub sejak ${s.since}`, draw: stats(s) },
    { key: "streak", width: "50%", href: `https://github.com/${s.login}`, alt: `Streak terpanjang ${s.longest} hari, ${s.activeDays} hari aktif`, draw: streak(s) },
    { key: "languages", width: "100%", href: `https://github.com/${s.login}?tab=repositories`, alt: `Bahasa paling sering: ${s.languages[0]?.name ?? "-"}`, draw: langs(s) },
    { key: "heatmap", width: "100%", href: `https://github.com/${s.login}`, alt: `${num(s.lastYear.total)} kontribusi dalam setahun terakhir`, draw: heatmap(s) },
    { key: "h-projects", width: "100%", href: p.website, alt: "Proyek unggulan", draw: header("01", "Proyek unggulan", "dari portofolio", "work") },
    ...p.projects.map((pr, i) => ({ key: `project-${i + 1}`, width: "33.33%", href: pr.href, alt: `${pr.title}: ${pr.desc}`, draw: project(pr) })),
    ...(s.recent.length ? [{ key: "h-repos", width: "100%", href: `https://github.com/${s.login}?tab=repositories&sort=updated`, alt: "Baru diperbarui", draw: header("02", "Baru diperbarui", "otomatis dari GitHub", "repo") }] : []),
    ...s.recent.map((r, i) => ({ key: `repo-${i + 1}`, width: "33.33%", href: r.url, alt: r.name, draw: repo(r) })),
    { key: "h-stack", width: "100%", alt: "Tech stack", draw: header("03", "Tech stack", "yang saya pakai", "work") },
    { raw: skillicons(p.stack) },
    { key: "h-connect", width: "100%", href: p.website, alt: "Kontak", draw: header("04", "Kontak", "balas cepat via WhatsApp", "connect") },
    ...p.socials.map((so, i) => ({ key: `social-${i + 1}`, width: `${(100 / n).toFixed(2)}%`, href: so.href, alt: so.label, draw: social(so, Math.round(900 / n)) })),
    ...(hasWaka ? [{ key: "h-waka", width: "100%", alt: "Waktu coding minggu ini", draw: header("05", "Waktu coding minggu ini", "dari WakaTime", "stats") }] : []),
    { raw: `</div>\n\n${waka}\n\n<div align="center">` },
    { key: "footer", width: "100%", href: p.cta.href, alt: p.cta.title, loud: true, draw: () => footer(p.cta) },
  ];
}

// Returns { files: { "name.svg": svg }, readme }. Pure, so tests can call it.
export function render(s, p, waka) {
  const files = {};
  const parts = layout(s, p, waka).map((t) => {
    if (t.raw) return t.raw;
    let img;
    if (t.loud) {
      files[`${t.key}.svg`] = t.draw();
      img = `<img src="profile/dist/cards/${t.key}.svg" width="${t.width}" alt="${esc(t.alt)}">`;
    } else {
      for (const th of Object.values(THEMES)) files[`${t.key}-${th.name}.svg`] = t.draw(th);
      img = `<picture><source media="(prefers-color-scheme: dark)" srcset="profile/dist/cards/${t.key}-dark.svg">` +
        `<img src="profile/dist/cards/${t.key}-light.svg" width="${t.width}" alt="${esc(t.alt)}"></picture>`;
    }
    return t.href ? `<a href="${esc(t.href)}">${img}</a>` : img;
  });
  const readme = `<!-- GENERATED by profile/src/index.mjs. Edit profile/data/profile.json, not this file. -->\n\n` +
    `<div align="center">${parts.join("")}</div>\n`;
  return { files, readme };
}
