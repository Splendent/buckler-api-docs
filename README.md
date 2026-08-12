# Buckler's Boot Camp API Notes

Community documentation for the undocumented web data routes used by Street Fighter 6 Buckler's Boot Camp.

> [!IMPORTANT]
> This project is unofficial and is not affiliated with, endorsed by, or supported by Capcom. Buckler exposes Next.js page-data routes, **not a supported REST API**. Routes, fields, authentication, and behavior may change without notice. Follow Capcom's terms, respect access controls, and use conservative request rates.

## What this repository is

This is a documentation-only reference for observations made against the public Buckler web frontend. It focuses on read-only profile, battle-log, search, ranking, and related page data that the frontend requests.

It does not provide credentials, session bypasses, private game-service authentication, replay downloads, proprietary assets, or archived user responses. Example identifiers and payloads are fictional and abbreviated.

## Start here

- [Getting started](docs/getting-started.md)
- [Authentication and session handling](docs/authentication.md)
- [Endpoint reference](docs/endpoints.md)
- [Observed schemas](docs/schemas.md)
- [Errors and versioning](docs/errors-and-versioning.md)
- [Ethical use](docs/ethical-use.md)
- [Node.js example](examples/README.md)

## Confidence labels

Every technical claim should be read with one of these labels:

| Label | Meaning |
| --- | --- |
| **Confirmed** | Reproduced in the 2026 research pass and corroborated by the client implementation. |
| **Observed** | Seen in one or more responses during that pass; it may be account-, season-, or deployment-specific. |
| **Inferred** | A cautious interpretation of observed behavior or frontend structure. |
| **Unverified** | Plausible or exposed in navigation/build metadata, but not demonstrated to return useful data. |

Absence from this repository is intentional: only verified routes and fields are documented as usable.

## Provenance

The documentation is based on observations made against the public Buckler's Boot Camp web frontend in 2026, then checked against a read-only application client and research scripts. No live authenticated requests were made to produce this repository. Because the interface is undocumented, every observation can drift.

## Project status

Expect breaking changes. Before relying on any field, handle missing values, validate both HTTP and embedded status codes, and be prepared to rediscover the current Next.js `buildId`.

Contributions are welcome under [CONTRIBUTING.md](CONTRIBUTING.md). Please read [SECURITY.md](SECURITY.md) before reporting exposed secrets or privacy issues.

## License and trademarks

Documentation and original example code in this repository are available under the [MIT License](LICENSE). Street Fighter, Buckler's Boot Camp, Capcom, and related names are trademarks of their respective owners. The license does not grant rights to third-party trademarks, data, or assets.
