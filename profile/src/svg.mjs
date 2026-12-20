// Design tokens + SVG helpers shared by every tile.
// README rows are 900 units wide; each SVG keeps PAD of transparent margin so neighbours meet with a 2*PAD gap.
export const PAD = 8;
export const X0 = PAD + 24; // left edge of content inside a tile

const SANS = "ui-sans-serif, -apple-system, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif";
const MONO = "ui-monospace, SFMono-Regular, 'Cascadia Mono', Consolas, 'Liberation Mono', monospace";

export const THEMES = {
  light: { name: "light", tile: "#f6f8fa", stroke: "#d0d7de", text: "#1f2328", muted: "#59636e", empty: "#ebedf0" },
  dark: { name: "dark", tile: "#161b22", stroke: "#30363d", text: "#e6edf3", muted: "#9198a1", empty: "#21262d" },
};
// One accent per group; the light value is darker so it keeps contrast on white.
export const ACCENT = {
  stats: { light: "#b45309", dark: "#ffb547" },
  work: { light: "#4f46e5", dark: "#a5a6ff" },
  repo: { light: "#0f766e", dark: "#5eead4" },
  connect: { light: "#be185d", dark: "#f9a8d4" },
};
// Loud tiles (hero, footer) look the same in both themes.
export const LOUD = { bg: "#1a1b4b", ink: "#ffffff", soft: "#c7c8ff", accent: "#ffb547", mint: "#7ce0c3" };

const CSS = `text{font-family:${SANS}}.mono{font-family:${MONO}}
.up{animation:up .7s cubic-bezier(.2,.8,.2,1) both}@keyframes up{from{opacity:0;transform:translateY(8px)}}
.fade{animation:fade .5s ease-out both}@keyframes fade{from{opacity:0}}
.grow-x,.grow-y{transform-box:fill-box;animation:gx .9s cubic-bezier(.2,.8,.2,1) both}.grow-x{transform-origin:left}
.grow-y{transform-origin:bottom;animation-name:gy}@keyframes gx{from{transform:scaleX(0)}}@keyframes gy{from{transform:scaleY(0)}}
.pulse{transform-box:fill-box;transform-origin:center;animation:pulse 2s ease-out infinite}@keyframes pulse{from{opacity:.6;transform:scale(1)}to{opacity:0;transform:scale(2.6)}}
@media (prefers-reduced-motion:reduce){*{animation:none!important}}`;

export const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
export const num = (n) => n.toLocaleString("id-ID");
// shortcut: width is estimated from character count (no font metrics); good enough for short labels, measure real glyphs if text starts clipping.
export const tw = (s, size, k = 0.56) => String(s).length * size * k;
export const delay = (s) => `style="animation-delay:${s.toFixed(2)}s"`;

// Greedy word wrap into at most maxLines lines; the last line gets an ellipsis when text is cut.
export function wrap(text, maxChars, maxLines) {
  const lines = [];
  let line = "";
  for (let word of String(text).split(/\s+/).filter(Boolean)) {
    while (word.length > maxChars) { if (line) { lines.push(line); line = ""; } lines.push(word.slice(0, maxChars)); word = word.slice(maxChars); }
    if (!line) line = word;
    else if ((line + " " + word).length <= maxChars) line += " " + word;
    else { lines.push(line); line = word; }
  }
  if (line) lines.push(line);
  if (lines.length <= maxLines) return lines;
  const out = lines.slice(0, maxLines);
  const lastLine = out[maxLines - 1];
  out[maxLines - 1] = (lastLine.length < maxChars ? lastLine : lastLine.slice(0, maxChars - 1).replace(/\s+\S*$/, "")) + "…";
  return out;
}

export const label = (x, y, text, fill, extra = "") =>
  `<text x="${x}" y="${y}" class="mono" font-size="12" letter-spacing="1.5" fill="${fill}" ${extra}>${esc(text.toUpperCase())}</text>`;

export const pill = (x, y, text, { size = 13, fill, color, stroke, mono = false, weight = 500 }) => {
  const w = tw(text, size, mono ? 0.62 : 0.56) + size * 1.8, h = size * 2.2;
  return `<rect x="${x}" y="${y}" width="${w.toFixed(1)}" height="${h}" rx="${h / 2}" fill="${fill}"${stroke ? ` stroke="${stroke}"` : ""}/>` +
    `<text x="${(x + w / 2).toFixed(1)}" y="${(y + h / 2 + size * 0.36).toFixed(1)}" text-anchor="middle" font-size="${size}" font-weight="${weight}" fill="${color}"${mono ? ' class="mono"' : ""}>${esc(text)}</text>`;
};
export const pillWidth = (text, size = 13, mono = false) => tw(text, size, mono ? 0.62 : 0.56) + size * 1.8;

// bg null = transparent tile (section headers).
export function svg({ w, h, title, bg, stroke, body }) {
  const frame = bg ? `<rect x="${PAD + 0.5}" y="${PAD + 0.5}" width="${w - 2 * PAD - 1}" height="${h - 2 * PAD - 1}" rx="16" fill="${bg}"${stroke ? ` stroke="${stroke}"` : ""}/>` : "";
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(title)}">` +
    `<title>${esc(title)}</title><style>${CSS}</style>${frame}${body}</svg>\n`;
}
