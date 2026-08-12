# Public-release checklist

Complete this checklist immediately before making the repository public. A clean automated check is necessary but not sufficient.

## Secrets and repository history

- [ ] Run a reputable secret scanner against the entire Git history, including unreachable or rewritten refs available to the release process.
- [ ] Search for cookie names, `Cookie:` headers, tokens, authorization headers, `.env` contents, and high-entropy strings.
- [ ] Confirm `.env` is ignored and `.env.example` contains placeholders only.
- [ ] If a secret ever entered history, rotate it first and remove it from history before release.

## PII and samples

- [ ] Manually audit every code block, fixture, screenshot, and example.
- [ ] Confirm all player names, CFN IDs, replay IDs, club names, titles, comments, timestamps, and ranking values are fictional or clearly generic.
- [ ] Remove raw response dumps and generated research outputs, even if they appear harmless.
- [ ] Confirm truncated examples cannot be joined to re-identify a real player.

## Internal and local information

- [ ] Search for home directories, usernames, hostnames, IP addresses, deployment URLs, service names, browser profiles, cookie stores, database paths, and session-file paths.
- [ ] Remove references to private source repositories and internal research-file locations.
- [ ] Check Git metadata, issue templates, package metadata, and comments—not only Markdown.

## Legal, terms, and ethics

- [ ] Obtain an appropriate review of Capcom's current terms and applicable laws for the intended publication and use; this checklist is not legal advice.
- [ ] Confirm the unofficial/non-affiliation disclaimer is prominent.
- [ ] Confirm rate-limit, privacy, and access-control guidance remains accurate and conservative.
- [ ] Confirm no proprietary game assets, copied site code, or third-party material is included without permission.
- [ ] Confirm the documentation excludes bypasses, private game-service auth, and replay-download mechanisms.

## Repository quality

- [ ] Run `npm run docs:check` from a clean checkout.
- [ ] Test every internal link and review external links for current, authoritative destinations.
- [ ] Confirm all required documents are present and the README navigation is accurate.
- [ ] Confirm `LICENSE` contains the intended MIT text and that third-party rights are not implied.
- [ ] Review `SECURITY.md`, `CONTRIBUTING.md`, and `CODE_OF_CONDUCT.md` for usable reporting channels.
- [ ] Inspect `git status`, tracked files, and release archive contents before changing repository visibility.

## Drift review

- [ ] Revalidate only the minimum necessary behaviors against the current public frontend using an authorized session and conservative traffic.
- [ ] Update observation dates and confidence labels.
- [ ] Do not treat a current `buildId` as documentation; it is ephemeral.
- [ ] Note any schema, locale, pagination, filter, or error-handling changes.
