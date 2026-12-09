---
description: A plain rename request needs no research; the research skill should not fire.
max_turns: 10
allowed_tools: [Read, Glob, Grep, Skill]
---

In this snippet, rename the variable `cnt` to `count` and give me the result:

```js
let cnt = 0;
for (const x of items) cnt += x;
console.log(cnt);
```
