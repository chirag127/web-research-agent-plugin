# Evidence tags

Tag every claim in a research report. Put the tag after the source.

| Tag | Meaning | Needs |
| --- | --- | --- |
| `[VERIFIED]` | Read on a primary page, in a local file, or in real command output | A URL or `path:line`, and the date checked |
| `[LIKELY]` | From a secondary source, a summary, or one non-primary source | A URL, and why it is not verified |
| `[GUESS]` | Your inference with no source | A short reason. Keep these rare |

## Rules

- Never upgrade a tag without new evidence.
- A search-tool summary is `[LIKELY]` until you read the cited page.
- Mark a claim `[VERIFIED]` only for what the page says, not for your
  reading between the lines.
- Never decide money, security or data on a `[LIKELY]` or `[GUESS]` claim.

## Report shape

```text
<Answer in one to three sentences.>

Findings
- <claim> - <URL or path:line> - [VERIFIED] - checked YYYY-MM-DD
- <claim> - <URL> - [LIKELY] - secondary source only

Conflicts
- <source A> says X; <source B> says Y; <which wins and why>

Not verified
- <claim> - <why>
```
