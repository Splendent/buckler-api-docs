---
name: "Buckler API discovery loop"
max_iterations: 100000
inter_iteration_delay: 1800
completion_promise: "MISSION_COMPLETE"
completion_gate: required
stop_on_error: false
required_outputs:
  - "research/STATE.md"
guardrails:
  protected_files:
    - ".env*"
    - "**/*.cookie"
    - "secrets*"
  rules:
    - "Never print, log, or commit session cookie values, account IDs, or personal data."
    - "Max 120 requests to streetfighter.com per iteration; >=600ms between requests; stop after two consecutive 403/429."
    - "Read-only research: no login flows, no writes to Capcom services, no replay downloads."
    - "Commit docs/scripts only; never commit raw captured payloads containing real account data."
---

# Task Description

Persistent surveillance and expansion of community knowledge of the undocumented
Street Fighter 6 **Buckler's Boot Camp** web data routes (Next.js `_next/data`),
documented in this repository (`docs/`). The loop runs indefinitely: every
iteration checks whether Capcom redeployed the site; when it did, discover
new/changed routes, mine the client JS for undiscovered endpoints, query
parameters, and enums (including features never wired into the website UI),
verify them against the live service, and fold results into the docs.

This file follows the pi-ralph-loops task format. On this server the loop
harness is `~/.hermes/scripts/buckler-ralph-iter.sh`, invoked back-to-back by
a no-agent Hermes cron tick (~every 10m, flock-guarded against overlap):
each invocation first runs the cheap build gate (`scripts/ralph-monitor.mjs`);
an unchanged build means the iteration returns immediately (the "inter-
iteration delay"), and a changed manifest wakes exactly one FRESH
`hermes chat -q` session that performs the protocol below, re-baselines so
the gate goes quiet, and ends by writing `research/DIGEST-latest.md`.

## Iteration protocol (on every wake-up)

1. Run the Commands below to load context.
2. `node scripts/ralph-monitor.mjs` — confirm `STATUS: DRIFTED`.
   If `IN_SYNC`, something woke you spuriously: do nothing, reply `IN_SYNC, no action`.
   If `MONITOR_OFFLINE`, reply and stop (do not adopt, do not edit docs).
3. `node scripts/ralph-discover.mjs` — diffs live build vs `research/state.json`,
   mines changed page chunks, writes `research/findings/<ts>.json`, prints a
   digest of added/removed/changed routes and mined literals.
4. Analyze `research/findings/<latest>.json`:
   - Map mined literals to probable data routes
     (`/6/buckler/_next/data/{buildId}/en/{route}.json`) and query params.
   - Look specifically for routes/pages absent from `docs/endpoints.md`, and
     for UI-unlinked features (old event pages, minigames, contests, rewards).
5. Verify candidates with authenticated GETs (rate-limited, see guardrails):

   ```bash
   COOKIE=$(tr -d '\r\n' < "$BUCKLER_COOKIE_FILE")
   # BUCKLER_COOKIE_FILE is provided by the loop operator environment;
   # see docs/authentication.md for how sessions are obtained.
   BID=$(node -pe 'JSON.parse(require("fs").readFileSync("research/state.json")).buildId')
   curl -s -o /tmp/probe.json -w "%{http_code}\n" \
     -A "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:152.0) Gecko/20100101 Firefox/152.0" \
     -H "Cookie: $COOKIE" \
     -H "Referer: https://www.streetfighter.com/6/buckler/en/" \
     "https://www.streetfighter.com/6/buckler/_next/data/$BID/en/<route>.json"
   ```

   Classify: HTTP 200 with usable `pageProps` -> **Confirmed**; 200 with
   embedded `statusCode >= 400` -> note the code; 404 -> buildId stale, re-fetch
   from homepage; empty shell (`pageProps` ~= `{__lang}`) -> dead route, move to
   the dead list. NEVER echo the cookie or paste raw payloads with real account
   data into the repo — abbreviate/fictionalize examples.
6. Update docs (follow existing table formats and confidence labels in README):
   - `docs/endpoints.md` — new rows, changed notes, dead-route moves.
   - `docs/schemas.md` — notable new payload shapes.
   - `docs/errors-and-versioning.md` — new failure modes/build behavior.
7. Append an iteration entry to `research/STATE.md` (format below).
8. Adopt the baseline so the monitor returns to IN_SYNC:
   `node scripts/ralph-adopt.mjs`
9. `git pull --rebase origin main`, then review `git diff` for
   secrets/personal data, commit with conventional messages (split docs vs
   chore) and `git push origin main`.

## Acceptance Criteria

- [ ] End of iteration: `node scripts/ralph-monitor.mjs` prints `STATUS: IN_SYNC`
- [ ] Every added/changed route from the deploy has a docs entry or an explicit Unverified note
- [ ] Verified discoveries are committed and pushed to origin/main
- [ ] `research/STATE.md` has a dated iteration entry
- [ ] No cookie values or personal data in the pushed diff

## Commands

Commands run BEFORE each iteration; output feeds the next actions.

```bash
tail -60 research/STATE.md 2>/dev/null || echo "No iterations yet"
node scripts/ralph-monitor.mjs
ls -t research/findings 2>/dev/null | head -3
```

## Completion

The loop intentionally never completes (constant surveillance). Output
`MISSION_COMPLETE` only if the repository is archived/removed or Matár ends
the loop.

## How to report progress

After each iteration, append to `research/STATE.md`:

```markdown
## Iteration YYYY-MM-DD HH:MM CET — build <buildId>
- Deploy: +N/-N/~N routes
- Found: <one line per discovery>
- Verified: <endpoints confirmed with auth>
- Unverified/blocked: <reason>
- Pushed: <commit range>
```
