---
title: ecc-nx
subtitle: A curated agentic-engineering toolkit for Claude Code and Cursor
category: infra
status: Shipped
summary: Distilled a 249-skill, 63-agent, 79-command distribution into a 43-skill, 19-agent, 13-command engineering pack that works in both Claude Code and Cursor.
result: 82% fewer skills, while still covering eval harnesses, MCP servers, TDD and security review.
stack: [Claude Code, Cursor, Agent skills]
order: 8
---

Large agent-skill collections suffer from context-window bloat, conflicting instructions and unverified boilerplate. I cut the collection down to what earns its place and wrote the core identity layer, the `CLAUDE.md` and `RULES.md` files that set research-first, eval-first defaults. One codebase installs cleanly into both Claude Code and Cursor.
