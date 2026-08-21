# Coverage final — 2026-08-22 exhaustive pass (build jjrZVJcYhS5wgT9wuysOV)

Every route in `research/state.json` (87 routes) mapped to a status. Confidence labels follow the repo convention: **Confirmed** (authenticated GET, observed pageProps keys), **dead/locale-shell** (200 but no page data), **Unverified-with-exact-blocker** (cannot be confirmed and why). ~100 rate-limited authenticated requests were used across this pass; no cookies or personal data in this repo.

## Page-data routes

| Route | Status | Observed pageProps keys / note |
| --- | --- | --- |
| `/400` | dead/locale-shell | ns: common, error, profile, terms |
| `/404` | dead/locale-shell | same as /400 |
| `/500` | Unverified-with-exact-blocker | returns real HTTP 500 by design |
| `/_error` | Unverified-with-exact-blocker | Next.js internal error route; no meaningful data by design |
| `/_health-check` | Confirmed | `common` |
| `/artcontest3` | Confirmed | `artcontest`, `artcontestList`, `common` |
| `/artcontest3/vote` | Confirmed | + `today`; voting is a write, not probed |
| `/auth/agree-terms` | redirect shell | `__N_REDIRECT`, `__N_REDIRECT_STATUS` |
| `/auth/error-expired` | dead/locale-shell | ns: common, error, profile, terms |
| `/auth/error-maintenance` | dead/locale-shell | same |
| `/auth/error-noplaydata` | dead/locale-shell | same |
| `/auth/error-relogin` | dead/locale-shell | same |
| `/auth/error-system` | dead/locale-shell | same |
| `/auth/login` | redirect shell | `__N_REDIRECT` |
| `/auth/loginep` | redirect shell | `__N_REDIRECT` |
| `/auth/logout` | Confirmed (no data) | `common` only; logout is a state-changing flow, not probed further |
| `/auth/logoutep` | redirect shell | `__N_REDIRECT` |
| `/auth/postlogin` | redirect shell | `__N_REDIRECT` |
| `/auth/register` | redirect shell | `__N_REDIRECT` |
| `/auth/registered` | Confirmed (no data) | `common` only |
| `/auth/relogin` | Unverified-with-exact-blocker | HTTP 403 on direct page-data GET |
| `/auth/reloginep` | Unverified-with-exact-blocker | HTTP 403 |
| `/auth/select-platform` | redirect shell | `__N_REDIRECT` |
| `/auth/withdrawal` | Unverified-with-exact-blocker | HTTP 403; account-deletion flow deliberately not pursued |
| `/auth/withdrawal-done` | dead/locale-shell | ns: auth, common, error, profile, terms |
| `/avatarcontest_3rdanniv` | Confirmed | `avatarcontest`, `avatarcontestList`, `common` |
| `/avatarcontest_3rdanniv/vote` | Confirmed | + `today` |
| `/battle_change` | Confirmed | `adjust` (+`common`) |
| `/battle_change/[version]` | Confirmed | `adjust`; verified versions 20260803, 20260528, 20260415; full 21-version enum in `adjust.versions` |
| `/battle_change/[version]/[character_id]` | Confirmed | `adjust` with `current_fighter` set; verified luke, gouki, cviper, ingrid; non-character slug (`all`) → 404 |
| `/club/[clubid]` | Confirmed | `circle_base_info`, `circle_member_list`, `circle_timeline_list`, `common`, `main_circle_id`; clubid = numeric `circle_id` |
| `/club/application` | Confirmed (July pass) | `join_request_list` |
| `/club/list` | Confirmed (July pass) | `joined_circle_list` |
| `/club/myclub` | Confirmed | `common` only for an account without clubs: `{appEnv, isError, loginUser, statusCode}` |
| `/club/scout` | Confirmed (July pass) | `received_invite_list` |
| `/club/search` | Confirmed (July pass) | search filter metadata |
| `/club/search/recommend` | Confirmed | `recommend` (list of club summaries incl. `circle_id`, `leader`, `total_point`), `main_circle_id`, `common` |
| `/club/search/result` | Confirmed | `circle_search_result_list`, `search_params`, `main_circle_id`, `common`; params `word` (required), `platform` (0/1), `page` |
| `/event/schedule` | Confirmed | `mame_list`, `extreme_list`, `lucky_cabinet`, `common` |
| `/fighterslist/application` | Confirmed (July pass) | `friend_request_list`, `page` |
| `/fighterslist/block` | Confirmed (July pass) | `block_list`, `page` |
| `/fighterslist/follow` | Confirmed (July pass) | `followed_fighter_banner_list`, `page` |
| `/fighterslist/friend` | Confirmed (July pass) | `friend_list`, `page` |
| `/fighterslist/mvp` | Confirmed (July pass) | `mvp_fighter_list`, `page` |
| `/fighterslist/receivedrequest` | Confirmed (July pass) | `received_friend_request_list`, `page` |
| `/fighterslist/search` | Confirmed | form metadata: `ability`, `character_id`, `cross_platform`, `home_category_id`, `home_id`, `home_type_filter_id`, `last_play`, `league_rank_min/max`, `play_time_zone`, `search_filter_home_id`, `tag*` enums, `common` |
| `/fighterslist/search/result` | Confirmed (July pass) | `fighter_banner_list`, `search_params`, `page` |
| `/fighterslist/winning` | Confirmed (July pass) | `winning_fighter_list`, `page` |
| `/information/[category]/[page]` | Confirmed | categories: `update_maintenance`, `battle_change`; unknown category → 404 |
| `/information/all/[page]` | Confirmed | `info_list`, `current_page`, `max_page`, `total_num`, `common` |
| `/information/detail/[slug]` | Confirmed | `info`; real slugs `<prefix><YYYYMMDD>` mined from the listing |
| `/information/lang/select` | dead/locale-shell | HTML-only language selector |
| `/minigame` | Confirmed | `common` (embedded statusCode); mines the api/minigame family below |
| `/point/history` | Confirmed | `point`, `point_history`, `common` |
| `/profile/auth` | dead/locale-shell | ns: common, error, profile, terms |
| `/profile/[sid]` | Confirmed (July pass) | `fighter_banner_info`, `play` |
| `/profile/[sid]/avatar` | Confirmed (July pass) | `fighter_banner_info`, `avatar` |
| `/profile/[sid]/battlelog` | Confirmed | `fighter_banner_info`, `replay_list`, `current_page`, `total_page`; cap re-confirmed (10 pages × ~10, p11 == p10) |
| `/profile/[sid]/battlelog/avatar` | dead (redirect) | `__N_REDIRECT` only |
| `/profile/[sid]/battlelog/casual` | Confirmed (July pass) | same shape as battlelog |
| `/profile/[sid]/battlelog/custom` | Confirmed (July pass) | same |
| `/profile/[sid]/battlelog/hub` | Confirmed (July pass) | same |
| `/profile/[sid]/battlelog/rank` | Confirmed (July pass) | same |
| `/profile/[sid]/battlelog/tounament` | Confirmed (July pass) | same; correct spelling 404s |
| `/profile/[sid]/club` | Confirmed (July pass) | `fighter_banner_info`, `joined_circle_list`, `main_circle_id` |
| `/profile/[sid]/play` | Confirmed (July pass) | `fighter_banner_info`, `play`, `sid` |
| `/ranking/arcade` | Confirmed | `arcade_score_ranking` + enums `stage` (1,2), `target_month` (0,1), shared filters |
| `/ranking/avatar` | Confirmed | `avatar_ranking` only — no filter enums |
| `/ranking/league` | Confirmed | `league_point_ranking` + full `league_rank` enum (0–36) + shared filters; `league_rank=37` → embedded 400 |
| `/ranking/master` | Confirmed | `master_rating_ranking` + shared filters; `season_type` 1/2 both live; beyond-total_page pages echo current_page with empty list |
| `/ranking/point` | Confirmed | `play_point_ranking` + shared filters |
| `/reward/challenge` | Confirmed | `challenge_list`, `common` |
| `/reward/fightingpass` | Confirmed | `battle_pass_list`, `common` |
| `/reward/kudos` | dead/locale-shell | ns includes `kudos`, `master/fighter/alpha`; HTML-only |
| `/reward/masterpass` | Confirmed | `master_rate_pass_list`, `common` |
| `/setting/base` | dead (redirect) | `__N_REDIRECT` via page-data (changed vs July survey's `region`,`user_data`) |
| `/setting/profile` | dead (redirect) | same |
| `/stats` | dead/locale-shell | ns includes `stats` |
| `/stats/dia` | dead/locale-shell | chart data loads client-side from unmapped source |
| `/stats/dia/[YYYYMM]` | dead/locale-shell | verified 202607 |
| `/stats/dia_master` | dead/locale-shell | per July pass; unchanged pattern |
| `/stats/dia_master/[YYYYMM]` | dead/locale-shell | per July pass |
| `/stats/usagerate` | dead/locale-shell | verified again 2026-08-22 |
| `/stats/usagerate/[YYYYMM]` | dead/locale-shell | verified 202607 |
| `/stats/usagerate_master` | dead/locale-shell | per July pass |
| `/stats/usagerate_master/[YYYYMM]` | dead/locale-shell | per July pass |
| `/welcome` | dead/locale-shell | ns: common, error, profile, terms, welcome |

## Non-page-data routes (minigame API)

| Route | Method | Status |
| --- | --- | --- |
| `api/minigame/status` | GET | Unverified-with-exact-blocker: 403 `{"message":"AuthError"}` despite valid `_next/data` session cookie (origin/SameSite-bound or game-session cookie required); client sends no auth header |
| `api/minigame/exchange/list` | GET | Unverified-with-exact-blocker: same 403 |
| `api/minigame/encyclopedia/list` | GET | Unverified-with-exact-blocker: same 403 |
| `api/minigame/user` | POST | Unverified (write; also times out off-context) |
| `api/minigame/eggs` | GET/POST | GET read-shaped but blocked like above; POST write (`{id}`) not probed |
| `api/minigame/training`, `cleaning`, `serving`, `cure`, `exchange/start`, `encyclopedia/nfb` | POST | Unverified (writes): bodies `{type}`, `{type}`, `{type}`, `{type}`, slot arg, `{monster_id}` respectively |

## Definition-of-done checklist

1. ✅ All 87 routes in `research/state.json` mapped above.
2. ✅ Mined literals attributed or listed under "Unmapped hints" in docs/endpoints.md.
3. ✅ Real values probed: information detail slugs (3 real slugs), battle_change version×character combos (3 versions, 4 characters), battlelog pagination caps (re-confirmed), ranking filter enums (full league_rank, character_group, character_id, crossplay, corresponding_user, home_category_id, stage, target_month).
4. ✅ This file committed and pushed.

## Residual gaps (explicit)

- Stats chart JSON source: two passes failed to find a public `_next/data` route; needs browser network instrumentation of the stats pages.
- Minigame API family: blocked by origin-bound auth; requires an instrumented browser session inside the minigame to capture working requests.
