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

## Play page action API (documented 2026-12-13)

The play page's Act (season) and battle-mode filters do not reload page data. They POST JSON to a buildId-independent route, sibling to the stats and minigame APIs:

```text
POST /6/buckler/api/profile/play/act/{action}
Content-Type: application/json
```

The session cookie and request context are the same as for page-data routes. Data is nested under `response`, using the same key names and row shapes as the matching `play` fields of `profile/{sid}/play.json`.

| `{action}` | Request body | Data key | Status | Meaning |
| --- | --- | --- | --- | --- |
| `highest/master_rating_info` | `targetShortId`, `targetSeasonId`, `locale`, `peak` | `response.character_league_infos` | Observed | Each character's highest MR within one Act. Rows can omit `is_played`. Only a positive `league_info.master_rating` is a peak. |
| `leagueinfo` | `targetShortId`, `targetSeasonId`, `locale`, `peak` | `response.character_league_infos` | Inferred | Each character's rating in one Act: current values for the running Act, end-of-Act values for a finished one. With `targetSeasonId: -1` and `peak: true`, the best across Acts. |
| `characterwinrate` | `targetShortId`, `targetSeasonId`, `targetModeId`, `lang` | `response.character_win_rates` | Confirmed | Per-character battle and win counts for one Act and battle mode. |
| `characterwinratebyrivalcharacter` | `targetShortId`, `targetSeasonId`, `targetModeId`, `lang` | `response.character_win_rates_by_rival_character` | Inferred | Per-character records against each opponent character for one Act and battle mode. |

`targetModeId` values (Observed in the play page code): `1` all modes, `2` Ranked Match, `3` Casual Match, `4` Custom Room, `5` Battle Hub. These differ from the `replay_battle_type` numbering above.

Notes:

- **Observed (2026-12, a production client reading the `highest/master_rating_info` action):** `targetShortId` and `targetSeasonId` were sent as JSON numbers; the current Act is `play.current_season_id` from `profile/{sid}/play.json`. With `peak: true` the scope changes to all Acts, so an explicit Act keeps `peak: false`. That client requests highest MR only for Act 11 and later.
- **Observed (2026-12-13, play page chunk of build `Eoa1xNAZYC2Vhj7hVb9I_`):** the page's tabs call the actions as follows. Win rates: `characterwinrate`. League: `leagueinfo`. MR: `leagueinfo` for the latest value, `highest/master_rating_info` for the peak. Matchups: `characterwinratebyrivalcharacter`. The bodies are the ones in the table.
- **Observed (same source):** the Act selector lists `play.season_ids` from `profile/{sid}/play.json` plus `-1`. The win-rate and matchup tabs label `-1` as the total across Acts; the league tab labels it as the best across Acts and sends `peak: true` with it. The MR tab offers neither `-1` nor Act `0`, so it always sends `peak: false`.
- **Observed (same source):** the page sends no action for the current Act with `targetModeId` `1`; it shows the `play` payload instead. **Confirmed (2026-12-13, one profile):** the page-data `play.character_win_rates` equals `characterwinrate` for the current Act with `targetModeId` `1`, row by row; it is not a lifetime total. With `targetSeasonId: -1` the `all` row (`character_id` `253`) equals the sum of the lifetime `battle_stats` play counts (ranked, casual, custom room, Battle Hub), so `-1` with mode `1` covers every Act. **Inferred:** `character_win_rates_by_rival_character` and `character_league_infos` in the same payload are also current-Act values. A ranked-only, other-Act, or all-Act record needs these actions.
- **Inferred (from the open-source client [anderson3x11/shoryu](https://github.com/anderson3x11/shoryu), `lib/buckler/client.ts`):** a string `targetShortId` answers HTTP `500`, and a rejected session answers HTTP `403` with `{"message":"AuthError"}`, not a page-data redirect shell. This research has not yet reproduced the `leagueinfo` or `characterwinratebyrivalcharacter` responses.

Other JSON routes the same profile page chunks call (Observed in code 2026-12-13; responses Unverified):

| Path | Method | Notes |
| --- | --- | --- |
| `api/{locale}/card/{sid}` | GET | Fighter card shown on profile pages. **Inferred** from the card renderer: cosmetic fields such as `card_design_file_name`, `icon_file_name`, `platform_tool_name`, `home_id`, `favorite_character_tool_name`, and `league_rank_number`. |
| `api/praise/getpraise/{id}` | GET | Praise (kudos) state. Purpose and response not established. |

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

### Ranking filter enums — Confirmed 2026-08-22

Every ranking page (except avatar) returns its filter metadata in `pageProps`. Values are strings.

**`league_rank`** (league only) — full enum: `0` All; `1`–`5` Rookie 1–5; `6`–`10` Iron 1–5; `11`–`15` Bronze 1–5; `16`–`20` Silver 1–5; `21`–`25` Gold 1–5; `26`–`30` Platinum 1–5; `31`–`35` Diamond 1–5; `36` Master. Verified 200 for 0, 1, 35, 36 and default (no param); `37` → embedded 400.

**`character_group`** — `1` All, `2` Max LP / Max MR, `3` Selected Character, `4` Specified Character.

**`character_id`** — string slugs with metadata `{value, label, alpha, time_line, tool_name, release_ym, url_name, sort}`; 32 entries observed including new fighters `alex` (202603), `ingrid` (202605), `yasmine` (202608), plus `random` (`sort: 254`). Note there is no `all` entry in this enum.

**`crossplay`** — `1` All, `2` On Same Platform.

**`corresponding_user`** (labelled `user_status` in some clients) — `1` everyone, `2` same club, `3` friends, `4` followers (labels localized).

**`home_category_id`** — `0` All, `1` Africa, `2` Asia, `3` Europe, `4` South America, `5` North America, `6` Oceania, `7` Specific Region (then `home_id` picks the country; ~200 entries).

**Arcade-only:** `stage` (`1`→"5", `2`→"12" labels) and `target_month` (`0` This Month, `1` Last Month).

**Pagination:** ranking pages are 20 items; `total_page` reflects real size (e.g. master season_type=1 → 23040 pages). Requesting beyond `total_page` still returns HTTP 200 with an echoed `current_page`; it does not error or clamp to the last populated page.

Verified working filter combos this pass: `ranking/master.json?character_filter=4&character_id=gouki&page=1` (200), `ranking/league.json?league_rank=36&character_filter=4&character_id=ken&page=1` (200), `ranking/master.json?crossplay=2&page=1` (200).

## Clubs, information, events, and account pages

| Relative path | Primary `pageProps` data |
| --- | --- |
| `club/search.json` | search filter metadata |
| `club/search/result.json` | `circle_search_result_list` |
| `club/search/recommend.json` | `recommend` |
| `club/list.json` | `joined_circle_list` |
| `club/[clubid].json` | `circle_base_info`, `circle_member_list`, `circle_timeline_list`, `main_circle_id` | Public club detail; `{clubid}` is the numeric `circle_id` from any club list/recommend payload (Confirmed 2026-08-22). |
| `club/myclub.json` | `common` only (`{appEnv, isError, loginUser, statusCode}`); no club payload for an account without a club | Confirmed 2026-08-22. |
| `club/scout.json` | `received_invite_list` |
| `club/application.json` | `join_request_list` |
| `information/all/{page}.json` | `info_list`, `current_page`, `max_page`, `total_num` |
| `information/{categorySlug}/{page}.json` | same shape as `information/all` | Category variants (Confirmed 2026-08-22): `update_maintenance` (max_page 9, total 82) and `battle_change` (max_page 2, total 17). Other category values 404. A `?category=` query on `information/all` is accepted but **ignored** (returns the unfiltered list). Out-of-range pages return HTTP 200 with `info_list: []` and `current_page` echoed back; page `0` behaves like page 1. |
| `information/detail/{slug}.json` | `info` (same item shape as `info_list` entries) | Confirmed 2026-08-22 with real slugs from the listing, e.g. `update20260803`, `battle_change20260803`. Slug format is `<categoryPrefix><YYYYMMDD>`; arbitrary slugs 404. `info` item fields: `author`, `body`, `category`, `categorySlug`, `css`, `externalUrl`, `eyecatch`, `javascript`, `language`, `modifiedDate`, `releaseDate`, `seoDescription`, `seoTitle`, `slug`, `snsImage`, `title`, `type`. |
| `information/lang/select.json` | locale shell only (`__namespaces`: common, error, information, profile, terms) | Observed 2026-08-22: HTML-page-only language selector. |
| `event/schedule.json` | `mame_list`, `extreme_list`, `lucky_cabinet` |
| `battle_change.json` | `adjust` | See Battle change section below. |
|| `minigame.json` | `common` (embedded `statusCode: 200` observed 2026-08-21) |
|| `welcome.json` | locale shell (`__namespaces`: common, error, profile, terms, welcome); HTML-only page |
|| `point/history.json` | `point`, `point_history` for the authenticated account |
| `reward/fightingpass.json` | `battle_pass_list` |
| `reward/challenge.json` | `challenge_list` |
| `reward/masterpass.json` | `master_rate_pass_list` |
| `setting/base.json` | **Redirect** — pageProps carries only `__N_REDIRECT`/`__N_REDIRECT_STATUS` when probed via page-data (re-confirmed 2026-08-22); real data is delivered on the HTML navigation, not via `_next/data`. |
| `setting/profile.json` | Same redirect behavior as `setting/base.json`. |

### Battle change (`battle_change*`) — Confirmed 2026-08-22

All three route levels return the same `adjust` object; deeper routes just preset `current_version` / `current_fighter`.

`adjust` keys: `title`, `title_bg`, `policy[]`, `common[]`, `fighter[]`, `current_version`, `current_fighter`, `versions[]`, `fighter_list[]`.

| Field | Shape |
| --- | --- |
| `versions` | `{id: "YYYYMMDD" | "YYYYMM", title}` list, newest first. 21 entries observed in this deployment (20260803 … 20230724). |
| `fighter_list` | `{fighter_id, fighter_alpha, fighter_tool_name, fighter_url_name, current, exist}` × 30 (all `exist: true`). |
| `policy` / `common` | `[{title, body: [{category, text}]}]`; text may contain `<br>` HTML. |
| `fighter` | `[{fighter_id: "Luke", detail: [{title, body: [{category, text}]}]}]` for every adjusted character. |
| `body[].category` values observed | `調整` (adjustment), `不具合修正` (bug fix) — Japanese regardless of locale. |

Verified combos (all HTTP 200): `battle_change/{version}.json` for the three newest versions; `battle_change/20260803/{luke,gouki,cviper,ingrid}.json`. A non-character slug (`all`) returns HTTP 404.

### Contests and health pages — Confirmed 2026-08-22

| Relative path | Primary `pageProps` data | Notes |
| --- | --- | --- |
| `artcontest3.json` | `artcontest`, `artcontestList` | Art contest gallery; no auth-gated fields observed. |
| `artcontest3/vote.json` | `artcontest`, `artcontestList`, `today` | Vote view adds `today`. Voting itself is a write — not probed. |
| `avatarcontest_3rdanniv.json` | `avatarcontest`, `avatarcontestList` | Avatar contest variant. |
| `avatarcontest_3rdanniv/vote.json` | same + `today` | |
| `_health-check.json` | `common` | Infrastructure probe page. |

### Auth and error pages — Observed 2026-08-22

These are flow-control HTML pages; their page-data responses carry no usable data:

- Redirect shells (`__N_REDIRECT` + status): `auth/login`, `auth/loginep`, `auth/postlogin`, `auth/logoutep`, `auth/register`, `auth/select-platform`, `auth/agree-terms`.
- `common`-only: `auth/logout`, `auth/registered`.
- Locale shells only: `auth/error-expired`, `auth/error-maintenance`, `auth/error-noplaydata`, `auth/error-relogin`, `auth/error-system`, `auth/withdrawal-done`, `400`, `404`.
- `auth/relogin`, `auth/reloginep`: **HTTP 403** via direct page-data GET.
- `auth/withdrawal`: **HTTP 403** via page-data GET (account-deletion flow; deliberately not pursued further).
- `500`: real HTTP 500.

### Club search result parameters

| Parameter | Status | Meaning |
| --- | --- | --- |
| `word` | Confirmed | Substring match on club name; empty string → embedded 400. |
| `platform` | Confirmed | `0` all platforms, `1` own platform only (both verified 200). |
| `page` | Confirmed | 1-based. |

Account-scoped routes can expose sensitive relationship or profile information. Prefer not to collect them unless the user-facing feature requires them.

## Minigame API routes (discovered 2026-08-21)

The `minigame` page chunk mines a family of real JSON API endpoints under `/6/buckler/api/` — these are **not** `_next/data/{buildId}` routes and do not depend on the buildId:

| Relative path | Method | Status | Observed response |
| --- | --- | --- | --- |
| `api/minigame/status` | GET | Unverified-with-exact-blocker | `403 {"message":"AuthError"}` with the session cookie that fully authenticates `_next/data` routes (2026-08-22, multiple header variants incl. Origin/XHR). The minigame canvas client calls it from the game page origin with `Content-Type: application/json` and no auth header, so auth is likely cookie-context-bound (SameSite/origin) or requires a game-session cookie set by the minigame bootstrap. `user` and `encyclopedia/nfb` additionally hang to timeout. |
| `api/minigame/exchange/list` | GET | Unverified-with-exact-blocker | Same 403 `AuthError`. |
| `api/minigame/encyclopedia/list` | GET | Unverified-with-exact-blocker | Same 403 `AuthError` (the July-era 404 HTML no longer occurs). |
| `api/minigame/user` | POST | Unverified (write) | Registers a minigame user; no body. Write-shaped — not probed. |
| `api/minigame/eggs` | GET / POST | Unverified (POST is a write) | GET reads current egg state; POST body `{"id": <egg id>}` selects an egg. |
| `api/minigame/training` | POST | Unverified (write) | Body `{"type": <1-based training type>}`. |
| `api/minigame/cleaning` | POST | Unverified (write) | Body `{"type": <n>}` (default 1). |
| `api/minigame/serving` | POST | Unverified (write) | Body `{"type": <n>}` (default 1). |
| `api/minigame/cure` | POST | Unverified (write) | Body `{"type": <n>}` (default 1). |
| `api/minigame/exchange/start` | POST | Unverified (write) | Starts an exchange match (slot index argument client-side). |
| `api/minigame/encyclopedia/nfb` | POST | Unverified (write) | Body `{"monster_id": <id>}` — registers a "newly found beast" in the encyclopedia. |

Client-side (mined from the minigame chunk, 2026-08-22):

- All calls are same-origin `fetch` with only `Content-Type: application/json`; **no Authorization header, no buckler_id header, no credentials mode** — the browser supplies cookies implicitly, which explains why off-context probes get `AuthError`.
- Responses are `{data: {...}}` envelopes; `data.event` values observed in the client: `training`, `exchange`; richer objects carry `monster` state (`is_ferver`, `exchange_time`), `exchangeResult` (`is_spmatch`), `exchangeList`, `books`, and per-monster stats `power` / `speed` / `technic` / `guard` / `age`.
- GET endpoints append a dev-only debug query string (`?dipflg=true&d_training=…&d_fever=…&d_exchange=…&d_en_full=…&d_not_death=…`) when a dev flag is set; production requests have no query string.
- Asset manifests (`/img/asset.json`, `/img/bg_asset.json`, `/img/dot_asset.json`, `/img/ending_asset.json`, `/img/food_asset.json`, `/img/pattern_asset.json`, `/img/stage_asset.json`) are static files under the minigame asset root, not data endpoints.

## Known non-useful or redirecting page-data routes

These findings prevent false assumptions; they are not supported data endpoints:

- **Observed:** `stats.json`, `stats/dia*.json`, and `stats/usagerate*.json` returned HTTP 200 locale shells (only `__lang`/`__namespaces`, namespaces include `stats`) again on 2026-08-22, including dated variants such as `stats/dia/202607` and `stats/usagerate/202607`. Chart data still loads client-side from an undiscovered source.
- **Observed:** `profile/{sid}/battlelog/avatar` redirected through Next.js metadata and was not a JSON battle log (re-confirmed 2026-08-22: pageProps carries only `__N_REDIRECT`).
- **Observed (2026-08-22):** `welcome.json`, `information/lang/select.json`, `profile/auth.json`, `reward/kudos.json`, the auth/error family, `400.json`, and `404.json` are locale shells carrying only `__lang`/`__namespaces`; HTML-page-only features.
- **Observed (2026-08-22):** `setting/base.json` and `setting/profile.json` now return redirect shells (`__N_REDIRECT`) instead of account data via page-data.
- **Resolved (2026-08-22):** `information/detail/{slug}.json` works with real slugs mined from `information/all` — see the Information section.
- **Unverified-with-exact-blocker:** the stats UI chart data source; no stable public JSON route verified across two passes.

## Unmapped hints

Literals, query params, and enum values mined from page chunks that are **not yet attributed** to a documented endpoint (2026-08-22 pass):

- `redirect_url` — query parameter mined from both the `minigame` and `welcome` chunks; likely consumed by the HTML pages post-login redirect, not observed on any page-data route.
- Minigame dev-only debug query keys: `dipflg`, `d_training`, `d_fever`, `d_exchange`, `d_en_full`, `d_not_death` (client-side debug flag gating, never sent in production).
- Minigame client fields without a confirmed server endpoint mapping: `d_care_point`, `d_e_reroll`, `d_egg_point`, `d_memento_point`, `memento_flg`, `memento_hash`, `memento_point_per_after`/`_before`, `egg_point_per_after`/`_before`, `max_monster_count`, `monster_count`, `fighters_id`. These read like server response fields for endpoints only reachable with an initialized minigame user.
- `/assets/minigame` and `/img/char/` path prefixes in the minigame chunk — static asset roots.
- `stats` namespace present in locale shells of every stats route; actual chart JSON source still unmapped (see Known non-useful section).

## Stats JSON API (discovered 2026-08-22 — the July "dead end" is resolved)

The stats chart data lives under a second non-`_next/data` API family, sibling to `api/minigame`:

```text
GET /6/buckler/api/{locale}/stats/{dia|dia_master|usagerate|usagerate_master}/{YYYYMM}
```

| Path segment | Values | Notes |
| --- | --- | --- |
| `{locale}` | `en` confirmed | `ja` returned 404 in tests; the client builds this segment from a page prop (`t`). |
| `{YYYYMM}` | any published month | `202506` and `202607` verified; the current, unpublished month returns **403**. |

All four variants return HTTP 200 `application/json` (~5MB for `dia`) with a single top-level key:

- `dia` / `dia_master` → `{"diaData": {...}}`
- `usagerate` / `usagerate_master` → `{"usagerateData": [...]}`

### `diaData` shape (matchup diagrams)

```text
diaData
  c   {ci_sort: {"1".."8"}, d_sort: {"1".."8"}}     (per input-type aggregate?)
  ci  {ci_sort: {"1".."8"}, d_sort: {"1".."8"}}
```

Each `{"N"}` block: `{opponent_header[], records[]}` — 8 blocks correspond to input-type/league slices. Items:

```json
{ "id": 2, "name_alpha": "LUKE", "tool_name": "luke", "input_type": "C", "total": "4.834", "_win_rate": 0.4834, "values": [{ "_oid": 21, "_dsort": 0.4527, "sf": 0, "thm": 0, "val": "5.270" }] }
```

`records[N].values[M]` is the full character-vs-character matrix. **`values[]` is positional: `values[i]` corresponds to `opponent_header[i]`, always** — do not look cells up by `_oid`. In the per-input-type (`ci`) blocks the header lists each opponent twice (Classic half, then Modern half), so `_oid` values repeat and a `_oid`-keyed lookup silently returns the Classic cell for Modern columns (verified 2026-08-22: 3600/3600 cells align positionally).

Cell fields: `val` = matchup score as string ("-" = no data), win-rate-scaled on a 0–10 scale where 5.0 = even (`record.total == record._win_rate * 10` holds for all rows). Cell `_dsort` mirrors `opponent_header[i]._dsort` exactly — it is a column-level value (the *opponent's* overall win rate), **not** the pairwise rate. No per-pair win rate is exposed beyond the score itself.

### Containers: `c` (combined) vs `ci` (per-input-type)

`diaData` holds two top-level containers, each with the same `ci_sort`/`d_sort` × league-block layout:

- **`diaData.ci.ci_sort["1"]`** — 60-column header, 60 records: each character twice (`input_type` "C" then "M"). The record's own input type changes the *whole matrix*, not just the row label: Ryu-as-Classic vs Ryu-as-Modern differ in 60/60 cells (202607). Use this container only when you need Classic/Modern-specific pairs.
- **`diaData.c.ci_sort["1"]`** — 30-column header, 30 records, no `input_type` anywhere. This is Capcom's combined-input pairwise matrix and the right source for a single per-pair number. Cells are NOT a naive average of the ci C/M pair (max |c − avg| ≈ 0.94 on 202607 — Capcom weights by play volume); treat `c` as canonical.
- Diagonal cells (`char` vs itself) are `"-"` in both containers; new characters can be absent from the matrix entirely until Capcom publishes their rows.

### `usagerateData` shape

```json
[{ "operation_type": 0, "val": [
  { "league_rank": 0, "league_alpha": "ALL", "val": [
    { "character_tool_name": "ryu", "character_alpha": "RYU", "play_rate": 8.645, "count": 18, "play_cnt": 0, "total_cnt": 0, "previous_rate": 7.118 } ] } ] }]
```

Three outer blocks (`operation_type` 0/1/2), each split by `league_rank` (0=All, then league tiers), each with per-character `play_rate` and `previous_rate` (month-over-month delta — the site's ▲/▼ arrows).

### Notes

- Requires the session cookie like every other Buckler route.
- This is **the** community-wide usage/matchup data source the July survey concluded didn't exist publicly — sf-stats can ingest it directly instead of computing approximations from battlelogs.
- Mined from `static/chunks/pages/stats/dia-*.js` / `usagerate-*.js`; the `_next/data` shells for `/stats/*` remain empty — the pages fetch these API URLs client-side.
