---
title: ollama-mcp-server
subtitle: A Model Context Protocol server for local and cloud Ollama
category: infra
status: Shipped
summary: Exposes Ollama’s chat, list, show, pull and embeddings as five standard MCP tools, with a deterministic test suite.
result: Switches between a local Ollama daemon and Ollama Cloud with no code changes.
stack: [Python, TypeScript, FastMCP, Ollama]
order: 7
---

Moving an MCP client between a local Ollama daemon and remote Ollama Cloud usually means code changes or separate server builds. I used twelve-factor configuration through environment variables instead, with sampling controls, a thinking toggle and strict JSON mode across all five tools.
