---
title: agent-eval-harness
subtitle: A model-agnostic evaluation harness for multi-step agents
category: eval
status: Shipped
highlight: Claude Code plugin, v0.2.0
summary: Scores an agent over repeated runs, with pass@k metrics, calibrated LLM-as-judge scoring and grading of every step it takes.
result: Works fully offline with no API keys, so evaluations in CI stay deterministic.
stack: [Python, GitHub Actions, Claude Code]
featured: true
order: 2
---

## The problem

Grading only the final output of an agent hides brittle tool-calling trajectories, run-to-run variance and uncalibrated judge bias. An agent that reaches the right answer once, by a fragile path, looks the same as one that gets there every time.

## Approach

- **k-sample runs and pass@k.** Each task runs several times, so the score reflects how reliably the agent succeeds, not one lucky run.
- **Trajectory grading.** Step-by-step scorers grade the path the agent took, including its tool calls, not just where it ended.
- **Calibrated judges.** `judge.py` comes with a dedicated calibration script, so LLM-as-judge scores can be checked before they are trusted.
- **A regression gate.** An offline-capable GitHub Actions workflow fails the build on evaluation regressions.
