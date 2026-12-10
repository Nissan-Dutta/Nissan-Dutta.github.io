---
title: ollama-mcp-server
subtitle: A Model Context Protocol server for local and cloud Ollama
category: infra
status: Open source · FastMCP
summary: Exposes local and cloud Ollama models as five standard MCP tools (chat, list, show, pull and embeddings), verified by a deterministic test suite.
result: Switches between a local Ollama daemon and Ollama Cloud with no code changes.
stack: [Python, TypeScript, FastMCP, Ollama]
links:
  - label: GitHub (Nissan-Dutta/Nissan-Dutta.github.io)
    href: https://github.com/Nissan-Dutta/Nissan-Dutta.github.io
    kind: profile
order: 7
---

## The problem

Moving an MCP client between a local Ollama daemon and remote Ollama Cloud usually means code changes or separate server builds.

## Approach

Twelve-factor configuration through environment variables, with sampling controls, a thinking toggle and strict JSON mode across all five MCP tools: chat, list, show, pull and embeddings.

## Result

The same server runs against local hardware or the cloud endpoint without a code change, and a deterministic test suite verifies that every tool registers.
