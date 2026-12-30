#!/usr/bin/env node
// Regenerates the README cards, stats and latest problems: node scripts/gen-stats.mjs
// Solutions count toward the judge that hosts them, so gym/ contests are routed by link.

import { readFileSync, writeFileSync, readdirSync, statSync, mkdirSync, existsSync } from "node:fs";
import { join, dirname, basename } from "node:path";
import { fileURLToPath } from "node:url";
import { execSync } from "node:child_process";
import { THEMES, esc, picture, renderBanner, renderBars } from "./readme-cards.mjs";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const ASSETS = join(ROOT, "assets");

const SOURCES = ["Codeforces", "BOJ", "Olympiads", "VNOJ", "SPOJ", "ICPC", "GCJ", "Kattis", "Free Contest", "CSES"];

// Folders that map 1:1 to a source.
const FOLDER_SOURCE = {
  codeforces: "Codeforces",
  boj: "BOJ",
  olympiads: "Olympiads",
  vnoj: "VNOJ",
  spoj: "SPOJ",
  icpc: "ICPC",
  gcj: "GCJ",
  "free-contest": "Free Contest",
  cses: "CSES",
};

// "Mixed" folders hold contests from several judges (e.g. Codeforces Gym, VNOJ,
// Kattis all live under gym/). Each contest is attributed by the first link
// matched in its files; contests with no recognised link use the fallback.
const MIXED_FOLDERS = ["gym"];
const LINK_SOURCE = [
  [/codeforces\.com/i, "Codeforces"],
  [/oj\.vnoi\.info/i, "VNOJ"],
  [/open\.kattis\.com/i, "Kattis"],
];
const MIXED_FALLBACK = "Codeforces"; // gym/ defaults to Codeforces Gym

const TIERS = [
  ["bronze", "Bronze"],
  ["silver", "Silver"],
  ["gold", "Gold"],
  ["plat", "Platinum"],
  ["dia", "Diamond"],
  ["ruby", "Ruby"],
];

const SKIP_DIRS = new Set([".git", ".gitnexus", ".serena", ".vscode", "node_modules", "boj-icon", "assets"]);

// --- Scanning ----------------------------------------------------------------
function walk(dir, onFile) {
  let entries;
  try {
    entries = readdirSync(dir);
  } catch {
    return;
  }
  for (const name of entries) {
    if (SKIP_DIRS.has(name)) continue;
    const full = join(dir, name);
    let st;
    try {
      st = statSync(full);
    } catch {
      continue;
    }
    if (st.isDirectory()) walk(full, onFile);
    else onFile(full);
  }
}

function countCpp(absDir) {
  let n = 0;
  walk(absDir, (f) => {
    if (f.endsWith(".cpp")) n += 1;
  });
  return n;
}

// Returns the source label for a contest folder by matching the first known
// problem link in its .md / .cpp files, or null if none is found.
function detectSourceByLink(absDir) {
  let found = null;
  walk(absDir, (f) => {
    if (found || !/\.(md|cpp)$/i.test(f)) return;
    const text = readFileSync(f, "utf8");
    for (const [re, label] of LINK_SOURCE) {
      if (re.test(text)) {
        found = label;
        return;
      }
    }
  });
  return found;
}

function tallyTiers() {
  const counts = Object.fromEntries(TIERS.map(([key]) => [key, 0]));
  walk(ROOT, (f) => {
    // The root README only mentions tiers; it does not rate a problem.
    if (!/README\.md$/i.test(f) || f === join(ROOT, "README.md")) return;
    const text = readFileSync(f, "utf8");
    for (const line of text.split("\n")) {
      if (!line.includes("Difficulty")) continue;
      const m = line.match(/boj-icon\/([a-z]+)\d*\.svg/i);
      if (!m) continue;
      const token = m[1].toLowerCase();
      const group = TIERS.find(([key]) => token.startsWith(key));
      if (group) counts[group[0]] += 1;
    }
  });
  return counts;
}

// --- Latest problems ---------------------------------------------------------
const LATEST_N = 5;

// Set of "problem directories" = every directory that holds at least one .cpp,
// excluding the library / infra folders.
function problemDirs() {
  const dirs = new Set();
  let files;
  try {
    files = execSync("git ls-files -z -- '*.cpp'", { cwd: ROOT, encoding: "utf8", maxBuffer: 64 << 20 });
  } catch {
    return dirs;
  }
  for (const f of files.split("\0")) {
    if (!f) continue;
    const dir = dirname(f);
    const top = dir.split("/")[0];
    if (dir === "." || SKIP_DIRS.has(top) || top === "library" || top === "scripts") continue;
    dirs.add(dir);
  }
  return dirs;
}

// The N most recently *touched* problems (last commit affecting any file in the
// problem dir — so adding or revising an editorial counts as activity), newest
// first. Returns [{ dir, date }].
function latestProblems(n) {
  const dirs = problemDirs();
  if (!dirs.size) return [];
  let log;
  try {
    log = execSync("git log --name-only --no-renames --pretty=format:@%cI", {
      cwd: ROOT,
      encoding: "utf8",
      maxBuffer: 256 << 20,
    });
  } catch {
    return [];
  }
  const seen = new Map(); // dir -> newest ISO date (git log is newest-first)
  let cur = null;
  for (const line of log.split("\n")) {
    if (line[0] === "@") {
      cur = line.slice(1);
      continue;
    }
    if (!line) continue;
    const dir = dirname(line);
    if (dirs.has(dir) && !seen.has(dir)) seen.set(dir, cur);
  }
  return [...seen.entries()]
    .map(([dir, date]) => ({ dir, date }))
    .sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0))
    .slice(0, n);
}

// Pull title / difficulty badge / editorial links from a problem dir's README.
function problemMeta(dir) {
  const abs = join(ROOT, dir);
  const readme = join(abs, "README.md");
  const name = basename(dir);
  let title = name.length <= 2 ? `${basename(dirname(dir))} ${name}` : name;
  let badgeFile = "0";
  let badgeAlt = "Unrated";
  let hasEn = false;
  let hasVi = existsSync(join(abs, "README-vi.md"));
  if (existsSync(readme)) {
    hasEn = true;
    const text = readFileSync(readme, "utf8");
    const titleLine = text.split("\n").find((l) => /^##\s+Problem\b/.test(l)) || "";
    const t = titleLine.replace(/^##\s+Problem\s+/, "").replace(/\s*<img[\s\S]*$/i, "").trim();
    if (t) title = t;
    const badge = titleLine.match(/boj-icon\/([a-z0-9]+)\.svg/i) || text.match(/Difficulty[^\n]*boj-icon\/([a-z0-9]+)\.svg/i);
    if (badge) {
      badgeFile = badge[1];
      const alt = titleLine.match(/alt="([^"]+)"/) || text.match(/Difficulty[^\n]*alt="([^"]+)"/);
      if (alt) badgeAlt = alt[1];
    }
  }
  return { title, badgeFile, badgeAlt, hasEn, hasVi };
}

function renderLatest(items) {
  const lines = [
    "| Problem | Difficulty | Editorial | Updated |",
    "|---|---|---|---|",
  ];
  for (const { dir, date } of items) {
    const m = problemMeta(dir);
    const day = (date || "").slice(0, 10);
    const badge = `<img src="./boj-icon/${m.badgeFile}.svg" alt="${esc(m.badgeAlt)}" width="16" height="16"> ${esc(m.badgeAlt)}`;
    const enc = encodeURI(dir);
    const name = `[${esc(m.title)}](./${enc})`;
    const links = [];
    if (m.hasEn) links.push(`[EN](./${enc}/README.md)`);
    if (m.hasVi) links.push(`[VI](./${enc}/README-vi.md)`);
    const editorial = links.length ? links.join(" · ") : "—";
    lines.push(`| ${name} | ${badge} | ${editorial} | ${day} |`);
  }
  return lines.join("\n");
}

// --- Main --------------------------------------------------------------------
const counts = new Map(SOURCES.map((label) => [label, 0]));
const add = (label, n) => counts.set(label, (counts.get(label) || 0) + n);

// Folders that map 1:1 to a source.
for (const [dir, label] of Object.entries(FOLDER_SOURCE)) {
  add(label, countCpp(join(ROOT, dir)));
}

// Mixed folders: route each contest to its hosting judge by link.
for (const folder of MIXED_FOLDERS) {
  const base = join(ROOT, folder);
  let entries;
  try {
    entries = readdirSync(base);
  } catch {
    continue;
  }
  for (const name of entries) {
    if (SKIP_DIRS.has(name)) continue;
    const contestDir = join(base, name);
    let st;
    try {
      st = statSync(contestDir);
    } catch {
      continue;
    }
    if (!st.isDirectory()) continue;
    const label = detectSourceByLink(contestDir) || MIXED_FALLBACK;
    add(label, countCpp(contestDir));
  }
}

const sourceRows = SOURCES.map((label) => ({ label, value: counts.get(label) || 0 }))
  .filter((r) => r.value > 0)
  .sort((a, b) => b.value - a.value);
const tierCounts = tallyTiers();
const totalProblems = sourceRows.reduce((a, r) => a + r.value, 0);
const totalRated = TIERS.reduce((a, [k]) => a + tierCounts[k], 0);
const editorials = [...problemDirs()].filter((dir) => existsSync(join(ROOT, dir, "README.md"))).length;
const modules = readdirSync(join(ROOT, "library"), { withFileTypes: true }).filter((e) => e.isDirectory()).length;

const bannerStats = [
  { value: totalProblems, label: "solutions" },
  { value: sourceRows.length, label: "sources" },
  { value: editorials, label: "editorials" },
  { value: modules, label: "algorithms" },
];

mkdirSync(ASSETS, { recursive: true });
for (const [theme, t] of Object.entries(THEMES)) {
  const cards = {
    banner: renderBanner(t, bannerStats),
    "stats-sources": renderBars(t, {
      heading: "BY SOURCE",
      note: `${totalProblems} solutions`,
      rows: sourceRows.map((r) => ({ ...r, color: t.blue })),
    }),
    "stats-tiers": renderBars(t, {
      heading: "BY DIFFICULTY",
      note: `${totalRated} rated · solved.ac scale`,
      rows: TIERS.map(([key, label]) => ({ label, value: tierCounts[key], color: t.tiers[key] })),
    }),
  };
  for (const [name, content] of Object.entries(cards)) writeFileSync(join(ASSETS, `${name}-${theme}.svg`), content);
}

function fillBlock(text, name, content) {
  const block = new RegExp(`<!-- ${name}:start -->[\\s\\S]*?<!-- ${name}:end -->`);
  if (!block.test(text)) {
    console.warn(`README.md has no ${name} block; skipped`);
    return text;
  }
  return text.replace(block, () => `<!-- ${name}:start -->\n${content}\n<!-- ${name}:end -->`);
}

const listed = (rows) => rows.map((r) => `${r.label} ${r.value}`).join(", ");
const statsBlock = [
  "<p>",
  `  ${picture("stats-sources", `${totalProblems} solutions by source: ${listed(sourceRows)}`, "49%")}`,
  `  ${picture("stats-tiers", `${totalRated} rated problems by difficulty: ${listed(TIERS.map(([k, label]) => ({ label, value: tierCounts[k] })))}`, "49%")}`,
  "</p>",
].join("\n");

const readmePath = join(ROOT, "README.md");
if (existsSync(readmePath)) {
  const before = readFileSync(readmePath, "utf8");
  const latest = latestProblems(LATEST_N);
  const withStats = fillBlock(before, "stats", statsBlock);
  const after = latest.length ? fillBlock(withStats, "latest", renderLatest(latest)) : withStats;
  if (after !== before) {
    writeFileSync(readmePath, after);
    console.log("Updated README.md (stats + latest problems)");
  }
}

console.log(`Sources: ${listed(sourceRows)}`);
console.log(`Tiers:   ${TIERS.map(([k, l]) => `${l} ${tierCounts[k]}`).join(", ")}`);
console.log(`Totals:  ${totalProblems} solutions, ${totalRated} rated, ${editorials} editorials, ${modules} modules`);
