#!/usr/bin/env node
/**
 * Portfolio-Synced Liquid Glass GitHub Profile SVG Generator
 * Generates paired Dark (Obsidian Liquid Glass) and Light (Porcelain Frosted Glass)
 * animated SVGs matching https://pingakshgaur.vercel.app/ using live GitHub GraphQL data.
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
// 2. Theme Tokens (Exact 1:1 mirror of Portfolio/src/app/globals.css)
// ---------------------------------------------------------------------------
const THEMES = {
  dark: {
    id: "dark",
    canvasBg: "#070708",
    canvasBorder: "rgba(255,255,255,0.12)",
    ambientBlue: "rgba(56,189,248,0.20)",
    ambientPlatinum: "rgba(148,163,184,0.15)",
    orb1: ["#f8fafc", "#94a3b8", "#334155", "#09090b"],
    orb2Stroke: "rgba(226,232,240,0.22)",
    orb2Inner: "rgba(255,255,255,0.38)",
    orb4: ["#ffffff", "#cbd5e1", "#475569", "#09090b"],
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
    fgSubtle: "#66666e",
    torch: "#38bdf8",
    torchBright: "#7dd3fc",
    torchFill: "rgba(56,189,248,0.13)",
    torchBorder: "rgba(56,189,248,0.42)",
    torchText: "#e0f2fe",
    emerald: "#34d399",
    emeraldFill: "rgba(6,78,59,0.58)",
    emeraldBorder: "rgba(52,211,153,0.46)",
    emeraldText: "#a7f3d0",
    pgBg: "rgba(9,11,16,0.92)",
    pgMain: "#ffffff",
    cellEmpty: "rgba(255,255,255,0.06)",
    cellEmptyStroke: "rgba(255,255,255,0.08)",
    cellLevels: ["#0c4a6e", "#0284c7", "#38bdf8", "#bae6fd"],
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
    fgSubtle: "#71717d",
    torch: "#0284c7",
    torchBright: "#0ea5e9",
    torchFill: "rgba(2,132,199,0.11)",
    torchBorder: "rgba(2,132,199,0.36)",
    torchText: "#0369a1",
    emerald: "#059669",
    emeraldFill: "rgba(209,250,229,0.90)",
    emeraldBorder: "rgba(16,185,129,0.52)",
    emeraldText: "#065f46",
    pgBg: "#ffffff",
    pgMain: "#141417",
    cellEmpty: "rgba(15,23,42,0.07)",
    cellEmptyStroke: "rgba(15,23,42,0.09)",
    cellLevels: ["#bae6fd", "#38bdf8", "#0284c7", "#0c4a6e"],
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
    followers { totalCount }
    repositories(first: 100, ownerAffiliations: OWNER, isFork: false, privacy: PUBLIC) {
      totalCount
      nodes {
        name
        stargazerCount
        forkCount
        primaryLanguage { name color }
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
            weekday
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
  const weeks = calendar.weeks || [];
  const allDays = weeks.flatMap((w) => w.contributionDays || []);

  let activeDays = 0;
  let bestDay = { date: "", contributionCount: 0 };
  for (const day of allDays) {
    if (day.contributionCount > 0) activeDays++;
    if (day.contributionCount >= bestDay.contributionCount) {
      bestDay = day;
    }
  }

  // Current streak (allowing today to still be in progress)
  let currentStreak = 0;
  for (let i = allDays.length - 1; i >= 0; i--) {
    const count = allDays[i].contributionCount;
    if (count > 0) {
      currentStreak++;
    } else if (i === allDays.length - 1) {
      continue;
    } else {
      break;
    }
  }

  // Last 20 weeks for compact matrix
  const recentWeeks = weeks.slice(-20);

  // Aggregate languages across public non-fork repos
  const langBytes = new Map();
  const langColors = new Map();
  let totalStars = 0;
  const repoNodes = user.repositories?.nodes || [];
  for (const repo of repoNodes) {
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
    .slice(0, 5)
    .map(([name, size]) => ({
      name,
      pct: Math.round((size / totalBytes) * 1000) / 10,
      color: langColors.get(name) || "#38bdf8",
    }));

  // Normalize top slice if rounding slightly deviates
  if (sortedLangs.length === 0) {
    sortedLangs.push(
      { name: "Python", pct: 58.0, color: "#3572A5" },
      { name: "TypeScript", pct: 26.0, color: "#3178c6" },
      { name: "JavaScript", pct: 10.0, color: "#f1e05a" },
      { name: "CSS", pct: 6.0, color: "#563d7c" }
    );
  }

  return {
    login: user.login || USERNAME,
    totalContributions: calendar.totalContributions || 0,
    activeDays,
    currentStreak,
    bestDayCount: bestDay.contributionCount || 0,
    bestDayLabel: formatShortDate(bestDay.date),
    publicRepos: user.repositories?.totalCount || 0,
    totalStars,
    recentWeeks,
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
  const recentWeeks = Array.from({ length: 20 }, (_, w) => ({
    contributionDays: Array.from({ length: 7 }, (_, d) => ({
      date: `2026-12-${String((w + d) % 28 + 1).padStart(2, "0")}`,
      contributionCount: w > 14 && (w + d) % 3 === 0 ? ((w + d) % 5) + 1 : 0,
      weekday: d,
    })),
  }));
  return {
    login: USERNAME,
    totalContributions: 68,
    activeDays: 13,
    currentStreak: 2,
    bestDayCount: 21,
    bestDayLabel: "DEC 06",
    publicRepos: 5,
    totalStars: 2,
    recentWeeks,
    languages: [
      { name: "Python", pct: 58.0, color: "#3572A5" },
      { name: "TypeScript", pct: 26.0, color: "#3178c6" },
      { name: "JavaScript", pct: 10.0, color: "#f1e05a" },
      { name: "CSS", pct: 6.0, color: "#563d7c" },
    ],
    updatedDate: new Date().toISOString().slice(0, 10),
  };
}

// ---------------------------------------------------------------------------
// 4. Shared SVG Primitives (Pg Monogram, Pill Flow, Escape, Shared Defs)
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

function renderPillRow(labels, startX, startY, opts, t) {
  const {
    fontSize = 10.5,
    height = 24,
    padX = 10,
    gap = 7,
    charWidth = 6.5,
    rx = 8,
    accentIndex = -1,
    maxWidth = 420,
  } = opts;
  let cx = startX;
  const parts = [];
  for (let i = 0; i < labels.length; i++) {
    const label = labels[i];
    const isAccent = i === accentIndex;
    const w = Math.round(label.length * charWidth + padX * 2 + (isAccent ? 10 : 0));
    if (cx - startX + w > maxWidth) break;
    const fill = isAccent ? t.torchFill : t.pillFill;
    const stroke = isAccent ? t.torchBorder : t.pillBorder;
    const textColor = isAccent ? t.torchText : t.pillText;
    parts.push(`
    <g transform="translate(${cx}, ${startY})">
      <rect width="${w}" height="${height}" rx="${rx}" fill="${fill}" stroke="${stroke}" stroke-width="1" />
      ${isAccent ? `<circle cx="11" cy="${height / 2}" r="3" fill="${t.torch}" />` : ""}
      <text x="${isAccent ? 20 : w / 2}" y="${(height / 2 + fontSize * 0.35).toFixed(1)}" ${
        isAccent ? "" : 'text-anchor="middle"'
      } font-family="${MONO_FONT}" font-size="${fontSize}" font-weight="600" fill="${textColor}">${esc(label)}</text>
    </g>`);
    cx += w + gap;
  }
  return parts.join("");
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

    <linearGradient id="${prefix}-bold-ul" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="${t.torch}" />
      <stop offset="100%" stop-color="${t.fgPrimary}" stop-opacity="0.78" />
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
// 5. SVG 1: HERO MANIFESTO + LIVE CONTRIBUTION SIGNAL CONSOLE (900 x 418)
// ---------------------------------------------------------------------------
function renderHeroSvg(stats, t) {
  const W = 900;
  const H = 418;
  const p = `hero-${t.id}`;

  // Build 20x7 live contribution matrix inside right recessed console
  const weeks = stats.recentWeeks || [];
  const maxInWindow = Math.max(
    1,
    ...weeks.flatMap((w) => (w.contributionDays || []).map((d) => d.contributionCount || 0))
  );

  const cellSize = 9.8;
  const cellGap = 3.2;
  const gridOriginX = 576;
  const gridOriginY = 152;
  const cellsSvg = [];

  // Weekly totals for subtle sparkline below grid
  const weeklyTotals = [];

  for (let wIdx = 0; wIdx < weeks.length; wIdx++) {
    const days = weeks[wIdx].contributionDays || [];
    let weekSum = 0;
    for (let dIdx = 0; dIdx < 7; dIdx++) {
      const day = days[dIdx];
      const count = day ? day.contributionCount : 0;
      weekSum += count;
      const cx = (gridOriginX + wIdx * (cellSize + cellGap)).toFixed(1);
      const cy = (gridOriginY + dIdx * (cellSize + cellGap)).toFixed(1);

      if (count <= 0) {
        cellsSvg.push(
          `<rect x="${cx}" y="${cy}" width="${cellSize}" height="${cellSize}" rx="2.4" fill="${t.cellEmpty}" stroke="${t.cellEmptyStroke}" stroke-width="0.6" />`
        );
      } else {
        const ratio = count / maxInWindow;
        const level = ratio > 0.72 ? 3 : ratio > 0.42 ? 2 : ratio > 0.16 ? 1 : 0;
        const delay = (((wIdx * 7 + dIdx) % 9) * 0.45).toFixed(2);
        cellsSvg.push(
          `<rect class="cell-live" style="animation-delay:${delay}s" x="${cx}" y="${cy}" width="${cellSize}" height="${cellSize}" rx="2.4" fill="${t.cellLevels[level]}" />`
        );
      }
    }
    weeklyTotals.push(weekSum);
  }

  // Build smooth weekly activity wave path below the grid
  const maxWeek = Math.max(1, ...weeklyTotals);
  const waveX0 = 576;
  const waveYBase = 276;
  const waveW = 257;
  const waveH = 20;
  const wavePts = weeklyTotals.map((val, idx) => {
    const x = waveX0 + (idx / Math.max(1, weeklyTotals.length - 1)) * waveW;
    const y = waveYBase - (val / maxWeek) * waveH;
    return `${x.toFixed(1)},${y.toFixed(1)}`;
  });
  const wavePath = wavePts.length > 1 ? `M ${wavePts.join(" L ")}` : `M ${waveX0},${waveYBase} L ${waveX0 + waveW},${waveYBase}`;
  const areaPath = `${wavePath} L ${(waveX0 + waveW).toFixed(1)},${waveYBase} L ${waveX0},${waveYBase} Z`;

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="Pingaksh Gaur — Think Sharp. Build Bold. Leave a Mark.">
  <style>
    ${FONT_CSS}
    @keyframes orbA {
      0%, 100% { transform: translate(0px, 0px) scale(1); }
      50% { transform: translate(-26px, 18px) scale(1.05); }
    }
    @keyframes orbB {
      0% { transform: translate(0px, 0px) rotate(0deg); }
      50% { transform: translate(20px, -16px) rotate(180deg); }
      100% { transform: translate(0px, 0px) rotate(360deg); }
    }
    @keyframes orbC {
      0%, 100% { transform: translate(0px, 0px); }
      50% { transform: translate(-14px, -18px); }
    }
    @keyframes ping {
      0% { transform: scale(1); opacity: 0.78; }
      75%, 100% { transform: scale(2.6); opacity: 0; }
    }
    @keyframes sheenGlide {
      0%, 100% { transform: translateX(-80px); opacity: 0.35; }
      50% { transform: translateX(180px); opacity: 0.95; }
    }
    @keyframes cellBreath {
      0%, 100% { opacity: 0.86; }
      50% { opacity: 1; }
    }
    @keyframes waterPulse {
      0%, 84%, 100% { stroke: ${t.glassBorder}; }
      92% { stroke: ${t.torchBorder}; }
    }
    .orb-a { animation: orbA 22s ease-in-out infinite; transform-box: fill-box; transform-origin: center; }
    .orb-b { animation: orbB 30s linear infinite; transform-box: fill-box; transform-origin: center; }
    .orb-c { animation: orbC 18s ease-in-out infinite; transform-box: fill-box; transform-origin: center; }
    .ping-dot { animation: ping 2.4s cubic-bezier(0, 0, 0.2, 1) infinite; transform-box: fill-box; transform-origin: center; }
    .sheen-bar { animation: sheenGlide 9s ease-in-out infinite; }
    .cell-live { animation: cellBreath 3.6s ease-in-out infinite; }
    .slab-border { animation: waterPulse 10s ease-in-out infinite; }
  </style>

  ${commonDefs(p, t, W, H, 24)}

  <!-- Rounded Studio Backdrop -->
  <rect x="0.75" y="0.75" width="${W - 1.5}" height="${H - 1.5}" rx="24" fill="${t.canvasBg}" stroke="${t.canvasBorder}" stroke-width="1.25" />

  <g clip-path="url(#${p}-canvas-clip)">
    <!-- Ambient Studio Gradients -->
    <rect width="${W}" height="${H}" fill="url(#${p}-amb-blue)" />
    <rect width="${W}" height="${H}" fill="url(#${p}-amb-plat)" />

    <!-- Drifting Metallic Chrome Orbs & Rotating Torus Ring behind Glass -->
    <circle class="orb-a" cx="760" cy="48" r="112" fill="url(#${p}-orb-1)" opacity="${t.id === "dark" ? "0.68" : "0.40"}" />
    <g class="orb-b" opacity="${t.id === "dark" ? "0.65" : "0.45"}">
      <circle cx="64" cy="368" r="102" fill="none" stroke="${t.orb2Stroke}" stroke-width="22" />
      <circle cx="64" cy="368" r="93" fill="none" stroke="${t.orb2Inner}" stroke-width="1.2" stroke-dasharray="140 220" />
    </g>
    <circle class="orb-c" cx="858" cy="364" r="34" fill="url(#${p}-orb-4)" opacity="${t.id === "dark" ? "0.78" : "0.46"}" />

    <!-- Main Frosted Liquid Glass Manifesto Slab -->
    <rect x="18" y="18" width="864" height="382" rx="22" fill="url(#${p}-glass)" />
    <rect x="18" y="18" width="864" height="382" rx="22" fill="url(#${p}-dots)" />
    <rect class="slab-border" x="18" y="18" width="864" height="382" rx="22" fill="none" stroke="${t.glassBorder}" stroke-width="1.4" />

    <!-- Chamfered Top Specular Edge Sheen -->
    <rect x="44" y="18.6" width="812" height="1.2" rx="1" fill="${t.glassInnerTop}" opacity="0.45" />
    <rect class="sheen-bar" x="120" y="18" width="220" height="2" rx="1" fill="url(#${p}-specular)" />

    <!-- Top Brand & Telemetry Header Row -->
    ${renderPgMonogram(40, 36, 38, t)}

    <text x="90" y="53" font-family="${DISPLAY_FONT}" font-size="16" font-weight="800" letter-spacing="0.8" fill="${t.fgPrimary}">PINGAKSH GAUR</text>
    <text x="90" y="69" font-family="${MONO_FONT}" font-size="10" font-weight="600" letter-spacing="1.1" fill="${t.fgMuted}">BCA DATA SCIENCE · PRESIDENCY UNIVERSITY '28</text>

    <!-- Location Pill -->
    <g transform="translate(588, 41)">
      <rect width="128" height="28" rx="14" fill="${t.pillFill}" stroke="${t.pillBorder}" stroke-width="1" />
      <circle class="ping-dot" cx="16" cy="14" r="3.5" fill="${t.torch}" />
      <circle cx="16" cy="14" r="3.5" fill="${t.torch}" filter="url(#${p}-torch-glow)" />
      <text x="27" y="17.8" font-family="${MONO_FONT}" font-size="10" font-weight="600" letter-spacing="0.8" fill="${t.fgPrimary}">BENGALURU, IN</text>
    </g>

    <!-- Open to Work Emerald Pill -->
    <g transform="translate(726, 41)">
      <rect width="132" height="28" rx="14" fill="${t.emeraldFill}" stroke="${t.emeraldBorder}" stroke-width="1" />
      <circle class="ping-dot" cx="16" cy="14" r="3.5" fill="${t.emerald}" />
      <circle cx="16" cy="14" r="3.5" fill="${t.emerald}" />
      <text x="27" y="17.8" font-family="${MONO_FONT}" font-size="10" font-weight="600" letter-spacing="0.8" fill="${t.emeraldText}">OPEN TO WORK</text>
    </g>

    <!-- Top Header Divider -->
    <line x1="40" y1="88" x2="860" y2="88" stroke="${t.divider}" stroke-width="1" />

    <!-- LEFT COLUMN: Manifesto Display Typography -->
    <g transform="translate(40, 118)">
      <circle cx="4" cy="-3.5" r="3.2" fill="${t.torch}" filter="url(#${p}-torch-glow)" />
      <text x="15" y="0" font-family="${MONO_FONT}" font-size="10.5" font-weight="600" letter-spacing="1.6" fill="${t.fgMuted}">PORTFOLIO // EDITION 2026</text>
    </g>

    <text x="40" y="174" font-family="${DISPLAY_FONT}" font-size="41" font-weight="800" letter-spacing="-0.8" fill="${t.fgPrimary}">THINK SHARP.</text>

    <text x="40" y="222" font-family="${DISPLAY_FONT}" font-size="41" font-weight="800" letter-spacing="-0.8" fill="${t.fgPrimary}">BUILD <tspan fill="${t.torch}">BOLD</tspan>.</text>
    <rect x="257" y="229" width="191" height="3.8" rx="2" fill="url(#${p}-bold-ul)" />

    <text x="40" y="271" font-family="${DISPLAY_FONT}" font-size="41" font-weight="800" letter-spacing="-0.8" fill="${t.fgPrimary}">LEAVE A MARK.</text>

    <text x="40" y="308" font-family="${SANS_FONT}" font-size="17" font-weight="700" fill="${t.fgSecondary}">I turn wild ideas into working software.</text>

    <!-- Bottom Role Pillar Pills -->
    ${renderPillRow(
      ["AI Systems", "Software Dev", "Product"],
      40,
      334,
      { fontSize: 11.5, height: 34, padX: 14, gap: 10, charWidth: 7.4, rx: 11, accentIndex: 0, maxWidth: 490 },
      t
    )}

    <!-- RIGHT COLUMN: Recessed Live GitHub Activity Console -->
    <g>
      <rect x="556" y="106" width="302" height="270" rx="18" fill="${t.recessedFill}" stroke="${t.recessedBorder}" stroke-width="1.2" />

      <!-- Console Header -->
      <circle cx="576" cy="126" r="3" fill="${t.torch}" filter="url(#${p}-torch-glow)" />
      <text x="586" y="129.5" font-family="${MONO_FONT}" font-size="10" font-weight="600" letter-spacing="1.1" fill="${t.fgPrimary}">LIVE ACTIVITY · 20W</text>
      <text x="840" y="129.5" text-anchor="end" font-family="${MONO_FONT}" font-size="9.5" font-weight="600" fill="${t.fgMuted}">@${esc(stats.login)}</text>
      <line x1="572" y1="140" x2="842" y2="140" stroke="${t.divider}" stroke-width="1" />

      <!-- Live 20x7 Contribution Signal Grid -->
      ${cellsSvg.join("\n      ")}

      <!-- Activity Pulse Sparkline -->
      <path d="${areaPath}" fill="${t.torch}" fill-opacity="0.14" />
      <path d="${wavePath}" fill="none" stroke="${t.torch}" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" />

      <!-- Legend Row -->
      <text x="576" y="292" font-family="${MONO_FONT}" font-size="8.5" font-weight="600" letter-spacing="0.8" fill="${t.fgMuted}">LESS</text>
      <rect x="605" y="285" width="7.5" height="7.5" rx="2" fill="${t.cellEmpty}" stroke="${t.cellEmptyStroke}" stroke-width="0.6" />
      <rect x="615.5" y="285" width="7.5" height="7.5" rx="2" fill="${t.cellLevels[0]}" />
      <rect x="626" y="285" width="7.5" height="7.5" rx="2" fill="${t.cellLevels[1]}" />
      <rect x="636.5" y="285" width="7.5" height="7.5" rx="2" fill="${t.cellLevels[2]}" />
      <rect x="647" y="285" width="7.5" height="7.5" rx="2" fill="${t.cellLevels[3]}" />
      <text x="659" y="292" font-family="${MONO_FONT}" font-size="8.5" font-weight="600" letter-spacing="0.8" fill="${t.fgMuted}">MORE</text>
      <text x="840" y="292" text-anchor="end" font-family="${MONO_FONT}" font-size="8.5" font-weight="600" letter-spacing="0.6" fill="${t.fgMuted}">${stats.publicRepos} PUBLIC REPOS</text>

      <!-- 3 Recessed KPI Tiles -->
      <g transform="translate(572, 304)">
        <rect width="85" height="58" rx="12" fill="${t.tileFill}" stroke="${t.tileBorder}" stroke-width="1" />
        <text x="10" y="17" font-family="${MONO_FONT}" font-size="8.2" font-weight="600" letter-spacing="0.8" fill="${t.fgMuted}">1Y COMMITS</text>
        <text x="10" y="42" font-family="${DISPLAY_FONT}" font-size="21" font-weight="800" fill="${t.fgPrimary}">${stats.totalContributions}</text>
      </g>

      <g transform="translate(664, 304)">
        <rect width="85" height="58" rx="12" fill="${t.tileFill}" stroke="${t.tileBorder}" stroke-width="1" />
        <text x="10" y="17" font-family="${MONO_FONT}" font-size="8.2" font-weight="600" letter-spacing="0.8" fill="${t.fgMuted}">PEAK DAY</text>
        <text x="10" y="38" font-family="${DISPLAY_FONT}" font-size="19" font-weight="800" fill="${t.torch}">${stats.bestDayCount}</text>
        <text x="10" y="51" font-family="${MONO_FONT}" font-size="8" font-weight="600" fill="${t.fgMuted}">${esc(stats.bestDayLabel)}</text>
      </g>

      <g transform="translate(756, 304)">
        <rect width="86" height="58" rx="12" fill="${t.tileFill}" stroke="${t.tileBorder}" stroke-width="1" />
        <text x="10" y="17" font-family="${MONO_FONT}" font-size="8.2" font-weight="600" letter-spacing="0.8" fill="${t.fgMuted}">ACTIVE DAYS</text>
        <text x="10" y="38" font-family="${DISPLAY_FONT}" font-size="19" font-weight="800" fill="${t.fgPrimary}">${stats.activeDays}</text>
        <text x="10" y="51" font-family="${MONO_FONT}" font-size="8" font-weight="600" fill="${t.fgMuted}">LAST 365D</text>
      </g>
    </g>
  </g>
</svg>`;
}

// ---------------------------------------------------------------------------
// 6. SVG 2: FEATURED PROJECTS DECK (900 x 320)
// ---------------------------------------------------------------------------
function renderProjectsSvg(t) {
  const W = 900;
  const H = 320;
  const p = `proj-${t.id}`;

  const projects = [
    {
      x: 18,
      eyebrow: "01 · AI ARCHITECTURE · EDTECH",
      badge: "v2.8 · LIVE",
      badgeAccent: true,
      title: "TatvaX Platform",
      line1: "Offline-resilient multilingual AI school companion",
      line2: "for 16 Indian languages with 12 AI providers + BM25.",
      metrics: [
        { k: "LANGUAGES", v: "16 Indian" },
        { k: "AI PROVIDERS", v: "12 + Offline" },
        { k: "AUTO TESTS", v: "210 Pytest" },
      ],
      stack: ["Python", "Flask 3.1", "React 18", "SQLite WAL", "PWA"],
    },
    {
      x: 458,
      eyebrow: "02 · VOICE AI · OS AUTOMATION",
      badge: "WINDOWS · LOCAL",
      badgeAccent: false,
      title: "SCAI Desktop Assistant",
      line1: "Hands-free Python voice engine automating apps, web",
      line2: "search, files & Spotify with offline pyttsx3 guardrails.",
      metrics: [
        { k: "INTERFACE", v: "100% Voice" },
        { k: "PLATFORM", v: "Windows OS" },
        { k: "EXECUTION", v: "Local Python" },
      ],
      stack: ["Python", "SpeechRec", "PyTTSx3", "PyAutoGUI"],
    },
  ];

  const cardsSvg = projects
    .map((proj) => {
      const badgeW = proj.badgeAccent ? 94 : 118;
      const badgeX = proj.x + 424 - 22 - badgeW;
      const metricW = 121;
      const metricGap = 8;
      const metricsSvg = proj.metrics
        .map((m, idx) => {
          const mx = proj.x + 22 + idx * (metricW + metricGap);
          return `
        <g transform="translate(${mx}, 178)">
          <rect width="${metricW}" height="52" rx="12" fill="${t.tileFill}" stroke="${t.tileBorder}" stroke-width="1" />
          <text x="11" y="18" font-family="${MONO_FONT}" font-size="8.5" font-weight="600" letter-spacing="0.8" fill="${t.fgMuted}">${esc(m.k)}</text>
          <text x="11" y="39" font-family="${SANS_FONT}" font-size="13.5" font-weight="700" fill="${idx === 0 && proj.badgeAccent ? t.torch : t.fgPrimary}">${esc(m.v)}</text>
        </g>`;
        })
        .join("");

      return `
      <!-- Project Slab: ${proj.title} -->
      <rect x="${proj.x}" y="52" width="424" height="250" rx="20" fill="url(#${p}-glass)" />
      <rect x="${proj.x}" y="52" width="424" height="250" rx="20" fill="url(#${p}-dots)" />
      <rect x="${proj.x}" y="52" width="424" height="250" rx="20" fill="none" stroke="${t.glassBorder}" stroke-width="1.35" />
      <rect x="${proj.x + 24}" y="52.6" width="140" height="1.2" rx="1" fill="${t.glassInnerTop}" opacity="0.5" />

      <circle cx="${proj.x + 26}" cy="79" r="3" fill="${t.torch}" filter="url(#${p}-torch-glow)" />
      <text x="${proj.x + 36}" y="82.5" font-family="${MONO_FONT}" font-size="9.5" font-weight="600" letter-spacing="1" fill="${t.fgMuted}">${esc(proj.eyebrow)}</text>

      <g transform="translate(${badgeX}, 67)">
        <rect width="${badgeW}" height="23" rx="11.5" fill="${proj.badgeAccent ? t.torchFill : t.pillFill}" stroke="${
          proj.badgeAccent ? t.torchBorder : t.pillBorder
        }" stroke-width="1" />
        <text x="${badgeW / 2}" y="15" text-anchor="middle" font-family="${MONO_FONT}" font-size="9" font-weight="600" letter-spacing="0.7" fill="${
          proj.badgeAccent ? t.torchText : t.pillText
        }">${esc(proj.badge)}</text>
      </g>

      <text x="${proj.x + 22}" y="117" font-family="${DISPLAY_FONT}" font-size="18.5" font-weight="800" letter-spacing="-0.3" fill="${t.fgPrimary}">${esc(proj.title)}</text>
      <text x="${proj.x + 22}" y="142" font-family="${SANS_FONT}" font-size="13" font-weight="700" fill="${t.fgSecondary}">${esc(proj.line1)}</text>
      <text x="${proj.x + 22}" y="160" font-family="${SANS_FONT}" font-size="13" font-weight="700" fill="${t.fgSecondary}">${esc(proj.line2)}</text>

      ${metricsSvg}

      ${renderPillRow(
        proj.stack,
        proj.x + 22,
        252,
        { fontSize: 10, height: 26, padX: 9, gap: 6, charWidth: 6.3, rx: 8, maxWidth: 382 },
        t
      )}`;
    })
    .join("\n");

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="Featured Projects — TatvaX Platform and SCAI Desktop Assistant">
  <style>
    ${FONT_CSS}
    @keyframes orbDrift {
      0%, 100% { transform: translate(0px, 0px); }
      50% { transform: translate(22px, -14px); }
    }
    .orb-proj { animation: orbDrift 24s ease-in-out infinite; transform-box: fill-box; transform-origin: center; }
  </style>

  ${commonDefs(p, t, W, H, 24)}

  <rect x="0.75" y="0.75" width="${W - 1.5}" height="${H - 1.5}" rx="24" fill="${t.canvasBg}" stroke="${t.canvasBorder}" stroke-width="1.25" />

  <g clip-path="url(#${p}-canvas-clip)">
    <rect width="${W}" height="${H}" fill="url(#${p}-amb-blue)" />
    <rect width="${W}" height="${H}" fill="url(#${p}-amb-plat)" />

    <!-- Chrome Orb Peeking Behind Center Seam -->
    <circle class="orb-proj" cx="450" cy="282" r="88" fill="url(#${p}-orb-1)" opacity="${t.id === "dark" ? "0.62" : "0.36"}" />
    <circle cx="866" cy="40" r="56" fill="none" stroke="${t.orb2Stroke}" stroke-width="14" opacity="${t.id === "dark" ? "0.6" : "0.45"}" />

    <!-- Section Header Bar -->
    <circle cx="28" cy="29" r="3.2" fill="${t.torch}" filter="url(#${p}-torch-glow)" />
    <text x="39" y="32.5" font-family="${MONO_FONT}" font-size="10.5" font-weight="600" letter-spacing="1.6" fill="${t.fgPrimary}">01 // INTERACTIVE PROJECT DECK</text>
    <text x="878" y="32.5" text-anchor="end" font-family="${MONO_FONT}" font-size="10" font-weight="600" letter-spacing="1.2" fill="${t.fgMuted}">BUILT END-TO-END</text>

    ${cardsSvg}
  </g>
</svg>`;
}

// ---------------------------------------------------------------------------
// 7. SVG 3: CAPABILITIES, LAB & LIVE CODE TELEMETRY (900 x 320)
// ---------------------------------------------------------------------------
function renderStackSvg(stats, t) {
  const W = 900;
  const H = 320;
  const p = `stack-${t.id}`;

  const domains = [
    {
      label: "AI SYSTEMS & AGENTS",
      y: 82,
      accent: true,
      items: ["Agentic AI", "Claude", "Antigravity", "Codex", "NLP"],
    },
    {
      label: "WEB & APPLICATION STACK",
      y: 152,
      accent: false,
      items: ["React", "Next.js", "TypeScript", "FastAPI", "Flask", "Django"],
    },
    {
      label: "DATA, INFRA & TOOLING",
      y: 222,
      accent: false,
      items: ["Python", "Java", "PostgreSQL", "Docker", "Pandas", "Git"],
    },
  ];

  const domainsSvg = domains
    .map(
      (d) => `
    <text x="40" y="${d.y}" font-family="${MONO_FONT}" font-size="9.5" font-weight="600" letter-spacing="1.2" fill="${
        d.accent ? t.torch : t.fgMuted
      }">${esc(d.label)}</text>
    ${renderPillRow(
      d.items,
      40,
      d.y + 12,
      {
        fontSize: 9.8,
        height: 27,
        padX: 8.5,
        gap: 5.5,
        charWidth: 6.0,
        rx: 8.5,
        accentIndex: d.accent ? 0 : -1,
        maxWidth: 422,
      },
      t
    )}`
    )
    .join("");

  // Live language distribution bar
  const langs = stats.languages.slice(0, 4);
  const barW = 338;
  const barX = 522;
  const barY = 98;
  const totalPct = langs.reduce((s, l) => s + l.pct, 0) || 100;
  let segX = barX;
  const langBars = langs
    .map((l, idx) => {
      const w = idx === langs.length - 1 ? Math.max(8, barX + barW - segX) : Math.max(8, Math.round((l.pct / totalPct) * barW));
      const rect = `<rect x="${segX}" y="${barY}" width="${w}" height="10" fill="${l.color}" />`;
      segX += w;
      return rect;
    })
    .join("");

  const langLegend = langs
    .map((l, idx) => {
      const col = idx % 2;
      const row = Math.floor(idx / 2);
      const lx = 522 + col * 172;
      const ly = 128 + row * 19;
      return `
      <circle cx="${lx + 4}" cy="${ly - 3.5}" r="3.5" fill="${l.color}" />
      <text x="${lx + 14}" y="${ly}" font-family="${MONO_FONT}" font-size="10" font-weight="600" fill="${t.fgPrimary}">${esc(l.name)}</text>
      <text x="${lx + 156}" y="${ly}" text-anchor="end" font-family="${MONO_FONT}" font-size="10" font-weight="600" fill="${t.fgMuted}">${l.pct.toFixed(1)}%</text>`;
    })
    .join("");

  const labRows = [
    {
      y: 174,
      dot: t.torch,
      title: "Operations Intern · Elecbits",
      sub: "ATS automation, QA & cross-team ops",
      badge: "INTERN",
    },
    {
      y: 214,
      dot: t.emerald,
      title: "Hackathons & SIH '25",
      sub: "Cash prize winner · Internal qualifier",
      badge: "WINNER",
    },
    {
      y: 254,
      dot: t.fgMuted,
      title: "Presidency Univ Tech Club",
      sub: "Competition coordinator & live host",
      badge: "HOST",
    },
  ];

  const labSvg = labRows
    .map(
      (r) => `
    <g transform="translate(520, ${r.y})">
      <rect width="342" height="33" rx="10" fill="${t.tileFill}" stroke="${t.tileBorder}" stroke-width="1" />
      <circle cx="13" cy="16.5" r="3" fill="${r.dot}" />
      <text x="24" y="14.5" font-family="${SANS_FONT}" font-size="11.5" font-weight="700" fill="${t.fgPrimary}">${esc(r.title)}</text>
      <text x="24" y="26.5" font-family="${MONO_FONT}" font-size="8.6" font-weight="600" fill="${t.fgMuted}">${esc(r.sub)}</text>
      <rect x="278" y="7" width="54" height="19" rx="6" fill="${t.pillFill}" stroke="${t.pillBorder}" stroke-width="0.9" />
      <text x="305" y="19.5" text-anchor="middle" font-family="${MONO_FONT}" font-size="8.2" font-weight="600" letter-spacing="0.6" fill="${t.pillText}">${esc(r.badge)}</text>
    </g>`
    )
    .join("");

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="Capabilities, AI Lab and Live GitHub Code Telemetry">
  <style>
    ${FONT_CSS}
    @keyframes ringSpin {
      0% { transform: rotate(0deg); }
      100% { transform: rotate(360deg); }
    }
    .ring-spin { animation: ringSpin 34s linear infinite; transform-box: fill-box; transform-origin: center; }
  </style>

  ${commonDefs(p, t, W, H, 24)}

  <defs>
    <clipPath id="${p}-langbar-clip">
      <rect x="${barX}" y="${barY}" width="${barW}" height="10" rx="5" />
    </clipPath>
  </defs>

  <rect x="0.75" y="0.75" width="${W - 1.5}" height="${H - 1.5}" rx="24" fill="${t.canvasBg}" stroke="${t.canvasBorder}" stroke-width="1.25" />

  <g clip-path="url(#${p}-canvas-clip)">
    <rect width="${W}" height="${H}" fill="url(#${p}-amb-blue)" />
    <rect width="${W}" height="${H}" fill="url(#${p}-amb-plat)" />

    <!-- Rotating Chrome Torus Behind Glass -->
    <g class="ring-spin" opacity="${t.id === "dark" ? "0.58" : "0.52"}">
      <circle cx="490" cy="70" r="88" fill="none" stroke="${t.orb2Stroke}" stroke-width="20" />
      <circle cx="490" cy="70" r="80" fill="none" stroke="${t.orb2Inner}" stroke-width="1.2" stroke-dasharray="110 210" />
    </g>

    <!-- Section Header Bar -->
    <circle cx="28" cy="29" r="3.2" fill="${t.torch}" filter="url(#${p}-torch-glow)" />
    <text x="39" y="32.5" font-family="${MONO_FONT}" font-size="10.5" font-weight="600" letter-spacing="1.6" fill="${t.fgPrimary}">02 // CAPABILITIES, LAB &amp; TELEMETRY</text>
    <text x="878" y="32.5" text-anchor="end" font-family="${MONO_FONT}" font-size="10" font-weight="600" letter-spacing="1.2" fill="${t.fgMuted}">AUTO-SYNCED VIA GITHUB API</text>

    <!-- Left Slab: Capabilities & Stack -->
    <rect x="18" y="52" width="466" height="250" rx="20" fill="url(#${p}-glass)" />
    <rect x="18" y="52" width="466" height="250" rx="20" fill="url(#${p}-dots)" />
    <rect x="18" y="52" width="466" height="250" rx="20" fill="none" stroke="${t.glassBorder}" stroke-width="1.35" />
    <rect x="42" y="52.6" width="150" height="1.2" rx="1" fill="${t.glassInnerTop}" opacity="0.5" />

    ${domainsSvg}

    <!-- Right Slab: Live Languages & Lab Proof -->
    <rect x="500" y="52" width="382" height="250" rx="20" fill="url(#${p}-glass)" />
    <rect x="500" y="52" width="382" height="250" rx="20" fill="url(#${p}-dots)" />
    <rect x="500" y="52" width="382" height="250" rx="20" fill="none" stroke="${t.glassBorder}" stroke-width="1.35" />
    <rect x="524" y="52.6" width="140" height="1.2" rx="1" fill="${t.glassInnerTop}" opacity="0.5" />

    <text x="522" y="82" font-family="${MONO_FONT}" font-size="9.5" font-weight="600" letter-spacing="1.2" fill="${t.fgMuted}">CODE MIX · PUBLIC REPOS</text>
    <text x="860" y="82" text-anchor="end" font-family="${MONO_FONT}" font-size="9.5" font-weight="600" fill="${t.torch}">${stats.publicRepos} REPOS · ${stats.totalStars}★</text>

    <rect x="${barX}" y="${barY}" width="${barW}" height="10" rx="5" fill="${t.cellEmpty}" />
    <g clip-path="url(#${p}-langbar-clip)">
      ${langBars}
    </g>

    ${langLegend}

    <line x1="520" y1="161" x2="862" y2="161" stroke="${t.divider}" stroke-width="1" />

    ${labSvg}
  </g>
</svg>`;
}

// ---------------------------------------------------------------------------
// 8. SVG 4: LET'S BUILD FOOTER DOCK (900 x 106)
// ---------------------------------------------------------------------------
function renderFooterSvg(stats, t) {
  const W = 900;
  const H = 106;
  const p = `foot-${t.id}`;

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="Hiring for AI, Product, or Software roles? Visit pingakshgaur.vercel.app">
  <style>
    ${FONT_CSS}
    @keyframes sheenFoot {
      0%, 100% { transform: translateX(-60px); opacity: 0.35; }
      50% { transform: translateX(180px); opacity: 0.9; }
    }
    .sheen-f { animation: sheenFoot 8s ease-in-out infinite; }
  </style>

  ${commonDefs(p, t, W, H, 22)}

  <rect x="0.75" y="0.75" width="${W - 1.5}" height="${H - 1.5}" rx="22" fill="${t.canvasBg}" stroke="${t.canvasBorder}" stroke-width="1.25" />

  <g clip-path="url(#${p}-canvas-clip)">
    <rect width="${W}" height="${H}" fill="url(#${p}-amb-blue)" />
    <rect width="${W}" height="${H}" fill="url(#${p}-amb-plat)" />

    <circle cx="852" cy="84" r="46" fill="url(#${p}-orb-4)" opacity="${t.id === "dark" ? "0.62" : "0.36"}" />

    <rect x="14" y="14" width="872" height="78" rx="18" fill="url(#${p}-glass)" />
    <rect x="14" y="14" width="872" height="78" rx="18" fill="url(#${p}-dots)" />
    <rect x="14" y="14" width="872" height="78" rx="18" fill="none" stroke="${t.glassBorder}" stroke-width="1.35" />
    <rect class="sheen-f" x="90" y="14" width="200" height="1.8" rx="1" fill="url(#${p}-specular)" />

    ${renderPgMonogram(34, 34, 38, t)}

    <text x="86" y="49" font-family="${DISPLAY_FONT}" font-size="14.2" font-weight="800" letter-spacing="0.1" fill="${t.fgPrimary}">HIRING FOR AI, PRODUCT OR SWE ROLES?</text>
    <text x="86" y="68" font-family="${MONO_FONT}" font-size="10.5" font-weight="600" letter-spacing="0.6" fill="${t.fgMuted}">pingakshgaur@gmail.com  ·  Bengaluru, IN  ·  Synced ${esc(stats.updatedDate)}</text>

    <!-- Portfolio CTA Pill -->
    <g transform="translate(650, 34)">
      <rect width="214" height="38" rx="12" fill="${t.torchFill}" stroke="${t.torchBorder}" stroke-width="1.2" />
      <text x="16" y="23" font-family="${MONO_FONT}" font-size="12" font-weight="600" fill="${t.fgPrimary}">pingakshgaur.vercel.app</text>
      <text x="196" y="23" text-anchor="end" font-family="${SANS_FONT}" font-size="15" font-weight="700" fill="${t.torch}">↗</text>
    </g>
  </g>
</svg>`;
}

// ---------------------------------------------------------------------------
// 9. Main Execution
// ---------------------------------------------------------------------------
async function main() {
  fs.mkdirSync(ASSETS_DIR, { recursive: true });
  const stats = await fetchGitHubStats();
  console.log(
    `Fetched @${stats.login}: ${stats.totalContributions} contributions (1Y), ${stats.activeDays} active days, best day ${stats.bestDayCount} (${stats.bestDayLabel}), ${stats.publicRepos} public repos.`
  );

  for (const mode of ["dark", "light"]) {
    const theme = THEMES[mode];
    fs.writeFileSync(path.join(ASSETS_DIR, `hero-${mode}.svg`), renderHeroSvg(stats, theme), "utf8");
    fs.writeFileSync(path.join(ASSETS_DIR, `projects-${mode}.svg`), renderProjectsSvg(theme), "utf8");
    fs.writeFileSync(path.join(ASSETS_DIR, `stack-${mode}.svg`), renderStackSvg(stats, theme), "utf8");
    fs.writeFileSync(path.join(ASSETS_DIR, `footer-${mode}.svg`), renderFooterSvg(stats, theme), "utf8");
  }

  console.log("Generated 8 Liquid Glass dark/light SVGs in assets/.");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
