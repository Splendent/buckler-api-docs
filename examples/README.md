# Node.js example

[`node-fetch.mjs`](node-fetch.mjs) is a dependency-free Node.js 20+ example. Despite its descriptive filename, it uses Node's built-in `fetch`; no `node-fetch` package is required.

The example:

- reads the session cookie, locale, and user agent from environment variables;
- discovers the current Next.js `buildId` from `__NEXT_DATA__`;
- refreshes the build ID and retries once after a `404`;
- checks HTTP errors, JSON content type, and embedded page status;
- fetches one play profile and prints only a minimized summary.

It does not sign in, download replays, store raw responses, or bypass access controls.

## Run

From the repository root:

```sh
cp .env.example .env
# Edit .env locally with your own authorized session. Never commit it.
node --env-file=.env examples/node-fetch.mjs 1000000001
```

`1000000001` is a fictional-format ID. Replace it with an ID you are permitted to query. Running the command makes requests to the public Buckler website; review the code, Capcom's current terms, and [ethical-use guidance](../docs/ethical-use.md) first.

Stop on authentication errors. On `429`, do not loop—wait substantially longer and reduce request frequency. For a real integration, add conservative caching and bounded exponential backoff for transient `5xx` responses.
