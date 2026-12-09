# Changelog

All notable changes to ak-web-research are listed here.

## 0.3.0 - 2026-12-09

- Remove the `look-up-library-docs` skill, its `look-up-docs-before-code`
  eval and its test entry. The Context7 plugin does the same job.
- `research-with-citations` now points library docs lookups to Context7.
- The `ignores-trivial-edit` eval checks only `research-with-citations`.
- `researcher` also denies `Monitor`, `EnterWorktree`, `ExitWorktree` and
  `REPL`. Background subagents keep these, and `Monitor` runs shell
  commands. A test checks the full deny list.
- Docs no longer claim the researcher is fully read-only. It inherits MCP
  tools, so a write-capable MCP server stays reachable.
- Add `npm run build` (`tsc --noEmit`).
- Note that `dist/` comes later from the ak-gen generator.

## 0.2.0 - 2026-12-09

- Plugin renamed from ak-research to ak-web-research.
- Repository is now `chirag127/web-research-agent-plugin`.
- Skill `research` is now `research-with-citations`.
- Skill `docs-lookup` is now `look-up-library-docs`.
- Eval case `docs-lookup-before-code` is now `look-up-docs-before-code`.
- Skill descriptions are one line under 200 characters. A test checks it.
- No merges into this plugin.

## 0.1.0 - 2026-12-09

- First release.
- Agents: `researcher` (background, cannot write) and `spec-miner`.
- Skills: `research` (Sonar tiers, source check, evidence tags) and
  `docs-lookup` (Context7, gh, official pages).
- Eval cases: `research-cites-sources`, `docs-lookup-before-code`,
  `ignores-trivial-edit`.
- Structure, frontmatter and privacy tests.
