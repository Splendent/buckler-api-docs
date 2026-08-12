# Ethical use

This repository exists to support respectful, low-impact interoperability and personal/community tooling around information presented by the public Buckler web frontend.

## Required principles

- Comply with Capcom's terms, policies, and applicable law.
- Access only data your own authenticated session is permitted to view.
- Respect rate limits and service capacity. Cache, batch carefully, and back off.
- Collect the minimum data needed and retain it for the minimum time.
- Give users transparency and meaningful controls when storing their data.
- Secure cookies and never expose them to client-side code, logs, analytics, or contributors.
- Treat player names, IDs, profiles, social relationships, online status, and match histories as potentially personal data.

## Out of scope

Do not use this documentation to:

- steal credentials, automate credential collection, or impersonate another user;
- bypass authentication, authorization, nonces, bot controls, or other safeguards;
- authenticate to private game-internal APIs;
- discover or distribute replay-download mechanisms;
- harass, stalk, rank-shame, or build invasive player dossiers;
- exhaustively mirror rankings or profiles without a legitimate, proportionate purpose;
- redistribute Capcom artwork or other proprietary game assets.

## Responsible request behavior

No universal request rate was published or verified. Therefore this project does not claim a magic safe number. Begin slowly, avoid concurrency, honor server instructions, stop on `401`/`403`, and substantially back off on `429` or repeated `5xx` responses. Prefer user-initiated refreshes and caching over continuous scraping.

The research pass used spaced requests and found that aggressive full-ranking pagination would involve extremely large result sets. That is a reason not to crawl them, not a performance target.

## Publishing derived data

Aggregate only when it materially reduces privacy risk. Explain limitations: public battle logs are recent and capped, page composition changes over time, and per-match entries lack detailed Drive/habit telemetry. Do not present aggregate profile statistics as if they were measured for a particular match.

If a person asks for removal from a community dataset you operate, provide a practical deletion route where feasible. This documentation's MIT license does not grant rights over Capcom data, trademarks, or user information.
