# Contributing

Thank you for helping keep this reference accurate and safe.

Issues and pull requests are welcome and will be reviewed. Opening an issue before a larger change is encouraged so its scope and evidence requirements can be discussed. Review does not guarantee acceptance: changes must remain reproducible, narrowly scoped, sanitized, and consistent with the safety rules below.

## Ground rules

Contributions must be based on behavior visible through the public Buckler web frontend and must comply with Capcom's terms and applicable law. Do not probe private game services, evade controls, defeat nonces, document replay-download mechanisms, or publish proprietary assets.

Never include credentials, cookies, tokens, raw real-user responses, personal data, private machine paths, or generated research dumps. Use fictional names and identifiers in every sample, minimize payloads, and remove values not needed to demonstrate a shape.

Undocumented endpoints may still exist. Contributions describing a newly observed route are welcome when the route was encountered through normal, authorized use of the public Buckler frontend. Include the observation date, locale, relevant account/UI context, sanitized request shape, sanitized top-level response keys, and whether the result was reproduced. Do not brute-force route names, bypass access controls, or submit private game-service endpoints.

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
