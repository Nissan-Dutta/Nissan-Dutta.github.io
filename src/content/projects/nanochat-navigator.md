---
title: nanochat-navigator
subtitle: A source-level architecture map of Karpathy's nanochat
category: infra
status: Systems study
summary: Maps Andrej Karpathy's nanochat LLM pipeline, from source, into an artifact dependency graph, a list of footguns and 11 concrete modification recipes.
result: 11 end-to-end modification recipes and a full artifact-invalidation dependency graph.
stack: [PyTorch internals, Muon / NorMuon, Sliding-window attention, FlashAttention-3]
links:
  - label: GitHub (Nissan-Dutta/Nissan-Dutta.github.io)
    href: https://github.com/Nissan-Dutta/Nissan-Dutta.github.io
    kind: profile
order: 6
---

## The problem

Changing a training or inference pipeline often breaks downstream artifacts, or causes silent performance regressions when an attention kernel quietly falls back from FlashAttention-3 to PyTorch's SDPA.

## Approach

Read [nanochat](https://github.com/karpathy/nanochat) from source and documented:

- the Muon and NorMuon optimizer internals;
- sliding-window attention, with its FlashAttention-3 and SDPA fallback paths;
- value embeddings;
- which artifacts each stage produces and what invalidates them.

## Result

A full artifact-invalidation dependency graph, a list of footguns, and 11 end-to-end modification recipes. Related note: [Reading inference engines from source](/writing/inference-from-source/).
