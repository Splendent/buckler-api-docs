#!/usr/bin/env node
/**
 * Buckler Ralph-loop monitor.
 *
 * Cheap, STABLE-output deploy detector for the cron watchdog:
 * - Fetches the Buckler homepage -> Next.js buildId, then _buildManifest.js.
 * - Hashes the manifest and counts routes.
 * - Compares against the committed baseline research/state.json.
 * - Identical builds print identical bytes, so the cron hash-suppression
 *   stays silent (zero tokens) between Capcom deploys.
 * - Network errors print a constant string so outages don't flap alerts.
 *
 * Usage:
 *   node scripts/ralph-monitor.mjs            # check only, prints status block
 *   node scripts/ralph-monitor.mjs --seed     # first run: write baseline state
 *
 * Never prints cookie material. Read-only against Capcom (2 GETs).
 */
import fs from "fs";
import path from "path";
import crypto from "crypto";
import dns from "dns";
import { fileURLToPath } from "url";

try {
  dns.setDefaultResultOrder("ipv4first");
} catch {}

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.join(__dirname, "..");
const STATE_FILE = path.join(ROOT, "research", "state.json");
const LIVE_FILE = path.join(ROOT, "research", "latest-live.json");

const BASE = "https://www.streetfighter.com";
const UA =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:152.0) Gecko/20100101 Firefox/152.0";
const HEADERS = {
  "User-Agent": UA,
  Accept: "*/*",
  "Accept-Language": "en-US,en;q=0.9",
  Referer: `${BASE}/6/buckler/en/`,
};

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function fetchText(url, timeoutMs = 25000, retries = 2) {
  let lastErr;
  for (let attempt = 1; attempt <= retries; attempt++) {
    const c = new AbortController();
    const t = setTimeout(() => c.abort(), timeoutMs);
    try {
      const res = await fetch(url, { headers: HEADERS, signal: c.signal });
      const text = await res.text();
      clearTimeout(t);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return text;
    } catch (e) {
      lastErr = e;
      clearTimeout(t);
      if (attempt < retries) await sleep(1200);
    }
  }
  throw lastErr;
}

function parseManifest(js) {
  const routes = {};
  const re = /"(\/[^"]+?)":\[([^\]]*)\]/g;
  let m;
  while ((m = re.exec(js)) !== null) {
    const chunks = [...m[2].matchAll(/"([^"]+)"/g)].map((x) => x[1]);
    routes[m[1]] = chunks;
  }
  return routes;
}

async function fetchLive() {
  const html = await fetchText(`${BASE}/6/buckler/en`);
  const bidMatch = html.match(/"buildId":"([^"]+)"/);
  if (!bidMatch) throw new Error("buildId not found in homepage HTML");
  const buildId = bidMatch[1];
  const js = await fetchText(
    `${BASE}/6/buckler/_next/static/${buildId}/_buildManifest.js`
  );
  const manifestHash = crypto.createHash("sha256").update(js).digest("hex").slice(0, 12);
  const routeChunks = parseManifest(js);
  const routes = Object.keys(routeChunks).sort();
  return { buildId, manifestHash, routes, routeChunks };
}

function summarize(live, state) {
  const fmt = (s) =>
    s ? `buildId=${s.buildId} manifest=${s.manifestHash} routes=${s.routes.length}` : "none";
  console.log(`LIVE:     ${fmt(live)}`);
  console.log(`BASELINE: ${fmt(state)}`);
  if (!state) {
    console.log("STATUS: BASELINE_MISSING");
    return;
  }
  const drifted =
    live.buildId !== state.buildId ||
    live.manifestHash !== state.manifestHash ||
    live.routes.length !== state.routes.length;
  console.log(drifted ? "STATUS: DRIFTED" : "STATUS: IN_SYNC");
}

async function main() {
  const seed = process.argv.includes("--seed");
  let state = null;
  try {
    state = JSON.parse(fs.readFileSync(STATE_FILE, "utf8"));
  } catch {}
  let live = null;
  try {
    live = await fetchLive();
    // Persist the freshest observation for ralph-discover/adopt regardless of seed.
    fs.mkdirSync(path.dirname(LIVE_FILE), { recursive: true });
    fs.writeFileSync(LIVE_FILE, JSON.stringify({ observedAt: new Date().toISOString(), ...live }, null, 2));
  } catch (e) {
    // Stable offline marker: identical bytes across consecutive failures.
    console.log("LIVE:     unreachable");
    console.log(`BASELINE: ${state ? `buildId=${state.buildId} manifest=${state.manifestHash} routes=${state.routes.length}` : "none"}`);
    console.log("STATUS: MONITOR_OFFLINE");
    process.exit(0);
  }
  summarize(
    { buildId: live.buildId, manifestHash: live.manifestHash, routes: live.routes },
    state
  );
  if (seed && !state) {
    fs.writeFileSync(STATE_FILE, JSON.stringify({
      buildId: live.buildId,
      manifestHash: live.manifestHash,
      routes: live.routes,
      routeChunks: live.routeChunks,
      adoptedAt: new Date().toISOString(),
    }, null, 2));
    console.log("SEEDED: baseline written to research/state.json");
  }
}

main();
