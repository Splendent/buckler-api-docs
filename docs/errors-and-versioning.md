# Errors and versioning

There is no published version or compatibility contract for these routes. A robust client must account for both Next.js deployment changes and application-level errors.

## Two status layers

**Confirmed:** a successful HTTP response can contain an application error:

```json
{
  "pageProps": {
    "common": {
      "statusCode": 403
    }
  }
}
```

After every request:

1. Check the HTTP status.
2. Verify the response is JSON before parsing it.
3. Check `pageProps.common.statusCode` when present.
4. Verify the expected data key exists; an HTTP 200 shell is not necessarily useful data.

Treat an absent embedded status or embedded `200` as non-error only after validating the expected shape.

## Observed failure classes

| Signal | Likely meaning | Recommended handling |
| --- | --- | --- |
| HTTP `401` / `403` | Session rejected | Stop; refresh your session through normal sign-in. |
| Embedded `401` / `403` | Same, inside HTTP 200 JSON | Stop; do not retry in a loop. |
| HTTP `404` | Stale `buildId`, removed page, or wrong path | Rediscover build ID and retry once; then surface the error. |
| Embedded `400` | Unsupported or inconsistent filter combination | Remove optional filters and use metadata from the current UI. |
| HTTP `429` | Rate limited | Back off substantially, honor `Retry-After` if present, reduce traffic. |
| HTTP `5xx` | Temporary upstream failure | Use bounded exponential backoff with jitter; do not hammer the service. |
| HTML / non-JSON response | Login redirect, traffic-control page, or frontend change | Do not parse as JSON; stop or retry later depending on status. |
| HTTP `200`, only `__lang` | Empty page-data shell | Treat as no usable dataset, not as an empty result list. |

Never include cookie headers or full user payloads in error messages.

## Build ID rotation

**Confirmed:** the data URL contains a Next.js `buildId`, and a deployment can invalidate an older value. Discover the current value from `__NEXT_DATA__` on the locale's Buckler HTML page. Cache it for ordinary use; after a data-route `404`, refresh it and retry that request once only.

Refreshing indefinitely can hide a genuinely removed route. A changed build should also trigger schema monitoring because fields and filters can change independently of the URL.

## Locale path

The locale is a path segment in both the frontend and page-data URL:

```text
/6/buckler/{locale}/...
/6/buckler/_next/data/{buildId}/{locale}/...
```

**Confirmed for documentation:** `en` worked in the research pass. **Observed:** other locale paths existed in the frontend. Use one consistent locale in the HTML discovery URL, `Referer`, and data URL. Do not assume translated labels are stable identifiers; prefer numeric IDs or tool-name fields where the endpoint exposes them.

## Pagination and filters

- Pages are 1-based in the documented search, battle-log, and ranking routes.
- Battle-log `total_page` was capped at 10; page 11 repeated page 10 in the test session.
- Ranking pages were observed with 20 entries, but clients should use returned pagination metadata rather than hard-code it.
- Mode filtering belongs in the battle-log path; tested query-parameter alternatives did not filter.
- Ranking filter combinations can return embedded `400`. Start minimal and use current response metadata.

Deduplicate records by stable identifiers such as `replay_id` where appropriate, because page boundaries can move as new matches arrive.

## Compatibility strategy

- Parse defensively and allow unknown fields.
- Validate required-for-your-feature fields at the boundary.
- Record the observation date with fixtures, never real-user identifiers.
- Use bounded retries and conservative caching.
- Monitor structural changes without publishing raw responses.
- Treat every new deployment and season as capable of changing enums or semantics.

## Non-`_next/data` API routes

The 2026-08-21 deploy surfaced JSON endpoints outside the page-data scheme (`/6/buckler/api/minigame/*`). These are buildId-independent, so a Capcom rebuild does not invalidate them the way it does `_next/data` URLs. Observed failure modes: `{"data":{"event":"user_not_found",...}}` for accounts that never started the feature, and an HTTP 504 from `api/minigame/user` (transient upstream error, retry with backoff).
