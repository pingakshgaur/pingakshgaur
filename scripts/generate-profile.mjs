#!/usr/bin/env node
/**
 * Liquid Glass Developer Profile SVG Generator
 * Uses the visual DNA of https://pingakshgaur.vercel.app/ (Obsidian/Porcelain Liquid Glass,
 * drifting chrome orbs, torch-blue accents, Syne/DM Sans/IBM Plex Mono) in a distinct,
 * GitHub-native layout driven by live GitHub GraphQL contribution & language data.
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
// 1. Load subsetted Portfolio fonts (Syne ExtraBold, DM Sans Bold, IBM Plex Mono)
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

function buildFontCss() {
  const rules = [];
  if (FONTS.syne) {
    rules.push(`@font-face {
      font-family: 'Syne';
      font-style: normal;
      font-weight: 800;
      src: url(data:font/ttf;base64,${FONTS.syne}) format('truetype');
    }`);
  }
  if (FONTS.dmSans) {
    rules.push(`@font-face {
      font-family: 'DM Sans';
      font-style: normal;
      font-weight: 700;
      src: url(data:font/ttf;base64,${FONTS.dmSans}) format('truetype');
    }`);
  }
  if (FONTS.mono) {
    rules.push(`@font-face {
      font-family: 'IBM Plex Mono';
      font-style: normal;
      font-weight: 600;
      src: url(data:font/ttf;base64,${FONTS.mono}) format('truetype');
    }`);
  }
  return rules.join("\n    ");
}

const FONT_CSS = buildFontCss();
const DISPLAY_FONT = "'Syne', 'Segoe UI', system-ui, sans-serif";
const SANS_FONT = "'DM Sans', 'Segoe UI', system-ui, sans-serif";
const MONO_FONT = "'IBM Plex Mono', 'SFMono-Regular', Consolas, monospace";

// ---------------------------------------------------------------------------
// 2. Theme Tokens (Portfolio Liquid Glass Material System — Dark & Light)
// ---------------------------------------------------------------------------
const THEMES = {
  dark: {
    id: "dark",
    canvasBg: "#070708",
    canvasBorder: "rgba(255,255,255,0.12)",
    ambientBlue: "rgba(56,189,248,0.19)",
    ambientPlatinum: "rgba(148,163,184,0.14)",
    orb1: ["#f8fafc", "#94a3b8", "#334155", "#09090b"],
    orb2Stroke: "rgba(226,232,240,0.22)",
    orb2Inner: "rgba(255,255,255,0.38)",
    orb4: ["#ffffff", "#cbd5e1", "#475569", "#09090b"],
    orbOpacity: { a: "0.66", b: "0.62", c: "0.76" },
    glassStops: [
      { offset: "0%", color: "#ffffff", opacity: "0.13" },
      { offset: "42%", color: "#1c1e26", opacity: "0.78" },
      { offset: "100%", color: "#0b0c10", opacity: "0.92" },
    ],
    glassBorder: "rgba(255,255,255,0.20)",
    glassInnerTop: "rgba(255,255,255,0.34)",
    dotColor: "#ffffff",
    dotOpacity: "0.085",
    recessedFill: "rgba(7,8,12,0.78)",
    recessedBorder: "rgba(255,255,255,0.13)",
    tileFill: "#131318",
    tileBorder: "rgba(255,255,255,0.14)",
    pillFill: "rgba(255,255,255,0.06)",
    pillBorder: "rgba(255,255,255,0.16)",
    pillText: "#e4e4e7",
    divider: "rgba(255,255,255,0.12)",
    fgPrimary: "#fafafa",
    fgSecondary: "#d4d4d8",
    fgMuted: "#8a8a93",
    torch: "#38bdf8",
    torchFill: "rgba(56,189,248,0.13)",
    torchBorder: "rgba(56,189,248,0.42)",
    torchText: "#e0f2fe",
    pgBg: "rgba(9,11,16,0.92)",
    pgMain: "#ffffff",
    barEmpty: "rgba(255,255,255,0.09)",
    barLevels: ["#0c4a6e", "#0284c7", "#38bdf8", "#bae6fd"],
    sheen: "rgba(255,255,255,0.58)",
  },
  light: {
    id: "light",
    canvasBg: "#dce0e7",
    canvasBorder: "rgba(15,23,42,0.18)",
    ambientBlue: "rgba(2,132,199,0.13)",
    ambientPlatinum: "rgba(255,255,255,0.72)",
    orb1: ["#ffffff", "#cbd5e1", "#64748b", "#334155"],
    orb2Stroke: "rgba(51,65,85,0.22)",
    orb2Inner: "rgba(255,255,255,0.85)",
    orb4: ["#ffffff", "#e2e8f0", "#64748b", "#334155"],
    orbOpacity: { a: "0.40", b: "0.44", c: "0.44" },
    glassStops: [
      { offset: "0%", color: "#ffffff", opacity: "0.86" },
      { offset: "50%", color: "#f4f6fa", opacity: "0.76" },
      { offset: "100%", color: "#e4e8f0", opacity: "0.82" },
    ],
    glassBorder: "rgba(15,23,42,0.18)",
    glassInnerTop: "rgba(255,255,255,0.96)",
    dotColor: "#0f172a",
    dotOpacity: "0.07",
    recessedFill: "rgba(218,223,233,0.68)",
    recessedBorder: "rgba(15,23,42,0.16)",
    tileFill: "#ffffff",
    tileBorder: "rgba(15,23,42,0.15)",
    pillFill: "rgba(255,255,255,0.72)",
    pillBorder: "rgba(15,23,42,0.18)",
    pillText: "#1e1f26",
    divider: "rgba(15,23,42,0.13)",
    fgPrimary: "#141417",
    fgSecondary: "#373740",
    fgMuted: "#5b5b66",
    torch: "#0284c7",
    torchFill: "rgba(2,132,199,0.11)",
    torchBorder: "rgba(2,132,199,0.36)",
    torchText: "#0369a1",
    pgBg: "#ffffff",
    pgMain: "#141417",
    barEmpty: "rgba(15,23,42,0.10)",
    barLevels: ["#7dd3fc", "#38bdf8", "#0284c7", "#0c4a6e"],
    sheen: "rgba(255,255,255,0.95)",
  },
};

// ---------------------------------------------------------------------------
// 3. Fetch live GitHub GraphQL telemetry (GITHUB_TOKEN -> gh cli -> fallback)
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
    name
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

function formatShortDate(isoDate) {
  if (!isoDate) return "—";
  const d = new Date(`${isoDate}T00:00:00Z`);
  const months = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];
  const day = String(d.getUTCDate()).padStart(2, "0");
  return `${months[d.getUTCMonth()]} ${day}`;
}

function computeStats(user) {
  const calendar = user.contributionsCollection.contributionCalendar;
  const weeks = (calendar.weeks || []).slice(-52);
  const allDays = weeks.flatMap((w) => w.contributionDays || []);

  let activeDays = 0;
  let bestDay = { date: "", contributionCount: 0 };
  for (const day of allDays) {
    if (day.contributionCount > 0) activeDays++;
    if (day.contributionCount >= bestDay.contributionCount) {
      bestDay = day;
    }
  }

  const weeklyTotals = weeks.map((w) =>
    (w.contributionDays || []).reduce((sum, d) => sum + (d.contributionCount || 0), 0)
  );
  while (weeklyTotals.length < 52) weeklyTotals.unshift(0);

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
  const sortedLangs = [...langBytes.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 4)
    .map(([name, size]) => ({
      name,
      pct: Math.round((size / totalBytes) * 1000) / 10,
      color: langColors.get(name) || "#38bdf8",
    }));

  if (sortedLangs.length === 0) {
    sortedLangs.push(
      { name: "Python", pct: 40.0, color: "#3572A5" },
      { name: "JavaScript", pct: 27.5, color: "#f1e05a" },
      { name: "TypeScript", pct: 21.0, color: "#3178c6" },
      { name: "CSS", pct: 11.5, color: "#663399" }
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
    weeklyTotals,
    languages: sortedLangs,
    updatedDate: new Date().toISOString().slice(0, 10),
  };
}

async function fetchGitHubStats() {
  const token = resolveToken();
  if (!token) {
    console.warn("No GitHub token found; using fallback snapshot.");
    return getFallbackStats();
  }
  const resp = await fetch("https://api.github.com/graphql", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
      "User-Agent": "pingakshgaur-profile-generator",
    },
    body: JSON.stringify({ query: GRAPHQL_QUERY, variables: { login: USERNAME } }),
  });

  if (!resp.ok) {
    throw new Error(`GitHub GraphQL error ${resp.status}: ${await resp.text()}`);
  }
  const payload = await resp.json();
  if (payload.errors) {
    throw new Error(`GraphQL errors: ${JSON.stringify(payload.errors)}`);
  }
  return computeStats(payload.data.user);
}

function getFallbackStats() {
  const weeklyTotals = Array.from({ length: 52 }, (_, i) => (i > 44 ? ((i * 7) % 18) + 2 : 0));
  return {
    login: USERNAME,
    totalContributions: 68,
    activeDays: 13,
    bestDayCount: 21,
    bestDayLabel: "DEC 06",
    publicRepos: 5,
    totalStars: 2,
    weeklyTotals,
    languages: [
      { name: "Python", pct: 39.9, color: "#3572A5" },
      { name: "JavaScript", pct: 27.5, color: "#f1e05a" },
      { name: "TypeScript", pct: 21.0, color: "#3178c6" },
      { name: "CSS", pct: 11.6, color: "#663399" },
    ],
    updatedDate: new Date().toISOString().slice(0, 10),
  };
}

// ---------------------------------------------------------------------------
// 4. Shared SVG Primitives
// ---------------------------------------------------------------------------
function esc(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function renderPgMonogram(x, y, boxSize, t) {
  const iconSize = Math.round(boxSize * 0.62);
  const pad = (boxSize - iconSize) / 2;
  const scale = iconSize / 64;
  return `
  <g transform="translate(${x}, ${y})">
    <rect width="${boxSize}" height="${boxSize}" rx="${Math.round(boxSize * 0.28)}" fill="${t.pgBg}" stroke="${t.glassBorder}" stroke-width="1.25" />
    <g transform="translate(${pad.toFixed(2)}, ${pad.toFixed(2)}) scale(${scale.toFixed(4)})">
      <path fill="${t.pgMain}" fill-rule="evenodd" clip-rule="evenodd" d="M7 2H44C52.8 2 57.5 6.4 57.5 13C57.5 19.6 52.8 24 44 24H21V28.5H7V2ZM21 9.8V16.2H41.5C43.8 16.2 45 15.1 45 13C45 10.9 43.8 9.8 41.5 9.8H21Z" />
      <path fill="${t.torch}" fill-rule="evenodd" clip-rule="evenodd" d="M57 32V38.2H51.8C53.2 39.6 54 41.4 54 43.5C54 48.2 48.8 51.2 38.5 51.2H26.5C24.4 51.2 23.4 51.9 23.4 53C23.4 54.1 24.5 54.7 27 54.7H44C52.5 54.7 56.5 57.2 56.5 61.5V62.5H43.5V61.6C43.5 60.4 42.3 59.8 39.5 59.8H21.5C13.5 59.8 9.5 57.3 9.5 53.3C9.5 50.6 11.4 48.7 15 47.8C11.2 46.5 9 44.1 9 41C9 35.8 15.2 32 28 32H57ZM29 37.8C24.2 37.8 21.8 39.1 21.8 41.4C21.8 43.7 24.2 45 29 45H35.5C40.2 45 42.6 43.7 42.6 41.4C42.6 39.1 40.2 37.8 35.5 37.8H29Z" />
    </g>
  </g>`;
}

function commonDefs(prefix, t, W, H, rx = 24) {
  return `
  <defs>
    <clipPath id="${prefix}-canvas-clip">
      <rect x="0.75" y="0.75" width="${W - 1.5}" height="${H - 1.5}" rx="${rx}" />
    </clipPath>

    <radialGradient id="${prefix}-amb-blue" cx="18%" cy="12%" r="62%">
      <stop offset="0%" stop-color="${t.ambientBlue}" />
      <stop offset="100%" stop-color="${t.canvasBg}" stop-opacity="0" />
    </radialGradient>

    <radialGradient id="${prefix}-amb-plat" cx="86%" cy="88%" r="58%">
      <stop offset="0%" stop-color="${t.ambientPlatinum}" />
      <stop offset="100%" stop-color="${t.canvasBg}" stop-opacity="0" />
    </radialGradient>

    <radialGradient id="${prefix}-orb-1" cx="30%" cy="28%" r="72%">
      <stop offset="0%" stop-color="${t.orb1[0]}" />
      <stop offset="30%" stop-color="${t.orb1[1]}" />
      <stop offset="66%" stop-color="${t.orb1[2]}" />
      <stop offset="100%" stop-color="${t.orb1[3]}" />
    </radialGradient>

    <radialGradient id="${prefix}-orb-4" cx="32%" cy="28%" r="70%">
      <stop offset="0%" stop-color="${t.orb4[0]}" />
      <stop offset="34%" stop-color="${t.orb4[1]}" />
      <stop offset="72%" stop-color="${t.orb4[2]}" />
      <stop offset="100%" stop-color="${t.orb4[3]}" />
    </radialGradient>

    <linearGradient id="${prefix}-glass" x1="0%" y1="0%" x2="100%" y2="100%">
      ${t.glassStops
        .map((s) => `<stop offset="${s.offset}" stop-color="${s.color}" stop-opacity="${s.opacity}" />`)
        .join("\n      ")}
    </linearGradient>

    <linearGradient id="${prefix}-specular" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="${t.sheen}" stop-opacity="0" />
      <stop offset="38%" stop-color="${t.sheen}" stop-opacity="0.85" />
      <stop offset="68%" stop-color="${t.torch}" stop-opacity="0.72" />
      <stop offset="100%" stop-color="${t.sheen}" stop-opacity="0" />
    </linearGradient>

    <linearGradient id="${prefix}-scan" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="${t.torch}" stop-opacity="0" />
      <stop offset="50%" stop-color="${t.torch}" stop-opacity="0.24" />
      <stop offset="100%" stop-color="${t.torch}" stop-opacity="0" />
    </linearGradient>

    <pattern id="${prefix}-dots" width="16" height="16" patternUnits="userSpaceOnUse">
      <circle cx="8" cy="8" r="1.05" fill="${t.dotColor}" fill-opacity="${t.dotOpacity}" />
    </pattern>

    <filter id="${prefix}-torch-glow" x="-60%" y="-60%" width="220%" height="220%">
      <feGaussianBlur stdDeviation="3" result="blur" />
      <feMerge>
        <feMergeNode in="blur" />
        <feMergeNode in="SourceGraphic" />
      </feMerge>
    </filter>
  </defs>`;
}

// ---------------------------------------------------------------------------
// 5. SVG 1: DEVELOPER BANNER + 52-WEEK LIVE CONTRIBUTION SIGNAL (900 x 316)
// ---------------------------------------------------------------------------
function renderBannerSvg(stats, t) {
  const W = 900;
  const H = 316;
  const p = `ban-${t.id}`;

  // 52 weekly bars across recessed bottom channel (x=54..846 -> 792px)
  const weekly = stats.weeklyTotals || [];
  const maxWeek = Math.max(1, ...weekly);
  const barW = 9.5;
  const barGap = 5.8;
  const startX = 56;
  const baseY = 269;
  const maxBarH = 38;

  const barsSvg = weekly
    .map((val, idx) => {
      const x = (startX + idx * (barW + barGap)).toFixed(1);
      if (val <= 0) {
        return `<rect x="${x}" y="${baseY - 5}" width="${barW}" height="5" rx="2.5" fill="${t.barEmpty}" />`;
      }
      const ratio = val / maxWeek;
      const h = Math.max(10, Math.round(10 + ratio * (maxBarH - 10)));
      const y = baseY - h;
      const level = ratio > 0.72 ? 3 : ratio > 0.42 ? 2 : ratio > 0.16 ? 1 : 0;
      const delay = ((idx % 8) * 0.4).toFixed(2);
      return `<rect class="sig-bar" style="animation-delay:${delay}s" x="${x}" y="${y}" width="${barW}" height="${h}" rx="3.2" fill="${t.barLevels[level]}" />`;
    })
    .join("\n      ");

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="Pingaksh Gaur — Developer Profile and Live GitHub Activity Signal">
  <style>
    ${FONT_CSS}
    @keyframes orbA {
      0%, 100% { transform: translate(0px, 0px) scale(1); }
      50% { transform: translate(-24px, 16px) scale(1.05); }
    }
    @keyframes orbB {
      0% { transform: translate(0px, 0px) rotate(0deg); }
      50% { transform: translate(18px, -14px) rotate(180deg); }
      100% { transform: translate(0px, 0px) rotate(360deg); }
    }
    @keyframes ping {
      0% { transform: scale(1); opacity: 0.78; }
      75%, 100% { transform: scale(2.6); opacity: 0; }
    }
    @keyframes sheenGlide {
      0%, 100% { transform: translateX(-80px); opacity: 0.35; }
      50% { transform: translateX(220px); opacity: 0.95; }
    }
    @keyframes scanSweep {
      0% { transform: translateX(-160px); }
      100% { transform: translateX(880px); }
    }
    @keyframes barPulse {
      0%, 100% { opacity: 0.85; }
      50% { opacity: 1; }
    }
    .orb-a { animation: orbA 22s ease-in-out infinite; transform-box: fill-box; transform-origin: center; }
    .orb-b { animation: orbB 30s linear infinite; transform-box: fill-box; transform-origin: center; }
    .ping-dot { animation: ping 2.4s cubic-bezier(0, 0, 0.2, 1) infinite; transform-box: fill-box; transform-origin: center; }
    .sheen-bar { animation: sheenGlide 9s ease-in-out infinite; }
    .scan-beam { animation: scanSweep 6.5s linear infinite; }
    .sig-bar { animation: barPulse 3.4s ease-in-out infinite; }
  </style>

  ${commonDefs(p, t, W, H, 24)}

  <defs>
    <clipPath id="${p}-channel-clip">
      <rect x="38" y="196" width="824" height="86" rx="15" />
    </clipPath>
  </defs>

  <!-- Rounded Studio Backdrop -->
  <rect x="0.75" y="0.75" width="${W - 1.5}" height="${H - 1.5}" rx="24" fill="${t.canvasBg}" stroke="${t.canvasBorder}" stroke-width="1.25" />

  <g clip-path="url(#${p}-canvas-clip)">
    <rect width="${W}" height="${H}" fill="url(#${p}-amb-blue)" />
    <rect width="${W}" height="${H}" fill="url(#${p}-amb-plat)" />

    <!-- Drifting Metallic Chrome Orbs & Torus Ring behind Glass -->
    <circle class="orb-a" cx="786" cy="54" r="102" fill="url(#${p}-orb-1)" opacity="${t.orbOpacity.a}" />
    <g class="orb-b" opacity="${t.orbOpacity.b}">
      <circle cx="58" cy="276" r="88" fill="none" stroke="${t.orb2Stroke}" stroke-width="20" />
      <circle cx="58" cy="276" r="80" fill="none" stroke="${t.orb2Inner}" stroke-width="1.2" stroke-dasharray="120 200" />
    </g>
    <circle cx="860" cy="284" r="30" fill="url(#${p}-orb-4)" opacity="${t.orbOpacity.c}" />

    <!-- Main Frosted Liquid Glass Card -->
    <rect x="18" y="18" width="864" height="280" rx="22" fill="url(#${p}-glass)" />
    <rect x="18" y="18" width="864" height="280" rx="22" fill="url(#${p}-dots)" />
    <rect x="18" y="18" width="864" height="280" rx="22" fill="none" stroke="${t.glassBorder}" stroke-width="1.4" />
    <rect x="44" y="18.6" width="812" height="1.2" rx="1" fill="${t.glassInnerTop}" opacity="0.45" />
    <rect class="sheen-bar" x="120" y="18" width="220" height="2" rx="1" fill="url(#${p}-specular)" />

    <!-- Top Compact Identity Strip -->
    ${renderPgMonogram(40, 36, 36, t)}
    <text x="88" y="52" font-family="${MONO_FONT}" font-size="11.5" font-weight="600" letter-spacing="0.6" fill="${t.fgPrimary}">@${esc(stats.login)}</text>
    <text x="88" y="67" font-family="${MONO_FONT}" font-size="9.5" font-weight="600" letter-spacing="0.9" fill="${t.fgMuted}">BENGALURU, IN · BCA DATA SCIENCE '28</text>

    <!-- Right Personal Bio Pill (from actual GitHub bio) -->
    <g transform="translate(636, 40)">
      <rect width="224" height="28" rx="14" fill="${t.torchFill}" stroke="${t.torchBorder}" stroke-width="1" />
      <circle class="ping-dot" cx="15" cy="14" r="3.2" fill="${t.torch}" />
      <circle cx="15" cy="14" r="3.2" fill="${t.torch}" filter="url(#${p}-torch-glow)" />
      <text x="26" y="17.8" font-family="${MONO_FONT}" font-size="9.8" font-weight="600" letter-spacing="0.9" fill="${t.torchText}">CAFFEINE · CURIOSITY · CODE</text>
    </g>

    <!-- Developer Centerpiece -->
    <text x="40" y="102" font-family="${MONO_FONT}" font-size="10.2" font-weight="600" letter-spacing="1.6" fill="${t.torch}">HEY, CURIOUS MIND //</text>
    <text x="40" y="144" font-family="${DISPLAY_FONT}" font-size="38" font-weight="800" letter-spacing="-0.5" fill="${t.fgPrimary}">PINGAKSH GAUR<tspan fill="${t.torch}">.</tspan></text>
    <text x="40" y="172" font-family="${SANS_FONT}" font-size="15.5" font-weight="700" fill="${t.fgSecondary}">AI Explorer · Student Developer · Full-Stack Builder</text>

    <!-- Recessed 52-Week Live Contribution Signal Channel -->
    <rect x="38" y="196" width="824" height="86" rx="15" fill="${t.recessedFill}" stroke="${t.recessedBorder}" stroke-width="1.2" />

    <g clip-path="url(#${p}-channel-clip)">
      <rect class="scan-beam" x="0" y="196" width="140" height="86" fill="url(#${p}-scan)" />
    </g>

    <circle cx="56" cy="214" r="2.8" fill="${t.torch}" filter="url(#${p}-torch-glow)" />
    <text x="66" y="217.5" font-family="${MONO_FONT}" font-size="9.5" font-weight="600" letter-spacing="1.1" fill="${t.fgPrimary}">ACTIVITY SIGNAL · 52 WEEKS</text>
    <text x="844" y="217.5" text-anchor="end" font-family="${MONO_FONT}" font-size="9.5" font-weight="600" letter-spacing="0.7" fill="${t.fgMuted}">${stats.totalContributions} COMMITS · PEAK ${stats.bestDayCount} (${esc(stats.bestDayLabel)}) · ${stats.activeDays} ACTIVE DAYS</text>

    ${barsSvg}
  </g>
</svg>`;
}

// ---------------------------------------------------------------------------
// 6. SVG 2: COMPACT LIVE GITHUB TELEMETRY STRIP (900 x 154)
// ---------------------------------------------------------------------------
function renderTelemetrySvg(stats, t) {
  const W = 900;
  const H = 154;
  const p = `tel-${t.id}`;

  const langs = stats.languages.slice(0, 4);
  const barX = 40;
  const barY = 66;
  const barW = 444;
  const totalPct = langs.reduce((s, l) => s + l.pct, 0) || 100;
  let segX = barX;
  const langBars = langs
    .map((l, idx) => {
      const w = idx === langs.length - 1 ? Math.max(8, barX + barW - segX) : Math.max(8, Math.round((l.pct / totalPct) * barW));
      const rect = `<rect x="${segX}" y="${barY}" width="${w}" height="11" fill="${l.color}" />`;
      segX += w;
      return rect;
    })
    .join("");

  const langLegend = langs
    .map((l, idx) => {
      const col = idx % 2;
      const row = Math.floor(idx / 2);
      const lx = col === 0 ? 40 : 280;
      const rightX = col === 0 ? 244 : 484;
      const ly = 99 + row * 20;
      return `
      <circle cx="${lx + 4}" cy="${ly - 3.5}" r="3.6" fill="${l.color}" />
      <text x="${lx + 15}" y="${ly}" font-family="${MONO_FONT}" font-size="10.5" font-weight="600" fill="${t.fgPrimary}">${esc(l.name)}</text>
      <text x="${rightX}" y="${ly}" text-anchor="end" font-family="${MONO_FONT}" font-size="10.5" font-weight="600" fill="${t.fgMuted}">${l.pct.toFixed(1)}%</text>`;
    })
    .join("");

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="Live GitHub Code Mix and Activity Snapshot">
  <style>
    ${FONT_CSS}
    @keyframes orbSlow {
      0%, 100% { transform: translate(0px, 0px); }
      50% { transform: translate(16px, -10px); }
    }
    .orb-t { animation: orbSlow 24s ease-in-out infinite; transform-box: fill-box; transform-origin: center; }
  </style>

  ${commonDefs(p, t, W, H, 22)}

  <defs>
    <clipPath id="${p}-langbar-clip">
      <rect x="${barX}" y="${barY}" width="${barW}" height="11" rx="5.5" />
    </clipPath>
  </defs>

  <rect x="0.75" y="0.75" width="${W - 1.5}" height="${H - 1.5}" rx="22" fill="${t.canvasBg}" stroke="${t.canvasBorder}" stroke-width="1.25" />

  <g clip-path="url(#${p}-canvas-clip)">
    <rect width="${W}" height="${H}" fill="url(#${p}-amb-blue)" />
    <rect width="${W}" height="${H}" fill="url(#${p}-amb-plat)" />

    <circle class="orb-t" cx="515" cy="148" r="54" fill="url(#${p}-orb-1)" opacity="${t.id === "dark" ? "0.45" : "0.34"}" />
    <circle cx="868" cy="24" r="38" fill="none" stroke="${t.orb2Stroke}" stroke-width="11" opacity="${t.orbOpacity.b}" />

    <!-- Left Slab: Live Language Breakdown -->
    <rect x="16" y="16" width="492" height="122" rx="18" fill="url(#${p}-glass)" />
    <rect x="16" y="16" width="492" height="122" rx="18" fill="url(#${p}-dots)" />
    <rect x="16" y="16" width="492" height="122" rx="18" fill="none" stroke="${t.glassBorder}" stroke-width="1.35" />
    <rect x="40" y="16.6" width="140" height="1.2" rx="1" fill="${t.glassInnerTop}" opacity="0.5" />

    <circle cx="44" cy="43" r="3" fill="${t.torch}" filter="url(#${p}-torch-glow)" />
    <text x="54" y="46.5" font-family="${MONO_FONT}" font-size="10" font-weight="600" letter-spacing="1.2" fill="${t.fgPrimary}">LIVE CODE MIX</text>
    <text x="484" y="46.5" text-anchor="end" font-family="${MONO_FONT}" font-size="9.5" font-weight="600" fill="${t.torch}">${stats.publicRepos} REPOS · ${stats.totalStars}★</text>

    <rect x="${barX}" y="${barY}" width="${barW}" height="11" rx="5.5" fill="${t.barEmpty}" />
    <g clip-path="url(#${p}-langbar-clip)">
      ${langBars}
    </g>

    ${langLegend}

    <!-- Right Slab: Compact GitHub Snapshot -->
    <rect x="522" y="16" width="362" height="122" rx="18" fill="url(#${p}-glass)" />
    <rect x="522" y="16" width="362" height="122" rx="18" fill="url(#${p}-dots)" />
    <rect x="522" y="16" width="362" height="122" rx="18" fill="none" stroke="${t.glassBorder}" stroke-width="1.35" />
    <rect x="546" y="16.6" width="120" height="1.2" rx="1" fill="${t.glassInnerTop}" opacity="0.5" />

    <text x="544" y="46.5" font-family="${MONO_FONT}" font-size="10" font-weight="600" letter-spacing="1.2" fill="${t.fgPrimary}">GITHUB SNAPSHOT</text>
    <text x="862" y="46.5" text-anchor="end" font-family="${MONO_FONT}" font-size="9" font-weight="600" fill="${t.fgMuted}">SYNCED ${esc(stats.updatedDate)}</text>

    <!-- 3 Recessed KPI Tiles -->
    <g transform="translate(544, 62)">
      <rect width="100" height="60" rx="12" fill="${t.tileFill}" stroke="${t.tileBorder}" stroke-width="1" />
      <text x="11" y="18" font-family="${MONO_FONT}" font-size="8.4" font-weight="600" letter-spacing="0.8" fill="${t.fgMuted}">1Y COMMITS</text>
      <text x="11" y="40" font-family="${DISPLAY_FONT}" font-size="19" font-weight="800" fill="${t.fgPrimary}">${stats.totalContributions}</text>
      <text x="11" y="53" font-family="${MONO_FONT}" font-size="8" font-weight="600" fill="${t.fgMuted}">TOTAL 365D</text>
    </g>

    <g transform="translate(653, 62)">
      <rect width="100" height="60" rx="12" fill="${t.tileFill}" stroke="${t.tileBorder}" stroke-width="1" />
      <text x="11" y="18" font-family="${MONO_FONT}" font-size="8.4" font-weight="600" letter-spacing="0.8" fill="${t.fgMuted}">PEAK DAY</text>
      <text x="11" y="40" font-family="${DISPLAY_FONT}" font-size="19" font-weight="800" fill="${t.torch}">${stats.bestDayCount}</text>
      <text x="11" y="53" font-family="${MONO_FONT}" font-size="8" font-weight="600" fill="${t.fgMuted}">${esc(stats.bestDayLabel)}</text>
    </g>

    <g transform="translate(762, 62)">
      <rect width="100" height="60" rx="12" fill="${t.tileFill}" stroke="${t.tileBorder}" stroke-width="1" />
      <text x="11" y="18" font-family="${MONO_FONT}" font-size="8.4" font-weight="600" letter-spacing="0.8" fill="${t.fgMuted}">ACTIVE DAYS</text>
      <text x="11" y="40" font-family="${DISPLAY_FONT}" font-size="19" font-weight="800" fill="${t.fgPrimary}">${stats.activeDays}</text>
      <text x="11" y="53" font-family="${MONO_FONT}" font-size="8" font-weight="600" fill="${t.fgMuted}">LAST 365D</text>
    </g>
  </g>
</svg>`;
}

// ---------------------------------------------------------------------------
// 7. Main Execution
// ---------------------------------------------------------------------------
async function main() {
  fs.mkdirSync(ASSETS_DIR, { recursive: true });
  const stats = await fetchGitHubStats();
  console.log(
    `Fetched @${stats.login}: ${stats.totalContributions} commits (1Y), ${stats.activeDays} active days, best day ${stats.bestDayCount} (${stats.bestDayLabel}), ${stats.publicRepos} public repos.`
  );

  for (const mode of ["dark", "light"]) {
    const theme = THEMES[mode];
    fs.writeFileSync(path.join(ASSETS_DIR, `banner-${mode}.svg`), renderBannerSvg(stats, theme), "utf8");
    fs.writeFileSync(path.join(ASSETS_DIR, `telemetry-${mode}.svg`), renderTelemetrySvg(stats, theme), "utf8");
  }

  console.log("Generated 4 GitHub-native Liquid Glass SVGs in assets/.");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
