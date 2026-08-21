# Iteration 1 digest — 2026-08-21 23:55 CET — build jjrZVJcYhS5wgT9wuysOV

## Build delta
- Baseline drill-old-build (85 routes) -> live jjrZVJcYhS5wgT9wuysOV (87 routes): +2/-0/~0.
- Added page routes: `/minigame`, `/welcome`; 2 chunks mined.

## Discoveries & verification (~6 requests, under caps; no secrets committed)
- `minigame` chunk mines 11 API endpoints under `/6/buckler/api/minigame/*` — first confirmed non-`_next/data` routes, buildId-independent: status, user, cleaning, cure, eggs, serving, training, encyclopedia/list, encyclopedia/nfb, exchange/list, exchange/start.
- Confirmed: GET `api/minigame/status` and `api/minigame/exchange/list` -> HTTP 200 `{"data":{"event":"user_not_found","stamp":false}}`.
- Observed: `api/minigame/user` -> HTTP 504 (transient); `api/minigame/encyclopedia/list` -> HTTP 404 HTML (likely needs params).
- Unverified by design: write/action-shaped endpoints (cleaning, cure, eggs, serving, training, exchange/start) left untouched per read-only guardrail; `encyclopedia/nfb` probe timed out once.
- Mined asset manifests: `/img/asset.json`, `/img/bg_asset.json`, `/img/stage_asset.json`, etc. under the minigame asset root.
- `/welcome`: already documented as locale-shell page-data route; no new data.

## Docs updated
- docs/endpoints.md: new "Minigame API routes" section with confidence labels.
- docs/schemas.md: minigame `{data:{event,...}}` envelope.
- docs/errors-and-versioning.md: non-page-data route failure modes + buildId independence note.
- research/STATE.md: iteration 1 entry appended. Baseline adopted -> monitor STATUS: IN_SYNC.

## Pushed
- cd1ed7b chore: document new loop harness invocation in RALPH.md
- 20d0885 docs: discover and verify /6/buckler/api/minigame endpoints; adopt iteration 1 baseline
- Range pushed to origin/main: 098bfcf..20d0885
