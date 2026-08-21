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

