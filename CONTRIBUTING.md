# Contributing

Thank you for helping keep this reference accurate and safe.

## Ground rules

Contributions must be based on behavior visible through the public Buckler web frontend and must comply with Capcom's terms and applicable law. Do not probe private game services, evade controls, defeat nonces, document replay-download mechanisms, or publish proprietary assets.

Never include credentials, cookies, tokens, raw real-user responses, personal data, private machine paths, or generated research dumps. Use fictional names and identifiers in every sample, minimize payloads, and remove values not needed to demonstrate a shape.

## Documentation standard

- Label claims **Confirmed**, **Observed**, **Inferred**, or **Unverified** using the definitions in the README.
- Distinguish a route observed in a build manifest from one demonstrated to return useful page data.
- Document only fields actually observed; treat fields as optional because payloads drift.
- Record the observation date, locale, and relevant route behavior without recording user data.
- Prefer small, reviewable changes with sources or reproducible, non-sensitive notes.

## Local checks

Node.js 20 or newer is recommended.

```sh
npm run docs:check
```

The checker verifies required files, local Markdown links, obvious placeholders, and common secret/private-path patterns. It is a backstop, not a substitute for manual review.

Before proposing a public release, complete [the public-release checklist](docs/public-release-checklist.md).
