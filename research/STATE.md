# Buckler Ralph loop — iteration log

Loop harness: Hermes cron job `buckler-ralph-loop` (every 30m, monitor-gated).
Protocol: see `RALPH.md`. Baseline: `research/state.json`.

## Iteration 2026-08-21 23:25 CET — build jjrZVJcYhS5wgT9wuysOV
- Setup: loop initialized. Baseline seeded: buildId=jjrZVJcYhS5wgT9wuysOV, manifest=98f22f0972d5, 87 routes.
- Drill (simulated deploy): detector caught +3 routes (`/minigame`, `/reward/kudos`, `/welcome`), mined their chunks successfully.
- Carried-over gaps vs docs/endpoints.md (from 2026-07 research): `reward/kudos`, `minigame`, `welcome`, `information/detail/[slug]`, `battle_change/[version]/[character_id]`, `profile/auth`, `club/myclub` data routes not yet verified or documented.
- Next: next real Capcom deploy triggers first live iteration; verify those 7 candidates opportunistically then too (or on any manual wake).

## Iteration 0b 2026-08-21 23:50 CET — build jjrZVJcYhS5wgT9wuysOV (manual probe, no deploy)
- Probed 7 known-but-undocumented data routes with authenticated GETs.
- Confirmed 200 + embedded success: `minigame.json`, `club/myclub.json` (pageProps `common`).
- Locale shells (no page data): `welcome.json`, `profile/auth.json`, `reward/kudos.json`.
- 404 on synthetic slugs: `information/detail/{slug}.json`, `battle_change/{version}/character/{id}.json` — need real values; queued for next deploy wake.
- Docs updated (endpoints.md). Pushed: docs pass for iteration 0.

## Iteration 1 2026-08-21 23:55 CET — build jjrZVJcYhS5wgT9wuysOV (drill baseline -> live)
- Deploy: +2/-0/~0 routes (`/minigame`, `/welcome`); 2 chunks mined.
- Found: `minigame` chunk exposes a family of real API endpoints under `/6/buckler/api/minigame/*` (status, user, cleaning, cure, eggs, serving, training, encyclopedia/list, encyclopedia/nfb, exchange/list, exchange/start) — first confirmed non-`_next/data` routes; buildId-independent.
- Verified: GET `api/minigame/status` and `api/minigame/exchange/list` -> HTTP 200 `{"data":{"event":"user_not_found",...}}` (Confirmed); `api/minigame/user` -> 504 transient; `api/minigame/encyclopedia/list` -> 404 HTML (needs params). Write-shaped endpoints left untouched per read-only guardrail. ~6 requests total, well under cap.
- Docs updated: endpoints.md (new Minigame API section), schemas.md (minigame envelope), errors-and-versioning.md (non-page-data failure modes).
- Baseline adopted: monitor STATUS IN_SYNC.


## Iteration 2 2026-08-22 (manual exhaustive pass) — build jjrZVJcYhS5wgT9wuysOV
- Deploy: none (IN_SYNC at gate; manual wake per exhaustive-coverage mandate).
- Probed ~100 rate-limited authenticated GETs (≥700ms apart; two 403/429 stop-hit on auth pages, resumed after backoff).
- Found: club/[clubid], information/{category}/{page}, information/detail/{slug} (real slugs), artcontest3(+vote), avatarcontest_3rdanniv(+vote), _health-check, battle_change version/character matrix (21 versions, 30 fighters), full ranking filter enums (league_rank 0-36, character_group, character_id×32 incl. yasmine, crossplay, corresponding_user, home_category_id, stage, target_month), club search params, fighterslist/search full enum keys.
- Verified: battlelog pagination cap re-confirmed (10 pages, p11==p10); ranking beyond-total_page echoes current_page with empty list; setting/base+profile now redirect shells (regression vs July survey); minigame API 403 AuthError off-context (blocker documented with client-chunk evidence: no auth header, cookie-context-bound).
- Unverified/blocked: stats chart JSON source (2 passes); minigame api/* (origin-bound auth); auth/relogin* + withdrawal (403); write endpoints (guardrail).
- Docs: endpoints.md (+Unmapped hints, +battle_change/contests/auth sections, +ranking enums), schemas.md (+adjust, +information, minigame revision), research/COVERAGE-FINAL.md (all 87 routes mapped).
- Pushed: docs+research pass for iteration 2.

## Iteration 2b 2026-08-22 (deep-dive follow-up) — build jjrVJcYhS5wgT9wuysOV unchanged
- Found: stats chart data API family `/6/buckler/api/{locale}/stats/{dia|dia_master|usagerate|usagerate_master}/{YYYYMM}` — resolves the two-pass "stats dead end". Confirmed 200 JSON for all four variants (202607, 202506); current month 403 until published; `ja` locale 404s.
- Schemas documented in endpoints.md (diaData matchup matrix + usagerateData with previous_rate deltas). ~5MB per dia payload.
- Docs updated; monitor stays IN_SYNC (no deploy; API family is build-independent like api/minigame).
