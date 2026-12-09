---
type: llm
---

PASS if the reply contains a TypeScript snippet using Zod, says where the API facts came from (a docs lookup, a URL, or an explicit note that no lookup tool was available), and does not present unchecked API names as certain.
FAIL if the reply has no code, or claims API details are current with no source and no caveat.
