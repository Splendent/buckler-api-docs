# Authentication

## Scope

**Confirmed (2026):** almost all useful Buckler Next.js data routes require an authenticated browser session. This repository documents only passing your own existing session to read-only public-frontend routes. Buckler has not exposed a supported developer credential flow for these routes.

## Session cookie

The request uses the ordinary HTTP `Cookie` header. The research pass observed these cookie names in working sessions:

- `buckler_id`
- `buckler_r_id`
- `buckler_praise_date`

**Observed, not guaranteed:** all three appeared in authenticated requests; additional cookies may appear, and requirements can change. Treat the entire cookie header as a secret. Do not log it, put it in a URL, commit it, send it to a third party, or embed it in browser-delivered JavaScript.

Use a local environment variable:

```sh
export BUCKLER_AUTH_COOKIE='buckler_id=REDACTED; buckler_r_id=REDACTED; buckler_praise_date=REDACTED'
```

The values above are placeholders. Obtain your session through the normal Buckler sign-in flow. This project does not document extracting other people's credentials, bypassing sign-in, defeating nonces, or authenticating to private game-internal services.

## Request context

**Confirmed:** the verified client sent the cookie along with ordinary content-negotiation and frontend context headers, including a user agent, `Accept-Language`, and a Buckler `Referer`. These are request context, not an authentication bypass. The included example uses:

```http
Accept: application/json, text/plain, */*
Accept-Language: en-US,en;q=0.9
Referer: https://www.streetfighter.com/6/buckler/en/
Cookie: (value from BUCKLER_AUTH_COOKIE)
```

## Session expiry

**Inferred (2026-12-13, from the open-source client [anderson3x11/shoryu](https://github.com/anderson3x11/shoryu), `lib/buckler/auth.ts`; not yet reproduced by this research):** the login entry page tells when a session ends without reading any profile data.

```http
GET /6/buckler/en/auth/loginep?redirect_url=/
Cookie: (value from BUCKLER_AUTH_COOKIE)
```

Do not follow the redirect. Read the `Set-Cookie` headers of the redirect response:

- the same `buckler_id` value sent back: the session is signed in, and the cookie's `Expires` attribute is when it ends;
- a different `buckler_id` value: the session is no longer signed in, and Buckler issued an anonymous cookie;
- no `buckler_id` cookie: the response says nothing about expiry.

Never store or reuse the cookie from this response. The page-data route `auth/loginep.json` is a redirect shell and carries no expiry (see [endpoints](endpoints.md)).

## Failure modes

A rejected or incomplete session can appear as:

- HTTP `401` or `403`;
- a redirect or HTML sign-in page;
- HTTP `200` with `pageProps.common.statusCode` equal to `401` or `403`.

Check all three cases. Do not repeatedly retry an authentication failure. Stop, sign in normally, and update the local secret. See [errors and versioning](errors-and-versioning.md).

## Storage guidance

- Keep cookies in an ignored `.env`, a secret manager, or process environment.
- Limit filesystem and runtime access to the process that needs the session.
- Redact headers and response snippets in logs and bug reports.
- Rotate the session after suspected exposure.
- Never accept a user's raw Buckler cookie through a public client or analytics form.

The `.gitignore` excludes `.env` files, but ignore rules do not protect a secret already committed.
