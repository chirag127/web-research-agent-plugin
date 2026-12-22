---
type: Policy
title: ak-web-research design decisions
description: The choices behind the ak-web-research agents and skills, with dates.
tags: [research, decisions]
generated: { by: "omp/gemini-4-carbon", at: "2026-12-22T20:00:00Z" }
---

# ak-web-research design decisions

## 2026-12-09: names say the goal

- Decision: the plugin is `ak-web-research`. The skills are
  `research-with-citations` and `look-up-library-docs`.
- Why: plugin and skill names must say their goal. Skill names start with a
  verb.
- Cost if wrong: users of 0.1.0 reinstall under the new name.

## 2026-12-09: researcher has no `tools` list

- Decision: `researcher` sets `disallowedTools: Write, Edit, NotebookEdit,
  Bash, PowerShell, Monitor, EnterWorktree, ExitWorktree, REPL` and no
  `tools` list.
- Why: MCP server names differ per user and per plugin. A fixed list such as
  `mcp__<server>__*` would break for anyone whose server has another name.
- Why the extra denies: a background subagent keeps `Monitor`,
  `EnterWorktree`, `ExitWorktree` and `REPL`. `Monitor` runs shell commands
  like Bash. Worktree tools change the repo. So all four are denied.
- Cost if wrong: the agent inherits every MCP tool. A write-capable MCP
  server stays reachable. It is not a full read-only guarantee. The prompt
  limits it to search, fetch and docs tools. Users can deny a server in
  their permission rules.
- Source: subagent `tools` and `disallowedTools` fields and the background
  tool list, <https://code.claude.com/docs/en/sub-agents> (checked
  2026-12-09).

## 2026-12-09: dist/ comes later

- Decision: there is no `dist/` folder yet.
- Why: the ak-gen generator will write `dist/` for other agent CLIs later.
  Nobody edits `dist/` by hand.

## 2026-12-09: privacy denylist before publishing

- Decision: the private-denylist test skips in a plain `npm test`. The
  pre-push or CI gate must set `PRIVACY_DENYLIST_FILE`.
- Why: private terms never live in this public repo. When the variable is
  set and the file is missing, the test fails, so the gate cannot skip it.

## 2026-12-09: match search tools by role

- Decision: skills name tiers (search, research, deep research), not exact
  tool names.
- Why: Sonar MCP servers name their tools differently.

## 2026-12-09: never assume WebSearch

- Decision: the skills fall back to WebFetch of primary pages.
- Why: WebSearch is not available on every model provider or gateway.

## 2026-12-09: model alias only

- Decision: both agents use `model: inherit`. No raw model IDs.
- Why: the plugin is public; users pick their own model.
