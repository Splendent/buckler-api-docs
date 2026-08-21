#!/usr/bin/env node
/**
 * Adopt the newest observed live build (research/latest-live.json) as the
 * committed baseline (research/state.json). Run AFTER an iteration has
 * documented its findings, so the monitor goes back to IN_SYNC.
 */
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.join(__dirname, "..");
const STATE_FILE = path.join(ROOT, "research", "state.json");
const LIVE_FILE = path.join(ROOT, "research", "latest-live.json");

const live = JSON.parse(fs.readFileSync(LIVE_FILE, "utf8"));
fs.writeFileSync(STATE_FILE, JSON.stringify({
  buildId: live.buildId,
  manifestHash: live.manifestHash,
  routes: live.routes,
  routeChunks: live.routeChunks,
  adoptedAt: new Date().toISOString(),
}, null, 2));
console.log(`Adopted baseline: buildId=${live.buildId} manifest=${live.manifestHash} routes=${live.routes.length}`);
