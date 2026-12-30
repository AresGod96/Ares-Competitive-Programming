// Palette and card style match the GitHub profile README.

const SANS = "-apple-system, BlinkMacSystemFont, 'Segoe UI', 'Noto Sans', Helvetica, Arial, sans-serif";
const MONO = "ui-monospace, SFMono-Regular, 'SF Mono', Menlo, Consolas, 'Liberation Mono', monospace";

export const THEMES = {
  dark: {
    bg: "#0b1220", edge: "#1e2a45", dot: "#1b2640", ink: "#e8eef9", soft: "#b5c1d8", mute: "#8b9bb8",
    line: "#2a3858", amber: "#f6b545", blue: "#56c7f5",
    tiers: { bronze: "#d07a2d", silver: "#7f9dbb", gold: "#f6b545", plat: "#27e2a4", dia: "#29bdfd", ruby: "#ff4d8d" },
  },
  light: {
    bg: "#f4f6fb", edge: "#d6deec", dot: "#d3dbe9", ink: "#0f1a30", soft: "#33415c", mute: "#55637d",
    line: "#c3cde0", amber: "#a85f00", blue: "#0a66c2",
    tiers: { bronze: "#ad5600", silver: "#435f7a", gold: "#c98300", plat: "#0b7f5f", dia: "#0086c4", ruby: "#d6004f" },
  },
};

export const esc = (s) =>
  String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

function svg(w, h, title, style, body) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img" aria-labelledby="t">
<title id="t">${esc(title)}</title>
<style>
${style}
</style>
${body}
</svg>
`;
}

const TREE_LEVELS = 4;
const TREE = { x: 560, y: 52, w: 280, rowH: 46 };
const TREE_PATH = new Set([1, 2, 5, 10]);

function treeNode(i) {
  const level = Math.floor(Math.log2(i));
  const slot = TREE.w / 2 ** level;
  return { level, x: TREE.x + slot * (i - 2 ** level + 0.5), y: TREE.y + level * TREE.rowH };
}

function renderTree(t) {
  const edges = [];
  const nodes = [];
  for (let i = 1; i < 2 ** TREE_LEVELS; i++) {
    const n = treeNode(i);
    const on = TREE_PATH.has(i);
    const delay = `style="animation-delay:${(0.4 + n.level * 0.45).toFixed(2)}s"`;
    if (i > 1) {
      const p = treeNode(i >> 1);
      const d = `M${p.x} ${p.y}L${n.x} ${n.y}`;
      edges.push(`<path d="${d}" stroke="${t.line}" stroke-width="1.5"/>`);
      if (on) edges.push(`<path class="hit" ${delay} d="${d}" stroke="${t.amber}" stroke-width="2.5"/>`);
    }
    nodes.push(`<circle cx="${n.x}" cy="${n.y}" r="8" fill="${t.bg}" stroke="${t.line}" stroke-width="1.5"/>`);
    if (on) nodes.push(`<circle class="hit" ${delay} cx="${n.x}" cy="${n.y}" r="8" fill="${t.amber}"/>`);
  }
  return edges.join("\n") + "\n" + nodes.join("\n");
}

export function renderBanner(t, stats) {
  const W = 880, H = 240, pad = 40, col = 120;
  const figures = stats
    .map(({ value, label }, i) => {
      const x = pad + i * col;
      return `<text x="${x}" y="186" font-family="${SANS}" font-size="30" font-weight="800" fill="${t.ink}">${value}</text>
<text x="${x}" y="206" font-family="${MONO}" font-size="12" fill="${t.mute}">${esc(label)}</text>`;
    })
    .join("\n");
  const style = `.hit{animation:hit .4s ease-out backwards}
@keyframes hit{from{opacity:0}to{opacity:1}}
@media (prefers-reduced-motion:reduce){.hit{animation:none}}`;
  const body = `<defs>
<pattern id="dots" width="22" height="22" patternUnits="userSpaceOnUse"><circle cx="11" cy="11" r="1" fill="${t.dot}"/></pattern>
</defs>
<rect width="${W}" height="${H}" rx="14" fill="${t.bg}"/>
<rect width="${W}" height="${H}" rx="14" fill="url(#dots)"/>
<rect x=".5" y=".5" width="${W - 1}" height="${H - 1}" rx="14" fill="none" stroke="${t.edge}"/>
<text x="${pad}" y="76" font-family="${SANS}" font-size="36" font-weight="800" fill="${t.ink}">Competitive Programming</text>
<text x="${pad}" y="108" font-family="${SANS}" font-size="17" fill="${t.soft}">C++ solutions, editorials and reusable algorithms</text>
<path d="M${pad} 136H${pad + 4 * col - 20}" stroke="${t.line}"/>
${figures}
${renderTree(t)}`;
  return svg(W, H, `Competitive Programming: ${stats.map((s) => `${s.value} ${s.label}`).join(", ")}`, style, body);
}

const CARD = { w: 432, h: 296, pad: 24, top: 52, bottom: 16, labelW: 98, valueW: 34 };

export function renderBars(t, { heading, note, rows }) {
  const { w, h, pad, top, bottom, labelW, valueW } = CARD;
  const rowH = (h - top - bottom) / rows.length;
  const x = pad + labelW;
  const track = w - pad - valueW - x;
  const max = Math.max(...rows.map((r) => r.value), 1);
  const bars = rows
    .map((r, i) => {
      const y = top + rowH * (i + 0.5);
      const len = r.value ? Math.max(4, (r.value / max) * track) : 0;
      const bar = len
        ? `\n<rect class="fill" x="${x}" y="${(y - 4).toFixed(1)}" width="${len.toFixed(1)}" height="8" rx="4" fill="${r.color}"/>`
        : "";
      return `<text x="${pad}" y="${(y + 4.5).toFixed(1)}" font-family="${SANS}" font-size="13" fill="${t.soft}">${esc(r.label)}</text>
<rect x="${x}" y="${(y - 4).toFixed(1)}" width="${track}" height="8" rx="4" fill="${t.line}" fill-opacity=".5"/>${bar}
<text x="${w - pad}" y="${(y + 4.5).toFixed(1)}" text-anchor="end" font-family="${MONO}" font-size="13" font-weight="700" fill="${t.ink}">${r.value}</text>`;
    })
    .join("\n");
  const style = `.fill{transform-origin:${x}px 0;animation:grow 1.1s cubic-bezier(.2,.7,.2,1) .2s backwards}
@keyframes grow{from{transform:scaleX(0)}to{transform:none}}
@media (prefers-reduced-motion:reduce){.fill{animation:none}}`;
  const body = `<rect x=".5" y=".5" width="${w - 1}" height="${h - 1}" rx="12" fill="${t.bg}" stroke="${t.edge}"/>
<text x="${pad}" y="33" font-family="${MONO}" font-size="11" font-weight="700" letter-spacing="1.2" fill="${t.mute}">${esc(heading)}</text>
<text x="${w - pad}" y="33" text-anchor="end" font-family="${MONO}" font-size="11" fill="${t.mute}">${esc(note)}</text>
${bars}`;
  return svg(w, h, `${heading}: ${rows.map((r) => `${r.label} ${r.value}`).join(", ")}`, style, body);
}

export function picture(name, alt, width) {
  return `<picture><source media="(prefers-color-scheme: dark)" srcset="./assets/${name}-dark.svg"><img src="./assets/${name}-light.svg" width="${width}" alt="${esc(alt)}"></picture>`;
}
