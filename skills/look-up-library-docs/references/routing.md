# Lookup routing

| Job | First choice | Fallback | Tag when done |
| --- | --- | --- | --- |
| Library or framework API, options, defaults | Context7 `query-docs` | WebFetch of the official docs | `[VERIFIED]` with the doc URL |
| Upgrade, migration or a library error message | Context7 for the target version | Changelog or release notes | `[VERIFIED]` |
| Porting code to another library or dialect | Context7 for the library you port to | Official docs | `[VERIFIED]` |
| "Which one should I use?" | Context7 for each candidate, then compare | Sonar research tier | `[VERIFIED]` per fact |
| One GitHub repo's docs | `gh` README and `docs/` | WebFetch of raw files | `[VERIFIED]` with file URL |
| Price, quota, limit or rule | `curl` the official API, or WebFetch the official page | None. Report it unverified | `[VERIFIED]` or "Not verified" |
| Broad web question | Sonar search tier (`research-with-citations` skill) | WebFetch of primary pages | `[LIKELY]` until checked |

## Context7

- Step 1: `resolve-library-id` with `libraryName` and a short `query`.
- Step 2: `query-docs` with the `/org/project` ID, one concept per query.
- When the project pins a version, put the version in the `query` text, or
  use a versioned library ID if `resolve-library-id` returns one.
- At most 3 calls per question.
- Never send private code, credentials or personal data in a query.

## gh for one repo

```bash
gh repo view OWNER/REPO
gh api repos/OWNER/REPO/readme -H "Accept: application/vnd.github.raw"
gh api repos/OWNER/REPO/contents/docs
gh api repos/OWNER/REPO/contents/docs/PAGE.md -H "Accept: application/vnd.github.raw"
gh release list --repo OWNER/REPO --limit 5
```

Without `gh`, WebFetch `https://raw.githubusercontent.com/OWNER/REPO/HEAD/README.md`.

## Final checks

- Prices and limits change. Check the official page on the day you decide.
- Paste the exact line or field you relied on.
- Write the date checked next to the claim.
