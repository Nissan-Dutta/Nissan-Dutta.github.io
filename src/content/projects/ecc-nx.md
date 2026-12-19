---
title: ecc-nx
subtitle: A curated agentic-engineering toolkit for Claude Code and Cursor
category: infra
status: Shipped
summary: "Cuts a 249\u2011skill, 63\u2011agent, 79\u2011command distribution down to a 43\u2011skill, 19\u2011agent, 13\u2011command engineering pack."
result: 82% fewer skills, while still covering eval harnesses, MCP servers, TDD and security review.
stack: [Claude Code, Cursor, Agent skills]
order: 8
---

Large agent-skill collections suffer from context-window bloat, conflicting instructions and unverified boilerplate. I cut the collection down to what earns its place and wrote the core identity layer, the `CLAUDE.md` and `RULES.md` files that set research-first, eval-first defaults. One codebase installs cleanly into either tool.
