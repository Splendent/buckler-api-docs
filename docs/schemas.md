# Observed schemas

These are abbreviated structural examples, not formal or complete schemas. They show fields **Confirmed** in 2026 observations and corroborated by the client types. Values are fictional, lists are truncated, and optionality is intentional. Additional fields may appear and documented fields may disappear.

All data-route responses use a top-level object containing `pageProps`.

## Shared fighter banner

`fighter_banner_info` and banner objects nested in lists share a broad shape:

```json
{
  "personal_info": {
    "fighter_id": "ExampleFighter",
    "short_id": 1000000001,
    "platform_id": 1,
    "platform_name": "Example Platform",
    "platform_tool_name": "example"
  },
  "favorite_character_id": 10,
  "favorite_character_name": "Ken",
  "favorite_character_tool_name": "ken",
  "favorite_character_league_info": {
    "league_point": 25000,
    "league_rank": 36,
    "master_rating": 1500,
    "master_league": 1,
    "master_rating_ranking": 12345
  },
  "favorite_character_play_point": {
    "battle_hub": 120,
    "fighting_ground": 340,
    "world_tour": 50
  },
  "home_id": 999,
  "home_name": "Example Region",
  "last_play_at": 1780000000,
  "battle_input_type": 0,
  "title_data": {
    "title_data_id": 42,
    "title_data_plate_id": 7,
    "title_data_plate_name": "example-plate",
    "title_data_val": "Example Title"
  }
}
```

Other observed banner fields include `title_plate`, `online_status_info`, `main_circle`, `profile_comment`, and `enjoy_total_point`. Treat them as potentially personal and optional.

## Play profile

`profile/{sid}/play.json` contains aggregate profile statistics:

```json
{
  "pageProps": {
    "fighter_banner_info": { "personal_info": { "fighter_id": "ExampleFighter" } },
    "play": {
      "base_info": {
        "content_play_time_list": [
          { "content_type": 1, "content_type_name": "Example mode", "play_time": 3600 }
        ],
        "enjoy_fight_point": 100,
        "enjoy_total_point": 200,
        "enjoy_user_point": 50
      },
      "battle_stats": {
        "rank_match_play_count": 120,
        "casual_match_play_count": 10,
        "drive_impact": 0.42,
        "drive_parry": 0.61,
        "just_parry": 0.04,
        "punish_counter": 1.2,
        "throw_count": 0.8,
        "corner_time": 3.4,
        "gauge_rate_sa_lv3": 0.18
      },
      "character_league_infos": [
        {
          "character_id": 10,
          "is_played": true,
          "character_name": "Ken",
          "character_tool_name": "ken",
          "league_info": {
            "league_point": 25000,
            "league_rank": 36,
            "master_rating": 1500,
            "master_league": 1,
            "master_rating_ranking": 12345
          }
        }
      ],
      "character_win_rates": [
        { "character_id": 10, "character_name": "Ken", "battle_count": 80, "win_count": 44 }
      ],
      "character_win_rates_by_rival_character": [
        {
          "character_id": 10,
          "character_name": "Ken",
          "rival_character_win_rates": [
            { "rival_character_id": 1, "battle_count": 12, "win_count": 7 }
          ]
        }
      ],
      "current_season_id": 12,
      "season_ids": [12, 11, 10]
    },
    "sid": 1000000001,
    "__lang": "en"
  }
}
```

Also observed under `play`: `character_play_point_infos` with per-character `battle_hub`, `fighting_ground`, and `world_tour` points. A `character_id` of `253` with tool name `all` is the aggregate row of `character_win_rates` (Confirmed 2026-12-13): it equals the sum of the per-character rows, so summing every row counts each battle twice.

**Interpretation caution:** `battle_stats` contains aggregate rates or averages and match counts. The frontend exposes season selectors, and the default response appeared season-scoped. That scope is **Observed**, not a guarantee for every field. It is not raw telemetry for the recent battle-log entries.

## Battle-log page and replay

```json
{
  "pageProps": {
    "current_page": 1,
    "total_page": 10,
    "replay_list": [
      {
        "replay_id": "EXAMPLE01",
        "replay_battle_type": 1,
        "replay_battle_type_name": "Ranked Match",
        "replay_battle_sub_type": 0,
        "replay_battle_sub_type_name": "Example",
        "uploaded_at": 1780000000,
        "battle_version": "0.0.0",
        "views": 0,
        "is_registered": false,
        "player1_info": {
          "player": { "fighter_id": "ExampleOne", "short_id": 1000000001 },
          "character_id": 10,
          "character_name": "Ken",
          "character_tool_name": "ken",
          "battle_input_type": 0,
          "league_point": 25000,
          "league_rank": 36,
          "master_rating": 1500,
          "round_results": [1, 1]
        },
        "player2_info": {
          "player": { "fighter_id": "ExampleTwo", "short_id": 1000000002 },
          "character_id": 1,
          "character_name": "Ryu",
          "round_results": [0, 0]
        }
      }
    ]
  }
}
```

Observed player fields also include `playing_character_id`, `playing_character_name`, `playing_character_tool_name`, platform fields, `master_league`, `master_rating_ranking`, `home_id`, `title_data`, and `main_circle`.

Round-result values were present, but their numeric semantics are not documented here because this research did not independently verify a complete mapping. Replay entries do not expose inputs, frame data, moment-by-moment Drive usage, or detailed habit telemetry.

## Rankings

Ranking pages wrap lists in a route-specific block:

```text
league_point_ranking | master_rating_ranking | play_point_ranking
| arcade_score_ranking | avatar_ranking
  current_page
  total_page
  total_count
  my_ranking_info       (when available)
  ranking_fighter_list[]
```

An abbreviated Master item:

```json
{
  "order": 1,
  "character_id": 10,
  "character_name": "Ken",
  "character_tool_name": "ken",
  "rating": 2100,
  "master_rating_ranking": 1,
  "league_point": 50000,
  "fighter_banner_info": {
    "personal_info": { "fighter_id": "ExampleLeader", "short_id": 1000000003 }
  }
}
```

**Confirmed:** the top-level Master list value is `rating`. League items additionally exposed `league_point`, `league_rank`, `master_rating`, and related ranking fields. Point and arcade items exposed `point`. Avatar items exposed `battle_input_type`, `style_id`, `style_name`, `style_tool_name`, `point`, and `order`.

## Avatar and club profile fragments

Observed avatar fields:

```text
avatar
  gender
  status
  style_list[]
  equiped_style
  equipments
  random_match_status
  random_match_equiped_style
  random_match_equipments
  shisho_characters[]
```

`equiped` is the upstream spelling in the observed payload. Club profile data included `joined_circle_list` and `main_circle_id` beside `fighter_banner_info`.

## Minigame API payloads (2026-08-21, revised 2026-08-22)

`/6/buckler/api/minigame/*` returns a compact envelope rather than `pageProps`. Direct off-context GETs are rejected with `403 {"message":"AuthError"}`; the earlier observed `user_not_found` shape (fictionalized):

```json
{ "data": { "event": "user_not_found", "stamp": false } }
```

Engaged accounts receive richer `data` objects per the client chunk: `event: "training" | "exchange"`, `monster` (with `is_ferver`, `exchange_time`, `power`, `speed`, `technic`, `guard`, `age`), `exchangeResult` (`is_spmatch`), `exchangeList`, `books`. All optional.

## Battle change (`adjust`)

```json
{
  "adjust": {
    "title": "MM.DD.YYYY update",
    "title_bg": "",
    "current_version": "YYYYMMDD",
    "current_fighter": "",
    "policy": [{ "title": "Overall Concept", "text": "Example policy text" }],
    "common": [{ "title": "Drive Reversal", "body": [{ "category": "不具合修正", "text": "Example fix note" }] }],
    "fighter": [{ "fighter_id": "Luke", "detail": [{ "title": "Move Name", "body": [{ "category": "調整", "text": "Example adjustment" }] }] }],
    "versions": [{ "id": "YYYYMMDD", "title": "MM.DD.YYYY update" }],
    "fighter_list": [{ "fighter_id": "luke", "fighter_alpha": "LUKE", "fighter_tool_name": "luke", "fighter_url_name": "luke", "current": false, "exist": true }]
  }
}
```

## Information listing / detail

```json
{
  "pageProps": {
    "info_list": [{
      "slug": "updateYYYYMMDD",
      "category": "Update/Maintenance",
      "categorySlug": "update_maintenance",
      "type": "info",
      "title": "Update Notice",
      "author": "", "body": "", "css": [], "javascript": [],
      "externalUrl": "", "eyecatch": "", "snsImage": "",
      "language": "en", "releaseDate": "...", "modifiedDate": "...",
      "seoTitle": "", "seoDescription": ""
    }],
    "current_page": 1, "max_page": 14, "total_num": 133
  }
}
```

`information/detail/{slug}.json` returns the same item shape under `info`. Category routes use `information/{categorySlug}/{page}.json` with `categorySlug` ∈ {`update_maintenance`, `battle_change`} observed.

## Type-handling recommendations

- Make all properties optional and ignore unknown properties.
- Preserve numeric IDs as values, not array indexes.
- Do not infer timestamps beyond fields specifically observed as Unix seconds, such as `uploaded_at`.
- Keep `rating` and `master_rating` distinct.
- Treat display names, comments, titles, and club names as untrusted user-facing text.
- Store raw responses only when necessary; redact or minimize them before fixtures, logs, or bug reports.
