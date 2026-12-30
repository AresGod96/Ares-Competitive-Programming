// Palette and card style match the GitHub profile README.

const SANS = "-apple-system, BlinkMacSystemFont, 'Segoe UI', 'Noto Sans', Helvetica, Arial, sans-serif";
const MONO = "ui-monospace, SFMono-Regular, 'SF Mono', Menlo, Consolas, 'Liberation Mono', monospace";

export const THEMES = {
  dark: {
    bg: "#0b1220", edge: "#1e2a45", dot: "#1b2640", ink: "#e8eef9", soft: "#b5c1d8", mute: "#8b9bb8",
    line: "#2a3858", amber: "#f6b545",
  },
  light: {
    bg: "#f4f6fb", edge: "#d6deec", dot: "#d3dbe9", ink: "#0f1a30", soft: "#33415c", mute: "#55637d",
    line: "#c3cde0", amber: "#a85f00",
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
