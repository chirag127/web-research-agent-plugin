# Changelog

All notable changes to ak-web-research are listed here.

## 0.4.0 - 2026-12-09

- Bring back the `look-up-library-docs` skill (user decision).
- Ship the Context7 MCP server in this plugin (`.mcp.json`), so the
  separate Context7 plugin is no longer needed. No `alwaysLoad`.
- Checked alternatives (GitMCP, DeepWiki, Docfork, Ref, Nia, mcpdoc, Grounded
  Docs): Context7 stays the best turnkey version-aware docs lookup.

## Unreleased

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
