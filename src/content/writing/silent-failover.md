---
title: Silent failover is a benchmark bug
description: API routers that fall back to another model when one is rate-limited quietly corrupt benchmark scores. What I found running Bangla benchmarks across three providers, and how to prevent it.
date: 2026-12-10
tags: [Evaluation, Multilingual]
related: [bangla-bench]
---

While running Bangla multiple-choice benchmarks across NVIDIA NIM, DeepSeek and Perplexity for [bangla-bench](/work/bangla-bench/), I found that a score was not always measuring the model whose name was on it.

## How it happens

Production routers such as LiteLLM can be configured with fallbacks: when the requested model is rate-limited or errors, the request goes to another model. That is the right behavior for an application. For a benchmark it is a silent bug. The run completes, the accuracy is reported under the requested model's name, and part of it was earned by a different model. Nothing errors, so nobody notices.

I showed that this corrupts benchmark accuracy unless each provider is isolated on its own leaderboard driver.

## How to prevent it

bangla-bench does two things:

- **One driver per provider, with no fallback.** A request reaches the intended model or fails loudly.
- **Retry, don't reroute.** Rate limits get exponential backoff, and every retry is logged.

Two more checks are cheap and worth adding to any evaluation harness:

- **Check what answered.** Record the model identifier returned with every response and compare it with the one requested.
- **Keep the raw responses.** For each item, store the provider, model, timestamp and raw output, so a suspicious score can be traced.

## A second silent failure: rendering

Bengali and Arabic text can fail silently too. Bengali conjuncts are formed with the hasanta (virama) and drawn by the font's shaping engine; when shaping breaks, a conjunct falls apart into separate letters with a visible hasanta. Arabic letters take different forms at the start, middle and end of a word, and broken shaping shows them in isolation. Neither raises an error. I build browser-driving QA agents that check how Bengali and Arabic text actually renders in live apps, so broken ligatures are caught before users see them.

Next: deterministic failover auditing, Indic and Bengali tokenization, and visual verification of Unicode rendering.
