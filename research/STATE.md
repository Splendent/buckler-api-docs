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
