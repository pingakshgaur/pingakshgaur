#!/usr/bin/env node
/**
 * Minimalist Swiss / Pulsar Signal GitHub Profile Generator
 * Generates paired Dark (Matte Obsidian) and Light (Archival Warm Paper) SVGs:
 *   1. pulsar-{dark,light}.svg — Animated 12-month topographic waveform driven by live GitHub commits
 *   2. tiles-{dark,light}.svg  — Concise quick-info tiles + live language mix & activity stats
 */

import fs from "node:fs";
import path from "node:path";
import { execSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const ASSETS_DIR = path.join(ROOT, "assets");
const FONTS_DIR = path.join(__dirname, "fonts");

const USERNAME = process.env.GITHUB_USERNAME || "pingakshgaur";

// ---------------------------------------------------------------------------
// 1. Embedded Subsetted Fonts (Syne ExtraBold, DM Sans Bold, IBM Plex Mono)
// ---------------------------------------------------------------------------
function loadFontBase64(filename) {
  const fullPath = path.join(FONTS_DIR, filename);
  if (!fs.existsSync(fullPath)) return null;
  return fs.readFileSync(fullPath).toString("base64");
}

const FONTS = {
  syne: loadFontBase64("Syne-ExtraBold.ttf"),
  dmSans: loadFontBase64("DMSans-Bold.ttf"),
  mono: loadFontBase64("IBMPlexMono-SemiBold.ttf"),
};

const FONT_CSS = [
  FONTS.syne &&
    `@font-face { font-family: 'Syne'; font-weight: 800; src: url(data:font/ttf;base64,${FONTS.syne}) format('truetype'); }`,
  FONTS.dmSans &&
    `@font-face { font-family: 'DM Sans'; font-weight: 700; src: url(data:font/ttf;base64,${FONTS.dmSans}) format('truetype'); }`,
  FONTS.mono &&
    `@font-face { font-family: 'IBM Plex Mono'; font-weight: 600; src: url(data:font/ttf;base64,${FONTS.mono}) format('truetype'); }`,
]
  .filter(Boolean)
  .join("\n    ");

const DISPLAY_FONT = "'Syne', 'Segoe UI', system-ui, sans-serif";
const SANS_FONT = "'DM Sans', 'Segoe UI', system-ui, sans-serif";
const MONO_FONT = "'IBM Plex Mono', 'SFMono-Regular', Consolas, monospace";

// ---------------------------------------------------------------------------
// 2. Minimalist Swiss Editorial / Signal Theme Tokens (Zero Glassmorphism)
// ---------------------------------------------------------------------------
const THEMES = {
  dark: {
    id: "dark",
    bg: "#09090b",
    tileBg: "#111114",
    border: "#232329",
    gridLine: "#18181d",
    fgPrimary: "#fafafa",
    fgSecondary: "#a1a1aa",
    fgMuted: "#71717a",
    accent: "#22d3ee",
    accentSoft: "rgba(34,211,238,0.14)",
    accentDim: "#164e63",
    ridgeQuiet: "#2e2e36",
    ridgeMid: "#0891b2",
    ridgeHot: "#22d3ee",
    ridgePeak: "#cffafe",
    barTrack: "#1c1c22",
    scanColor: "#22d3ee",
  },
  light: {
    id: "light",
    bg: "#fafaf8",
    tileBg: "#ffffff",
    border: "#e4e4e7",
    gridLine: "#f0f0ed",
    fgPrimary: "#111113",
    fgSecondary: "#52525b",
    fgMuted: "#71717a",
    accent: "#0284c7",
    accentSoft: "rgba(2,132,199,0.10)",
    accentDim: "#bae6fd",
    ridgeQuiet: "#d4d4d8",
    ridgeMid: "#38bdf8",
    ridgeHot: "#0284c7",
    ridgePeak: "#0c4a6e",
    barTrack: "#e4e4e7",
    scanColor: "#0284c7",
  },
};

// ---------------------------------------------------------------------------
// 3. Live GitHub GraphQL Fetch
// ---------------------------------------------------------------------------
function resolveToken() {
  if (process.env.GITHUB_TOKEN) return process.env.GITHUB_TOKEN.trim();
  if (process.env.GH_TOKEN) return process.env.GH_TOKEN.trim();
  try {
    return execSync("gh auth token", { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).trim();
  } catch {
    return "";
  }
}

const GRAPHQL_QUERY = `
query($login: String!) {
  user(login: $login) {
    login
    repositories(first: 100, ownerAffiliations: OWNER, isFork: false, privacy: PUBLIC) {
      totalCount
      nodes {
        name
        stargazerCount
        languages(first: 10, orderBy: {field: SIZE, direction: DESC}) {
          edges {
            size
            node { name color }
          }
        }
      }
    }
    contributionsCollection {
      contributionCalendar {
        totalContributions
        weeks {
          contributionDays {
            date
            contributionCount
          }
        }
      }
    }
  }
}`;

const MONTHS = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];

function formatShortDate(isoDate) {
  if (!isoDate) return "—";
  const d = new Date(`${isoDate}T00:00:00Z`);
  return `${MONTHS[d.getUTCMonth()]} ${String(d.getUTCDate()).padStart(2, "0")}`;
}

function computeStats(user) {
  const calendar = user.contributionsCollection.contributionCalendar;
  const allDays = (calendar.weeks || []).flatMap((w) => w.contributionDays || []);

  let activeDays = 0;
  let bestDay = { date: "", contributionCount: 0 };
  for (const day of allDays) {
    if (day.contributionCount > 0) activeDays++;
    if (day.contributionCount >= bestDay.contributionCount) bestDay = day;
  }

  // Group into 12 chronological buckets (~30 days each) for 12 Pulsar topographic ridges
  const totalDays = allDays.length;
  const ridgeCount = 12;
  const ridges = [];
  for (let r = 0; r < ridgeCount; r++) {
    const start = Math.floor((r / ridgeCount) * totalDays);
    const end = Math.floor(((r + 1) / ridgeCount) * totalDays);
    const slice = allDays.slice(start, end);
    const midDate = slice[Math.floor(slice.length / 2)]?.date;
    const monthLabel = midDate ? MONTHS[new Date(`${midDate}T00:00:00Z`).getUTCMonth()] : MONTHS[r % 12];
    const sum = slice.reduce((s, d) => s + (d.contributionCount || 0), 0);
    ridges.push({
      label: monthLabel,
      sum,
      days: slice.map((d) => d.contributionCount || 0),
    });
  }

  // Language mix across public non-fork repos
  const langBytes = new Map();
  const langColors = new Map();
  let totalStars = 0;
  for (const repo of user.repositories?.nodes || []) {
    totalStars += repo.stargazerCount || 0;
    for (const edge of repo.languages?.edges || []) {
      const name = edge.node.name;
      langBytes.set(name, (langBytes.get(name) || 0) + edge.size);
      if (edge.node.color) langColors.set(name, edge.node.color);
    }
  }

  const totalBytes = [...langBytes.values()].reduce((a, b) => a + b, 0) || 1;
  const languages = [...langBytes.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 4)
    .map(([name, size]) => ({
      name,
      pct: Math.round((size / totalBytes) * 1000) / 10,
      color: langColors.get(name) || "#22d3ee",
    }));

  if (languages.length === 0) {
    languages.push(
      { name: "Python", pct: 40.0, color: "#3572A5" },
      { name: "JavaScript", pct: 29.0, color: "#f1e05a" },
      { name: "TypeScript", pct: 20.0, color: "#3178c6" },
      { name: "CSS", pct: 11.0, color: "#663399" }
    );
  }

  return {
    login: user.login || USERNAME,
    totalContributions: calendar.totalContributions || 0,
    activeDays,
    bestDayCount: bestDay.contributionCount || 0,
    bestDayLabel: formatShortDate(bestDay.date),
    publicRepos: user.repositories?.totalCount || 0,
    totalStars,
    ridges,
    languages,
    updatedDate: new Date().toISOString().slice(0, 10),
  };
}

async function fetchGitHubStats() {
  const token = resolveToken();
  if (!token) return getFallbackStats();
  const resp = await fetch("https://api.github.com/graphql", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
      "User-Agent": "pingakshgaur-profile-generator",
    },
    body: JSON.stringify({ query: GRAPHQL_QUERY, variables: { login: USERNAME } }),
  });
  if (!resp.ok) throw new Error(`GitHub GraphQL error ${resp.status}`);
  const payload = await resp.json();
  if (payload.errors) throw new Error(JSON.stringify(payload.errors));
  return computeStats(payload.data.user);
}

function getFallbackStats() {
  const ridges = MONTHS.map((label, idx) => ({
    label,
    sum: idx === 11 ? 42 : idx === 10 ? 18 : idx === 0 ? 4 : 0,
    days: Array.from({ length: 30 }, (_, d) => (idx === 11 && d % 6 === 0 ? 10 : idx === 10 && d % 9 === 0 ? 6 : 0)),
  }));
  return {
    login: USERNAME,
    totalContributions: 69,
    activeDays: 14,
    bestDayCount: 21,
    bestDayLabel: "DEC 06",
    publicRepos: 5,
    totalStars: 2,
    ridges,
    languages: [
      { name: "Python", pct: 38.8, color: "#3572A5" },
      { name: "JavaScript", pct: 29.6, color: "#f1e05a" },
      { name: "TypeScript", pct: 20.4, color: "#3178c6" },
      { name: "CSS", pct: 11.2, color: "#663399" },
    ],
    updatedDate: new Date().toISOString().slice(0, 10),
  };
}

function esc(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

// ---------------------------------------------------------------------------
// 4. SVG 1: PULSAR TOPOGRAPHIC SIGNAL HERO (900 x 386)
// ---------------------------------------------------------------------------
function buildRidgePaths(ridges, t) {
  const x0 = 64;
  const x1 = 836;
  const span = x1 - x0;
  const samples = 88;
  const maxDayVal = Math.max(1, ...ridges.flatMap((r) => r.days));

  const out = [];
  for (let m = 0; m < ridges.length; m++) {
    const ridge = ridges[m];
    const baseY = 176 + m * 14.2;
    const dayArr = ridge.days.length ? ridge.days : [0];

    const pts = [];
    for (let s = 0; s <= samples; s++) {
      const u = s / samples; // 0..1
      const x = x0 + u * span;

      // Central bell envelope (classic Pulsar aesthetic: flat calm edges, sculpted central signal field)
      const edgeFade = Math.pow(Math.sin(Math.PI * u), 1.65);

      // Subtle deterministic micro-contour so quiet months still look sculptural
      const micro =
        (Math.sin(u * 19 + m * 1.7) * 0.45 + Math.cos(u * 33 - m * 2.3) * 0.35 + 0.8) * 1.45 * edgeFade;

      // Real GitHub commit peaks mapped smoothly across the ridge via Gaussian kernels
      let commitLift = 0;
      for (let d = 0; d < dayArr.length; d++) {
        const count = dayArr[d];
        if (count <= 0) continue;
        // Map day index into [0.10 .. 0.90] so peaks stay framed inside the Pulsar field
        const center = 0.1 + (d / Math.max(1, dayArr.length - 1)) * 0.8;
        const dist = (u - center) / 0.024;
        const amp = Math.min(1, Math.pow(count / maxDayVal, 0.72));
        commitLift += Math.exp(-0.5 * dist * dist) * (12 + amp * 34);
      }

      const rawLift = micro + commitLift;
      const lift = 56 * Math.tanh(rawLift / 56);
      const y = baseY - lift;
      pts.push([x, y]);
    }

    // Smooth quadratic polyline path
    let lineD = `M ${pts[0][0].toFixed(1)},${pts[0][1].toFixed(1)}`;
    for (let i = 1; i < pts.length - 1; i++) {
      const mx = ((pts[i][0] + pts[i + 1][0]) / 2).toFixed(1);
      const my = ((pts[i][1] + pts[i + 1][1]) / 2).toFixed(1);
      lineD += ` Q ${pts[i][0].toFixed(1)},${pts[i][1].toFixed(1)} ${mx},${my}`;
    }
    const last = pts[pts.length - 1];
    lineD += ` L ${last[0].toFixed(1)},${last[1].toFixed(1)}`;

    const areaD = `${lineD} L ${x1},${(baseY + 26).toFixed(1)} L ${x0},${(baseY + 26).toFixed(1)} Z`;

    const isHot = ridge.sum > 0;
    const isPeakMonth = ridge.sum >= Math.max(1, ...ridges.map((r) => r.sum)) * 0.7;
    const stroke = isPeakMonth ? t.ridgeHot : isHot ? t.ridgeMid : t.ridgeQuiet;
    const strokeW = isPeakMonth ? 1.85 : isHot ? 1.45 : 1.05;
    const animDelay = (m * 0.35).toFixed(2);

    out.push(`
    <g class="ridge ${isHot ? "ridge-hot" : ""}" style="animation-delay:${animDelay}s">
      <path d="${areaD}" fill="${t.bg}" />
      ${isPeakMonth ? `<path d="${lineD}" fill="none" stroke="${t.accent}" stroke-width="5" opacity="0.16" stroke-linecap="round" />` : ""}
      <path d="${lineD}" fill="none" stroke="${stroke}" stroke-width="${strokeW}" stroke-linecap="round" stroke-linejoin="round" />
      <text x="48" y="${(baseY + 3).toFixed(1)}" text-anchor="end" font-family="${MONO_FONT}" font-size="8" font-weight="600" letter-spacing="0.6" fill="${
        isHot ? t.accent : t.fgMuted
      }" opacity="${isHot ? "0.95" : "0.55"}">${ridge.label}</text>
      <text x="852" y="${(baseY + 3).toFixed(1)}" font-family="${MONO_FONT}" font-size="8" font-weight="600" fill="${
        isHot ? t.fgSecondary : t.fgMuted
      }" opacity="${isHot ? "0.85" : "0.4"}">${ridge.sum > 0 ? String(ridge.sum).padStart(2, "0") : "··"}</text>
    </g>`);
  }

  return out.join("");
}

function renderPulsarHero(stats, t) {
  const W = 900;
  const H = 386;
  const p = `pul-${t.id}`;

  // Subtle architectural vertical hairline grid behind the waveform
  const vGrid = [180, 315, 450, 585, 720]
    .map((gx) => `<line x1="${gx}" y1="126" x2="${gx}" y2="348" stroke="${t.gridLine}" stroke-width="1" />`)
    .join("\n    ");

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="Pingaksh Gaur — Live GitHub Pulsar Signal">
  <style>
    ${FONT_CSS}
    @keyframes ridgeFloat {
      0%, 100% { transform: translateY(0px); }
      50% { transform: translateY(-2.2px); }
    }
    @keyframes scanMove {
      0% { transform: translateX(0px); opacity: 0; }
      10% { opacity: 0.9; }
      90% { opacity: 0.9; }
      100% { transform: translateX(772px); opacity: 0; }
    }
    @keyframes pulseDot {
      0% { transform: scale(1); opacity: 0.85; }
      75%, 100% { transform: scale(2.6); opacity: 0; }
    }
    .ridge { animation: ridgeFloat 5.2s ease-in-out infinite; }
    .scan-line { animation: scanMove 6.4s ease-in-out infinite; }
    .dot-ping { animation: pulseDot 2.4s cubic-bezier(0, 0, 0.2, 1) infinite; transform-box: fill-box; transform-origin: center; }
  </style>

  <defs>
    <clipPath id="${p}-clip">
      <rect x="0.75" y="0.75" width="${W - 1.5}" height="${H - 1.5}" rx="16" />
    </clipPath>
    <linearGradient id="${p}-scan-grad" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="${t.scanColor}" stop-opacity="0" />
      <stop offset="85%" stop-color="${t.scanColor}" stop-opacity="0.16" />
      <stop offset="100%" stop-color="${t.scanColor}" stop-opacity="0.65" />
    </linearGradient>
    <radialGradient id="${p}-top-glow" cx="50%" cy="0%" r="58%">
      <stop offset="0%" stop-color="${t.accent}" stop-opacity="${t.id === "dark" ? "0.11" : "0.07"}" />
      <stop offset="100%" stop-color="${t.bg}" stop-opacity="0" />
    </radialGradient>
  </defs>

  <rect x="0.75" y="0.75" width="${W - 1.5}" height="${H - 1.5}" rx="16" fill="${t.bg}" stroke="${t.border}" stroke-width="1.2" />

  <g clip-path="url(#${p}-clip)">
    <rect width="${W}" height="180" fill="url(#${p}-top-glow)" />

    <!-- Top Swiss HUD Bar -->
    <text x="26" y="32" font-family="${MONO_FONT}" font-size="10" font-weight="600" letter-spacing="1.2" fill="${t.fgMuted}">@${esc(stats.login).toUpperCase()}</text>
    <text x="450" y="32" text-anchor="middle" font-family="${MONO_FONT}" font-size="10" font-weight="600" letter-spacing="1.4" fill="${t.fgMuted}">BENGALURU, IN</text>

    <circle class="dot-ping" cx="696" cy="28.5" r="3" fill="${t.accent}" />
    <circle cx="696" cy="28.5" r="3" fill="${t.accent}" />
    <text x="706" y="32" font-family="${MONO_FONT}" font-size="9.5" font-weight="600" letter-spacing="1" fill="${t.fgSecondary}">CAFFEINE · CURIOSITY · CODE</text>

    <line x1="26" y1="46" x2="874" y2="46" stroke="${t.border}" stroke-width="1" />

    <!-- Centered Minimal Identity -->
    <text x="450" y="92" text-anchor="middle" font-family="${DISPLAY_FONT}" font-size="35" font-weight="800" letter-spacing="1.2" fill="${t.fgPrimary}">PINGAKSH GAUR</text>
    <text x="450" y="116" text-anchor="middle" font-family="${SANS_FONT}" font-size="13.5" font-weight="700" letter-spacing="0.3" fill="${t.fgSecondary}">BCA Data Science '28  ·  AI Explorer &amp; Full-Stack Builder</text>

    <!-- Subtle Hairline Grid Behind Signal -->
    ${vGrid}

    <!-- 12-Month Live Pulsar Topographic Signal -->
    ${buildRidgePaths(stats.ridges, t)}

    <!-- Sweeping Telemetry Scanline -->
    <g class="scan-line">
      <rect x="20" y="138" width="44" height="206" fill="url(#${p}-scan-grad)" />
      <line x1="64" y1="138" x2="64" y2="344" stroke="${t.accent}" stroke-width="1" opacity="0.65" />
    </g>

    <!-- Clean Bottom Telemetry Rail -->
    <line x1="26" y1="352" x2="874" y2="352" stroke="${t.border}" stroke-width="1" />
    <text x="26" y="372" font-family="${MONO_FONT}" font-size="9.5" font-weight="600" letter-spacing="1" fill="${t.fgMuted}">SIGNAL // 12-MONTH COMMIT TOPOGRAPHY</text>
    <text x="874" y="372" text-anchor="end" font-family="${MONO_FONT}" font-size="9.5" font-weight="600" letter-spacing="0.9" fill="${t.accent}">${stats.totalContributions} COMMITS  ·  PEAK ${stats.bestDayCount} (${esc(stats.bestDayLabel)})  ·  SYNCED ${esc(stats.updatedDate)}</text>
  </g>
</svg>`;
}

// ---------------------------------------------------------------------------
// 5. SVG 2: QUICK INFO TILES + LIVE STATS (900 x 214)
// ---------------------------------------------------------------------------
function renderTilesSvg(stats, t) {
  const W = 900;
  const H = 214;
  const p = `tile-${t.id}`;

  const infoTiles = [
    { idx: "01 · ROLE", main: "Student Dev", sub: "BCA Data Science '28", accent: false },
    { idx: "02 · FOCUS", main: "AI & Full-Stack", sub: "Agents · LLMs · Web", accent: true },
    { idx: "03 · STACK", main: "Python & TS", sub: "React · FastAPI · SQL", accent: false },
    { idx: "04 · OFF-DUTY", main: "Games & Film", sub: "Music · Dogs · Coffee", accent: false },
  ];

  const tileW = 206;
  const tileGap = 14;
  const row1X = 17;

  const row1Svg = infoTiles
    .map((tile, i) => {
      const tx = row1X + i * (tileW + tileGap);
      return `
    <g transform="translate(${tx}, 16)">
      <rect width="${tileW}" height="86" rx="12" fill="${t.tileBg}" stroke="${tile.accent ? t.accent : t.border}" stroke-width="${
        tile.accent ? "1.2" : "1"
      }" />
      ${tile.accent ? `<rect width="${tileW}" height="86" rx="12" fill="${t.accentSoft}" opacity="0.45" />` : ""}
      <text x="16" y="25" font-family="${MONO_FONT}" font-size="9" font-weight="600" letter-spacing="1.1" fill="${
        tile.accent ? t.accent : t.fgMuted
      }">${esc(tile.idx)}</text>
      <text x="16" y="52" font-family="${SANS_FONT}" font-size="17" font-weight="700" fill="${t.fgPrimary}">${esc(tile.main)}</text>
      <text x="16" y="71" font-family="${MONO_FONT}" font-size="10" font-weight="600" fill="${t.fgSecondary}">${esc(tile.sub)}</text>
    </g>`;
    })
    .join("");

  // Bottom Row Left: Live Language Mix (x=17, w=498, h=84)
  const langs = stats.languages.slice(0, 4);
  const barX = 35;
  const barY = 152;
  const barW = 462;
  const totalPct = langs.reduce((s, l) => s + l.pct, 0) || 100;
  let segX = barX;
  const langBars = langs
    .map((l, idx) => {
      const w = idx === langs.length - 1 ? Math.max(8, barX + barW - segX) : Math.max(8, Math.round((l.pct / totalPct) * barW));
      const rect = `<rect x="${segX}" y="${barY}" width="${w}" height="7" fill="${l.color}" />`;
      segX += w;
      return rect;
    })
    .join("");

  const shortNames = { JavaScript: "JS", TypeScript: "TS" };
  const langLegend = langs
    .map((l, idx) => {
      const lx = 35 + idx * 118;
      const label = shortNames[l.name] || l.name;
      return `
      <circle cx="${lx + 4}" cy="179.5" r="3.4" fill="${l.color}" />
      <text x="${lx + 13}" y="183" font-family="${MONO_FONT}" font-size="10" font-weight="600" fill="${t.fgPrimary}">${esc(label)} <tspan fill="${t.fgMuted}">${l.pct.toFixed(1)}%</tspan></text>`;
    })
    .join("");

  // Bottom Row Right: 3 Crisp Counters (x=529, w=354, h=84)
  const kpis = [
    { label: "COMMITS · 1Y", val: String(stats.totalContributions), sub: "LAST 365D", accent: false },
    { label: "PEAK DAY", val: String(stats.bestDayCount), sub: stats.bestDayLabel, accent: true },
    { label: "ACTIVE DAYS", val: String(stats.activeDays), sub: `${stats.publicRepos} REPOS`, accent: false },
  ];

  const kpiSvg = kpis
    .map((k, idx) => {
      const kx = 529 + idx * 118;
      return `
      ${idx > 0 ? `<line x1="${kx}" y1="130" x2="${kx}" y2="186" stroke="${t.border}" stroke-width="1" />` : ""}
      <text x="${kx + 16}" y="138" font-family="${MONO_FONT}" font-size="8.5" font-weight="600" letter-spacing="0.9" fill="${t.fgMuted}">${esc(k.label)}</text>
      <text x="${kx + 16}" y="167" font-family="${DISPLAY_FONT}" font-size="22" font-weight="800" fill="${k.accent ? t.accent : t.fgPrimary}">${esc(k.val)}</text>
      <text x="${kx + 16}" y="184" font-family="${MONO_FONT}" font-size="8.5" font-weight="600" fill="${t.fgSecondary}">${esc(k.sub)}</text>`;
    })
    .join("");

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="Quick Info Tiles and Live GitHub Stats">
  <style>
    ${FONT_CSS}
  </style>

  <defs>
    <clipPath id="${p}-bar-clip">
      <rect x="${barX}" y="${barY}" width="${barW}" height="7" rx="3.5" />
    </clipPath>
  </defs>

  <rect x="0.75" y="0.75" width="${W - 1.5}" height="${H - 1.5}" rx="16" fill="${t.bg}" stroke="${t.border}" stroke-width="1.2" />

  <!-- Row 1: 4 Quick Info Tiles -->
  ${row1Svg}

  <!-- Row 2 Left: Live Language Breakdown -->
  <rect x="17" y="116" width="498" height="82" rx="12" fill="${t.tileBg}" stroke="${t.border}" stroke-width="1" />
  <text x="35" y="138" font-family="${MONO_FONT}" font-size="9" font-weight="600" letter-spacing="1.1" fill="${t.fgMuted}">LANGUAGES · PUBLIC REPOS</text>
  <text x="497" y="138" text-anchor="end" font-family="${MONO_FONT}" font-size="9" font-weight="600" fill="${t.accent}">${stats.publicRepos} REPOS · ${stats.totalStars}★</text>
  <rect x="${barX}" y="${barY}" width="${barW}" height="7" rx="3.5" fill="${t.barTrack}" />
  <g clip-path="url(#${p}-bar-clip)">
    ${langBars}
  </g>
  ${langLegend}

  <!-- Row 2 Right: 3 Live Activity Stats -->
  <rect x="529" y="116" width="354" height="82" rx="12" fill="${t.tileBg}" stroke="${t.border}" stroke-width="1" />
  ${kpiSvg}
</svg>`;
}

// ---------------------------------------------------------------------------
// 6. Main Execution
// ---------------------------------------------------------------------------
async function main() {
  fs.mkdirSync(ASSETS_DIR, { recursive: true });
  const stats = await fetchGitHubStats();
  console.log(
    `Fetched @${stats.login}: ${stats.totalContributions} commits (1Y), ${stats.activeDays} active days, peak ${stats.bestDayCount} (${stats.bestDayLabel}), ${stats.publicRepos} public repos.`
  );

  for (const mode of ["dark", "light"]) {
    const theme = THEMES[mode];
    fs.writeFileSync(path.join(ASSETS_DIR, `pulsar-${mode}.svg`), renderPulsarHero(stats, theme), "utf8");
    fs.writeFileSync(path.join(ASSETS_DIR, `tiles-${mode}.svg`), renderTilesSvg(stats, theme), "utf8");
  }

  console.log("Generated 4 Swiss / Pulsar SVGs in assets/.");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
