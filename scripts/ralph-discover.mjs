#!/usr/bin/env node
/**
 * Buckler Ralph discovery pass.
 *
 * 1. Fetch live buildId + _buildManifest.js.
 * 2. Diff routes + per-route chunk lists against research/state.json.
 * 3. Download NEW/CHANGED page chunks only (chunk filenames are content-hashed,
 *    so a changed chunk list means changed code).
 * 4. Mine string literals for data-route hints: _next/data refs, .json paths,
 *    query params, route-ish literals — including features never linked in UI.
 * 5. Write research/findings/<ts>.json and print a human digest.
 *
 * Read-only, unauthenticated (public static chunks). Rate-limited.
 */
import fs from "fs";
import path from "path";
import dns from "dns";
import { fileURLToPath } from "url";

try {
  dns.setDefaultResultOrder("ipv4first");
} catch {}

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.join(__dirname, "..");
const STATE_FILE = path.join(ROOT, "research", "state.json");
const FINDINGS_DIR = path.join(ROOT, "research", "findings");

const BASE = "https://www.streetfighter.com";
const CHUNK_BASE = `${BASE}/6/buckler/_next`;
const UA =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:152.0) Gecko/20100101 Firefox/152.0";
const HEADERS = {
  "User-Agent": UA,
  Accept: "*/*",
  "Accept-Language": enUS(),
  Referer: `${BASE}/6/buckler/en/`,
};
function enUS() {
  return "en-US,en;q=0.9";
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function fetchText(url, timeoutMs = 30000, retries = 2) {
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
      if (attempt < retries) await sleep(1500);
    }
  }
  throw lastErr;
}

function parseManifest(js) {
  const routes = {};
  const re = /"(\/[^"]+?)":\[([^\]]*)\]/g;
  let m;
  while ((m = re.exec(js)) !== null) {
    routes[m[1]] = [...m[2].matchAll(/"([^"]+)"/g)].map((x) => x[1]);
  }
  return routes;
}

function mineChunk(js) {
  const literals = new Set();
  const push = (s) => {
    if (s && s.length <= 120) literals.add(s);
  };
  // _next/data references (direct data-route hits)
  for (const m of js.matchAll(/_next\/data\/[^"'`\\ ]{4,80}/g)) push(m[0]);
  // .json path literals
  for (const m of js.matchAll(/"([^"'\s]{1,100}?\.json)"/g)) push(m[1]);
  // query params in strings and template heads: ?key= or ?key=${...}
  for (const m of js.matchAll(/\?([a-z][a-z0-9_]{1,30})=/g)) push("?" + m[1]);
  // route-ish literals starting with /
  for (const m of js.matchAll(/"(\/[a-z0-9_\-/.[\]]{2,60})"/g)) push(m[1]);
  return [...literals];
}

function classifyLiterals(lits) {
  const dataRefs = [];
  const jsonPaths = [];
  const queryParams = new Set();
  const routeish = new Set();
  for (const l of lits) {
    if (l.startsWith("_next/data/")) dataRefs.push(l);
    else if (l.endsWith(".json")) jsonPaths.push(l);
    else if (l.startsWith("?")) queryParams.add(l.slice(1));
    else if (l.startsWith("/")) routeish.add(l);
  }
  return {
    dataRefs: [...new Set(dataRefs)].sort(),
    jsonPaths: [...new Set(jsonPaths)].sort(),
    queryParams: [...queryParams].sort(),
    routeish: [...routeish].sort(),
  };
}

async function main() {
  const state = JSON.parse(fs.readFileSync(STATE_FILE, "utf8"));
  const oldRoutes = new Set(state.routes);
  const oldChunks = state.routeChunks || {};

  const html = await fetchText(`${BASE}/6/buckler/en`);
  const buildId = html.match(/"buildId":"([^"]+)"/)?.[1];
  if (!buildId) throw new Error("buildId not found");
  const js = await fetchText(`${CHUNK_BASE}/static/${buildId}/_buildManifest.js`);
  const live = parseManifest(js);

  const added = [];
  const removed = [];
  const changed = []; // route exists in both but chunk list differs
  const allNewChunks = new Set();

  for (const [route, chunks] of Object.entries(live)) {
    const pageChunks = chunks.filter((c) => c.startsWith("static/chunks/pages/"));
    const prev = oldChunks[route];
    if (!oldRoutes.has(route)) {
      added.push({ route, chunks: pageChunks });
      pageChunks.forEach((c) => allNewChunks.add(c));
    } else if (JSON.stringify(prev) !== JSON.stringify(chunks)) {
      const newOnes = chunks.filter((c) => !(prev || []).includes(c));
      changed.push({ route, newChunks: newOnes.filter((c) => c.startsWith("static/chunks/pages/")) });
      newOnes.forEach((c) => {
        if (c.startsWith("static/chunks/pages/")) allNewChunks.add(c);
      });
    }
  }
  for (const route of state.routes) if (!live[route]) removed.push(route);

  // Shared chunks referenced by changed routes are content-hashed; only fetch
  // page-level chunks we haven't seen in the baseline at all.
  const baselineChunkSet = new Set(Object.values(oldChunks).flat());
  const toFetch = [...allNewChunks].filter((c) => !baselineChunkSet.has(c)).slice(0, 60);

  const mined = {};
  let fetched = 0;
  for (const chunk of toFetch) {
    try {
      const text = await fetchText(`${CHUNK_BASE}/${chunk}`);
      mined[chunk] = mineChunk(text);
      fetched++;
    } catch (e) {
      mined[chunk] = { error: String(e.message || e) };
    }
    await sleep(650);
  }

  // Aggregate literals per route (a chunk can serve several routes)
  const perRoute = {};
  for (const route of Object.keys(live)) {
    const chunks = (live[route] || []).filter((c) => mined[c]);
    if (!chunks.length) continue;
    const flat = chunks.flatMap((c) => (Array.isArray(mined[c]) ? mined[c] : []));
    if (flat.length) perRoute[route] = classifyLiterals(flat);
  }

  const ts = new Date().toISOString().replace(/[:.]/g, "-");
  const findings = {
    observedAt: new Date().toISOString(),
    buildId,
    baselineBuildId: state.buildId,
    summary: {
      routesLive: Object.keys(live).length,
      routesBaseline: state.routes.length,
      added: added.map((a) => a.route),
      removed,
      changedRoutes: changed.map((c) => c.route),
      chunksMined: fetched,
    },
    addedDetail: added,
    changedDetail: changed,
    minedPerRoute: perRoute,
  };
  fs.mkdirSync(FINDINGS_DIR, { recursive: true });
  const outFile = path.join(FINDINGS_DIR, `${ts}.json`);
  fs.writeFileSync(outFile, JSON.stringify(findings, null, 2));

  // Digest
  console.log(`build ${state.buildId} -> ${buildId}`);
  console.log(`routes: ${state.routes.length} -> ${Object.keys(live).length} | +${added.length} -${removed.length} ~${changed.length} | chunks mined: ${fetched}`);
  if (added.length) console.log("ADDED ROUTES:\n" + added.map((a) => `  + ${a.route}`).join("\n"));
  if (removed.length) console.log("REMOVED ROUTES:\n" + removed.map((r) => `  - ${r}`).join("\n"));
  if (changed.length) console.log("CHANGED ROUTES:\n" + changed.map((c) => `  ~ ${c.route}`).join("\n"));
  // High-signal literals across all mined chunks
  const agg = classifyLiterals(Object.values(mined).flatMap((v) => (Array.isArray(v) ? v : [])));
  if (agg.jsonPaths.length) console.log("MINED .json paths:\n" + agg.jsonPaths.map((s) => `  ${s}`).join("\n"));
  if (agg.queryParams.length) console.log("MINED query params:\n" + agg.queryParams.map((s) => `  ${s}`).join("\n"));
  if (agg.dataRefs.length) console.log("MINED _next/data refs:\n" + agg.dataRefs.slice(0, 30).map((s) => `  ${s}`).join("\n"));
  console.log(`findings: ${outFile}`);
}

main().catch((e) => {
  console.error("DISCOVER_FAILED:", e.message);
  process.exit(1);
});
