---
description: Writing code against a library should trigger look-up-library-docs before any code is written.
max_turns: 20
timeout_seconds: 600
allowed_tools: [Read, Glob, Grep, Skill]
---

Write a short TypeScript snippet that validates a user object with Zod 4: email must be a valid email, age an integer of at least 18. Use the current Zod 4 API, not the old one.
