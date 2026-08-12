# Getting started

Buckler's useful web data is delivered through Next.js page-data routes. This is not a supported REST API, there is no stability contract, and nearly all useful routes require the caller's own logged-in Buckler session.

## Prerequisites

- Node.js 20 or newer for the included example;
- a Buckler account and a session you are authorized to use;
- agreement with Capcom's applicable terms and rate limits;
- tolerance for missing fields, route changes, and temporary errors.

Do not automate sign-in, share sessions, or collect data from accounts you are not authorized to access.

## Route anatomy

**Confirmed (2026):** page-data requests followed this pattern:

```text
https://www.streetfighter.com/6/buckler/_next/data/{buildId}/{locale}/{pagePath}.json
```

For example, with fictional values:

```text
/6/buckler/_next/data/EXAMPLE_BUILD/en/profile/1000000001/play.json
```

`buildId` identifies the deployed Next.js build. `locale` is part of the route; `en` was used for the documented observations. Other locale strings were observed in the frontend, but consumers should use the locale they actually visit and should not assume payload labels are language-independent.

## Discover the current build ID

**Confirmed:** the `buildId` can be read from the JSON inside the HTML element `<script id="__NEXT_DATA__">` on a Buckler page such as:

```text
https://www.streetfighter.com/6/buckler/en
```

Do not pin an observed build ID in source code. It rotates when the site is deployed. On a data-route `404`, rediscover it and retry the request at most once; a persistent `404` can also mean the page no longer exists.

## Make a request safely

1. Put your own session cookie in a local environment variable. See [authentication](authentication.md).
2. Discover the current `buildId` from the HTML frontend.
3. Construct a URL using the current build, locale, and a [confirmed endpoint](endpoints.md).
4. Send a conservative, read-only request.
5. Validate the HTTP status, content type, parsed JSON, and embedded `pageProps.common.statusCode`.
6. Back off on `429` and transient server failures. Cache results and avoid exhaustive pagination.

The [Node.js example](../examples/README.md) demonstrates those checks. It performs requests only when you run it with your own environment.

## First endpoint

The smallest useful starting point is an exact numeric player lookup:

```text
fighterslist/search/result.json?short_id=1000000001&page=1&order_type=last_play&order_order=0
```

The ID above is fictional. Search results are under `pageProps.fighter_banner_list`. Do not publish or retain more player information than your use case needs.

## Operational expectations

- **Confirmed:** useful page data commonly requires authentication.
- **Confirmed:** application errors may be embedded in an HTTP 200 JSON response.
- **Observed:** non-JSON responses can be a login page or traffic-control page.
- **Observed:** battle logs expose roughly ten matches per page and at most ten pages.
- **Inferred:** fields and filter enums may change with frontend deployments and game seasons.

Continue with [errors and versioning](errors-and-versioning.md) before building a persistent integration.
