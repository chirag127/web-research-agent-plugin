# AGENTS.md: web-research-agent-plugin (ak-web-research)

A Claude Code plugin with two agents and two skills for cited web research.
Read [repository knowledge](./okf/index.md), [marketplace rules](../../AGENTS.md),
and [workspace rules](C:/ws/AGENTS.md).

## Layout

- `.claude-plugin/plugin.json`: the manifest.
- `agents/`: `researcher.md` (background, no write, shell, Monitor or
  worktree tools) and `spec-miner.md`.
- `skills/`: `research-with-citations/` and `look-up-library-docs/`, each
  with `references/`.
- `evals/`: eval cases for `claude plugin eval`.
- `tests/`: structure, frontmatter and privacy tests (node:test).
- `okf/`: OKF v0.3 notes.
- No `dist/` yet. The ak-gen generator writes it later. Never edit it by
  hand.

## Commands

Needs Node 23.6 or newer. Each command exits non-zero on failure.

| Job | Command |
| --- | --- |
| Install | `npm install` |
| Build | `npm run build` (type-only build, no emit) |
| Typecheck | `npm run typecheck` |
| Lint | `npm run lint` |
| Test | `npm test` |
| Validate plugin | `claude plugin validate .` |
| Evals | `claude plugin eval . --allow-tools WebFetch` |

Healthy output, tail only:

```text
$ npm run build
> tsc --noEmit

$ npm run typecheck
> tsc --noEmit

$ npm run lint
Checked 7 files in 19ms. No fixes applied.

$ npm test
ℹ pass 24
ℹ fail 0
ℹ skipped 1   (25 pass, 0 skipped when a denylist is present)

$ claude plugin validate .
✔ Validation passed
```

## Rules

- Keep skill descriptions to one line under 200 characters, and agent
  descriptions under 300. A test checks it.
- Skill names start with a verb and say their goal. The folder name and the
  frontmatter `name` match.
- Plugin agents may use only the supported frontmatter fields. A test
  checks it.
- Use model aliases only (`inherit`, `default`, `opus`, `sonnet`, `haiku`).
- Any hook added later must be `"async": true`.
- State goes in `CLAUDE_PLUGIN_DATA`, never `CLAUDE_PLUGIN_ROOT`.
- The repo is public. No private hosts, ports, paths, user names, internal
  model IDs, tokens or keys. The privacy test scans every text file.
- Private terms never go in this repo, not even as patterns. The privacy
  test loads them from a JSON file named by `PRIVACY_DENYLIST_FILE`, or
  from a gitignored `.privacy-denylist.json` in the repo root. The file is
  an array of `{ "label": "...", "pattern": "regex", "flags": "i" }`. The
  check is skipped when neither exists.
- Before any push or publish, the gate (pre-push hook or CI) must set
  `PRIVACY_DENYLIST_FILE`, so the denylist check never skips.
- Never weaken a test to get a pass. Fix the code.
- Short sentences in all docs.
