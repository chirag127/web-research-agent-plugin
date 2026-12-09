# web-research-agent-plugin (ak-web-research)

Cited web research for Claude Code and other coding agents.

It gives Claude one way to find current facts. Every claim gets a source (a
URL or `path:line`) and an evidence tag: `[VERIFIED]`, `[LIKELY]` or
`[GUESS]`.

## Install (Claude Code)

```text
/plugin marketplace add chirag127/agent-plugins
/plugin install ak-web-research@agent-plugins
```

Needs Claude Code 2.1.331 or newer.

## Components

### Agents

| Agent | What it does |
| --- | --- |
| `researcher` | Web and docs research in the background. Returns a short report with sources and tags. It has no file-write, shell, Monitor, worktree or REPL tools. |
| `spec-miner` | Mines the behavior that code enforces into OpenSpec-style `openspec/specs/<capability>/spec.md` files. Bash is for read-only commands. |

The `researcher` sets no `tools` list on purpose. It inherits every search
and docs MCP server you have, whatever its name. It denies `Write`, `Edit`,
`NotebookEdit`, `Bash`, `PowerShell`, `Monitor`, `EnterWorktree`,
`ExitWorktree` and `REPL`.

It is not fully read-only. It inherits all your MCP tools, so a
write-capable MCP server stays reachable. Its prompt tells it to use only
search, fetch and docs tools. To block a server, add its tools to your
permission deny rules.

Both agents use `model: inherit`, so they run on your session's model.

### Skills

| Skill | What it does |
| --- | --- |
| `research-with-citations` | Picks a Sonar search tier, checks key claims on primary pages and tags each claim. |
| `look-up-library-docs` | Routes lookups: Context7 for library docs, `gh` for one repo, the official page for prices and limits, Sonar for broad questions. |

### Works best with

These are optional. The plugin says so when a tool is missing and falls back
to WebFetch of primary pages.

- A Context7 MCP server, for library docs.
- A Perplexity Sonar MCP server, for web search.
- The GitHub CLI (`gh`), for one repo's docs.

WebSearch is not available on every model provider. The skills never assume
it.

### Evals

Three cases under `evals/`. Run them with:

```text
claude plugin eval . --allow-tools WebFetch
```

`allowed_tools` in a case pre-approves only read-only tools. The two
research cases need WebFetch, so grant it with `--allow-tools`. Without
it, those cases run with no WebFetch.

## Develop

Needs Node 23.6 or newer (native TypeScript).

```text
npm install
npm run typecheck
npm run lint
npm test
claude plugin validate .
```

## Credits

- `spec-miner` is adapted from the ECC agents by affaan-m:
  <https://github.com/affaan-m/ECC> (MIT).
- The spec layout follows OpenSpec: <https://github.com/Fission-AI/OpenSpec>.
- Library docs lookups use Context7 by Upstash:
  <https://github.com/upstash/context7>.
- Search tiers map to Perplexity Sonar models:
  <https://docs.perplexity.ai/>.
- Plugin, agent, skill and eval formats follow the Claude Code docs:
  <https://code.claude.com/docs>.

## License

MIT. See `LICENSE`.
