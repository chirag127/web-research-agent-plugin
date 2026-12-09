# Sonar search tiers

Perplexity Sonar models answer with web citations. Many MCP servers wrap
them. Tool names differ by server, so match them by role.

| Tier | Typical tool name | Typical Sonar model | Use it for | Cost and time |
| --- | --- | --- | --- | --- |
| Search | `*search` | `sonar` | One quick fact, a version, a link | Cheapest, seconds |
| Research | `*research` | `sonar-pro` or `sonar-reasoning-pro` | Several sources to weigh, a short summary | Higher, tens of seconds |
| Deep research | `*deep_research` | `sonar-deep-research` | A full, saved, multi-source report | Highest, minutes |

Model names are Perplexity's public names. Check the server's own tool list
for the real names before you call one.

## Escalation

1. Start with the search tier.
2. Move to the research tier only when one search leaves a conflict or a gap.
3. Use deep research only when the user or delegator asks for a full report.
4. After any tier, confirm key numbers on the primary page
   (`source-check.md`).

## Fallbacks

- No Sonar server: use WebFetch on primary pages (official docs, changelogs,
  release notes, the GitHub repo).
- WebSearch: use it only when the session lists it. Some providers and
  gateways do not support it.
- Say in the report which tools were missing or failed.

## Query hygiene

- Ask about public facts only.
- Never include private code, credentials, internal hostnames, user names,
  employer names or transcripts.
- Name the product and the version you care about.
- Ask for sources and dates.
