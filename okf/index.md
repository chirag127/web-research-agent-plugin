---
okf_version: "0.3"
type: Index
title: ak-web-research plugin knowledge
description: Durable notes for the ak-web-research plugin, its agents, skills and design decisions.
tags: [research, plugin, claude-code]
license: MIT
---

# ak-web-research plugin knowledge

- [Decisions](decisions.md): why the researcher has no `tools` list and
  which tools it denies, why search tools are matched by role, why
  WebSearch is never assumed, why the plugin and skills were renamed, why the docs lookup skill was
  removed, why
  `dist/` comes later, and when the privacy denylist must be set.
- Components: `agents/researcher.md`, `agents/spec-miner.md`,
  `skills/research-with-citations/`.
- Checks: see `AGENTS.md` for build, test and lint commands.
