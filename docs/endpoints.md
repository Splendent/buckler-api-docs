# Endpoint reference

All routes below were **Confirmed** in the 2026 research pass unless a note says otherwise. They are Next.js page-data GET routes, not REST resources:

```text
GET /6/buckler/_next/data/{buildId}/{locale}/{relativePath}
```

Most require authentication. Response data is nested under `pageProps`. Treat every field as optional and see [schemas](schemas.md).

## Coverage notice

This list contains routes confirmed during the documented 2026 research pass; it is not proof that Buckler has no other endpoints. Additional routes may be undiscovered, dynamically requested only by unobserved frontend features, restricted to particular account states or locales, temporary, or introduced by later deployments. Therefore:

- absence from this page means **not currently documented**, not **confirmed nonexistent**;
- routes labeled non-useful or unverified describe only the observed deployment and request context;
- new findings should be captured from normal, authorized frontend use, reproduced carefully, dated, and assigned a confidence label;
- path brute-forcing, access-control bypasses, and publication of credentials or private user payloads are outside this project's scope.

## Fighter search and lists

| Relative path | Primary `pageProps` data | Notes |
| --- | --- | --- |
| `fighterslist/search.json` | `character_id`, filter and tag metadata | Search form metadata, not results. |
| `fighterslist/search/result.json` | `fighter_banner_list`, `search_params`, `page` | Search by display name or numeric CFN ID. |
| `fighterslist/friend.json` | `friend_list`, `page` | Authenticated account's friends. |
| `fighterslist/follow.json` | `followed_fighter_banner_list`, `page` | Authenticated account's followed players. |
| `fighterslist/mvp.json` | `mvp_fighter_list`, `page` | Battle Hub win-streak list. |
| `fighterslist/winning.json` | `winning_fighter_list`, `page` | May be empty. |
| `fighterslist/block.json` | `block_list`, `page` | Authenticated account's block list. |
| `fighterslist/application.json` | `friend_request_list`, `page` | Outgoing friend requests. |
| `fighterslist/receivedrequest.json` | `received_friend_request_list`, `page` | Incoming friend requests. |

Search parameters:

| Parameter | Status | Meaning |
| --- | --- | --- |
| `fighter_id` | Confirmed | Display-name substring. Use either this or `short_id`. |
| `short_id` | Confirmed | Numeric CFN ID. Use either this or `fighter_id`. |
| `page` | Confirmed | 1-based page. |
| `order_type=last_play` | Observed | Matches the official UI request. |
| `order_order=0` | Observed | Sort direction used by the official UI request. |

At least one identifier is required. The verified client enforces one; using both together was not established as a supported query.

## Profiles and battle logs

Here `{sid}` is the numeric CFN short ID.

| Relative path | Primary `pageProps` data | Notes |
| --- | --- | --- |
| `profile/{sid}.json` | `fighter_banner_info`, `play` | Observed to carry the same play payload as `/play`. |
| `profile/{sid}/play.json` | `fighter_banner_info`, `play` | Core aggregate profile and statistics page. |
| `profile/{sid}/battlelog.json?page=1` | `fighter_banner_info`, `replay_list`, `current_page`, `total_page` | Recent mixed battle history. |
| `profile/{sid}/battlelog/rank.json?page=1` | same | Ranked Match filter. |
| `profile/{sid}/battlelog/casual.json?page=1` | same | Casual Match filter. |
| `profile/{sid}/battlelog/hub.json?page=1` | same | Battle Hub filter. |
| `profile/{sid}/battlelog/custom.json?page=1` | same | Custom Room filter. |
| `profile/{sid}/battlelog/tounament.json?page=1` | same | Tournament filter; the upstream spelling is intentionally `tounament`. |
| `profile/{sid}/avatar.json` | `fighter_banner_info`, `avatar` | Avatar style and room data. |
| `profile/{sid}/club.json` | `fighter_banner_info`, `joined_circle_list`, `main_circle_id` | Club/circle membership. |

Battle-log behavior:

- **Observed:** pages contain about 10 entries.
- **Confirmed in the test session:** `total_page` capped at 10, and requesting page 11 repeated page 10's replay IDs. Only roughly the latest 100 publicly exposed matches were available.
- **Confirmed:** query parameters named `battle_type`, `replay_battle_type`, and `replay_battle_type_filter` did not filter the base route in tests. Use the path variants.
- **Confirmed:** the correctly spelled `battlelog/tournament.json` returned `404` in the test session.
- **Confirmed:** per-match replay entries contain participants, characters, ranks/ratings, mode, upload time, and round-result codes.
- **Confirmed limitation:** replay entries do **not** contain detailed per-match Drive usage or habit telemetry. Fields such as `drive_impact` and `just_parry` occur in aggregate `play.battle_stats`; do not attribute them to a particular replay.

The numeric `replay_battle_type` values observed were `1` Ranked Match, `2` Casual Match, `3` Battle Hub, and `4` Custom Room.

## Rankings

| Relative path | Primary ranking block | Minimal observed parameters |
| --- | --- | --- |
| `ranking/league.json` | `league_point_ranking` | `league_rank=36&page=1` |
| `ranking/master.json` | `master_rating_ranking` | `page=1`; optional `season_type=1` or `2` |
| `ranking/point.json` | `play_point_ranking` | `page=1` |
| `ranking/arcade.json` | `arcade_score_ranking` | `page=1`; response includes `stage`, `target_month` metadata |
| `ranking/avatar.json` | `avatar_ranking` | `page=1` |

**Observed:** ranking pages contained 20 fighters. `league_rank=36` selected Master in the tested deployment. Master list items used `rating`, not `master_rating`, while nested banner data could still contain `master_rating`.

Additional observed filters include `character_filter`, string `character_id` slugs, `platform`, `user_status`, and region fields. Their combinations are fragile: a broad combination of character, platform, user-status, and region filters produced embedded `400` responses. Start with minimal parameters and add only values presented by the current page's filter metadata. Character-specific league requests were observed with `character_filter=4` and a string slug such as `ken`, but should be revalidated against the current UI.

## Clubs, information, events, and account pages

| Relative path | Primary `pageProps` data |
| --- | --- |
| `club/search.json` | search filter metadata |
| `club/search/result.json` | `circle_search_result_list` |
| `club/search/recommend.json` | `recommend` |
| `club/list.json` | `joined_circle_list` |
| `club/myclub.json` | `common` (embedded `statusCode: 200` observed 2026-08-21) |
| `club/scout.json` | `received_invite_list` |
| `club/application.json` | `join_request_list` |
| `information/all/{page}.json` | `info_list`, `current_page`, `max_page` |
| `event/schedule.json` | `mame_list`, `extreme_list`, `lucky_cabinet` |
| `battle_change.json` | `adjust` |
|| `minigame.json` | `common` (embedded `statusCode: 200` observed 2026-08-21) |
|| `welcome.json` | `common` (HTTP 200 confirmed 2026-08-21; page-specific data absent) |
|| `point/history.json` | `point`, `point_history` for the authenticated account |
| `reward/fightingpass.json` | `battle_pass_list` |
| `reward/challenge.json` | `challenge_list` |
| `reward/masterpass.json` | `master_rate_pass_list` |
| `setting/base.json` | `region`, `user_data` |
| `setting/profile.json` | profile-card fields |

Account-scoped routes can expose sensitive relationship or profile information. Prefer not to collect them unless the user-facing feature requires them.

## Minigame API routes (discovered 2026-08-21)

The `minigame` page chunk mines a family of real JSON API endpoints under `/6/buckler/api/` — these are **not** `_next/data/{buildId}` routes and do not depend on the buildId:

| Relative path | Status | Observed response |
| --- | --- | --- |
| `api/minigame/status` | Confirmed | `{"data":{"event":"user_not_found","stamp":false}}` for an account that has not started the minigame. |
| `api/minigame/exchange/list` | Confirmed | Same `user_not_found` shape. |
| `api/minigame/user` | Observed | HTTP 504 gateway timeout on first probe; retry needed. |
| `api/minigame/encyclopedia/list` | Observed | HTTP 404 HTML error page; likely needs query params (e.g. pagination) or a different base path. |
| `api/minigame/cleaning`, `cure`, `eggs`, `serving`, `training`, `exchange/start`, `encyclopedia/nfb` | Unverified | Mined from the client chunk; write/action-shaped endpoints left untouched per read-only guardrail. |

Mined literals also reference static asset manifests (`/img/asset.json`, `/img/bg_asset.json`, `/img/stage_asset.json`, etc.) under the minigame asset root.

## Known non-useful or redirecting page-data routes

These findings prevent false assumptions; they are not supported data endpoints:

- **Observed:** `stats.json`, `stats/dia*.json`, and `stats/usagerate*.json` generally returned HTTP 200 shells with only `__lang`, rather than chart data.
- **Observed:** `profile/{sid}/battlelog/avatar` redirected through Next.js metadata and was not a JSON battle log.
- **Observed (2026-08-21):** `welcome.json`, `profile/auth.json`, and `reward/kudos.json` returned HTTP 200 shells carrying only locale namespaces (`__lang`, `__namespaces`) via page-data requests; they appear to be HTML-page-only features.
- **Observed (2026-08-21):** `information/detail/{slug}.json` returned `404` for an arbitrary slug; a real slug from the news listing has not yet been tested.
- **Unverified:** the stats UI likely obtains chart data elsewhere, but no stable public JSON route was verified. This project intentionally does not speculate about it.
