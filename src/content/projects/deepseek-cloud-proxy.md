---
title: deepseek-cloud-proxy and Erratum
subtitle: An inference routing proxy and research reanalysis tooling
category: infra
status: Public repository
summary: A lightweight Python proxy for routing DeepSeek API requests, alongside Erratum, tooling for reanalyzing scientific benchmarks and auditing their errors.
stack: [Python, API proxy, Research verification]
links:
  - label: Repository
    href: https://github.com/nissandutta31-maker/deepseek-cloud-proxy
    kind: code
order: 10
---

## The problem

Evaluating frontier reasoning models across different cloud endpoints needs requests normalized in one place, with latency and errors logged consistently.

## Approach

A small Python proxy layer that normalizes requests, plus automated error-tracking utilities for empirical LLM evaluation workflows.

## Result

Both are active repositories. The proxy is public at [github.com/nissandutta31-maker/deepseek-cloud-proxy](https://github.com/nissandutta31-maker/deepseek-cloud-proxy).
