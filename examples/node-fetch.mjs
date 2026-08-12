#!/usr/bin/env node

/**
 * Minimal read-only Buckler page-data example for Node.js 20+.
 *
 * Uses the caller's own environment. It does not sign in, persist responses,
 * print cookies, or make any request until explicitly run.
 */

const ORIGIN = "https://www.streetfighter.com";
const locale = process.env.BUCKLER_LOCALE || "en";
const authCookie = process.env.BUCKLER_AUTH_COOKIE || "";
const userAgent =
  process.env.BUCKLER_USER_AGENT ||
  "BucklerDocsExample/0.1 (unofficial; low-volume educational client)";
const shortId = process.argv[2] || process.env.BUCKLER_SHORT_ID;

if (!/^[a-z0-9-]+$/i.test(locale)) {
  throw new Error("BUCKLER_LOCALE contains unsupported characters");
}
if (!authCookie || /REDACTED|replace|example/i.test(authCookie)) {
  throw new Error("Set BUCKLER_AUTH_COOKIE to your own current Buckler session cookie");
}
if (!shortId || !/^\d{6,12}$/.test(shortId)) {
  throw new Error("Pass a fictional-format/example numeric CFN short ID: node examples/node-fetch.mjs 1000000001");
}

function requestHeaders(accept) {
  return {
    Accept: accept,
    "Accept-Language": `${locale},en;q=0.8`,
    Cookie: authCookie,
    Referer: `${ORIGIN}/6/buckler/${locale}/`,
    "User-Agent": userAgent,
  };
}

async function fetchWithTimeout(url, accept) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 20_000);
  try {
    return await fetch(url, {
      headers: requestHeaders(accept),
      redirect: "follow",
      signal: controller.signal,
    });
  } finally {
    clearTimeout(timeout);
  }
}

async function discoverBuildId() {
  const response = await fetchWithTimeout(
    `${ORIGIN}/6/buckler/${locale}`,
    "text/html,application/xhtml+xml",
  );
  if (!response.ok) {
    throw new Error(`Build discovery failed with HTTP ${response.status}`);
  }

  const html = await response.text();
  const match = html.match(
    /<script[^>]*\bid=["']__NEXT_DATA__["'][^>]*>([\s\S]*?)<\/script>/i,
  );
  if (!match) {
    throw new Error("Buckler HTML did not contain __NEXT_DATA__; the frontend may have changed");
  }

  let nextData;
  try {
    nextData = JSON.parse(match[1]);
  } catch {
    throw new Error("Buckler __NEXT_DATA__ was not valid JSON");
  }
  if (typeof nextData.buildId !== "string" || !nextData.buildId) {
    throw new Error("Buckler __NEXT_DATA__ did not contain a buildId");
  }
  return nextData.buildId;
}

function dataUrl(buildId, relativePath, params = {}) {
  const url = new URL(
    `/6/buckler/_next/data/${encodeURIComponent(buildId)}/${locale}/${relativePath}`,
    ORIGIN,
  );
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== null && value !== "") {
      url.searchParams.set(key, String(value));
    }
  }
  return url;
}

async function requestPageData(relativePath, params = {}) {
  let buildId = await discoverBuildId();

  for (let attempt = 0; attempt < 2; attempt += 1) {
    const response = await fetchWithTimeout(
      dataUrl(buildId, relativePath, params),
      "application/json, text/plain, */*",
    );

    // A deployment may rotate buildId. Rediscover and retry once.
    if (response.status === 404 && attempt === 0) {
      const replacement = await discoverBuildId();
      if (replacement !== buildId) {
        buildId = replacement;
        continue;
      }
    }

    if (response.status === 401 || response.status === 403) {
      throw new Error(`Session rejected with HTTP ${response.status}`);
    }
    if (response.status === 429) {
      throw new Error("Rate limited (HTTP 429); stop and retry much later");
    }
    if (!response.ok) {
      throw new Error(`Buckler returned HTTP ${response.status}`);
    }

    const contentType = response.headers.get("content-type") || "";
    if (!contentType.toLowerCase().includes("json")) {
      throw new Error("Expected JSON but received another content type (possibly login HTML)");
    }

    const body = await response.json();
    const embedded = body?.pageProps?.common?.statusCode;
    if (Number.isInteger(embedded) && embedded >= 400) {
      throw new Error(`Buckler returned embedded page status ${embedded}`);
    }
    return body;
  }

  throw new Error("The route remained unavailable after one buildId refresh");
}

const result = await requestPageData(`profile/${shortId}/play.json`);
const props = result?.pageProps;
if (!props?.play || !props?.fighter_banner_info) {
  throw new Error("Response did not have the expected play-profile shape");
}

// Print a minimized summary, never the session or complete user payload.
console.log(
  JSON.stringify(
    {
      fighterId: props.fighter_banner_info.personal_info?.fighter_id ?? null,
      shortId: props.fighter_banner_info.personal_info?.short_id ?? null,
      currentSeasonId: props.play.current_season_id ?? null,
      charactersWithLeagueData: props.play.character_league_infos?.length ?? 0,
      battleStatsPresent: Boolean(props.play.battle_stats),
    },
    null,
    2,
  ),
);
