---
name: look-up-library-docs
description: Look up current docs before writing code against a library or stating a fact about it. Routes to Context7, gh, the official page or Sonar.
---

# Docs lookup

Training data goes stale. Look up a library before you write code with it or
state a fact about its API, options, defaults, limits or versions.

## Pick the tool

See `references/routing.md` for the full table and commands.

| Job | Tool |
| --- | --- |
| Library or framework docs | Context7 |
| Docs for one GitHub repo | Its README and `docs/` through `gh` or WebFetch |
| Final check on a price, limit or rule | `curl` the official API, or WebFetch the official page |
| Broad web questions | Sonar, through the `research-with-citations` skill |

## Context7 in two steps

1. `resolve-library-id` with the library name. Pick by name match, source
   reputation and snippet count.
2. `query-docs` with that ID, one concept per query. For the version the
   project uses (from `package.json`, a lockfile or the user), put the
   version in the `query` text, or use a versioned library ID if
   `resolve-library-id` returns one.

Make at most 3 Context7 calls per question.

## Skip the lookup

- Edits that use only the library APIs already in the code.
- General concepts and core language syntax.
- Docs the user pasted or that you already fetched in this session.

## When a tool fails

Say which tool failed and what you did not check. Fall back to WebFetch of
the official docs. Do not retry after a quota or sign-in error.
