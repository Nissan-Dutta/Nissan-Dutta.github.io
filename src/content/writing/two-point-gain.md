---
title: Is a two-point gain on 250 items real?
description: Most leaderboard comparisons report a point estimate and nothing else. A worked example of why a two-point gain on a small benchmark is usually noise, and what to do instead.
date: 2026-12-10
tags: [Evaluation, Statistics]
related: [evalci, genesis]
---

Here is a common situation. A team evaluates a new checkpoint on 250 benchmark items. Accuracy moves from 76.0% to 78.0%, the dashboard turns green, and the change ships. Was it an improvement?

## The arithmetic

The standard error of one accuracy measured on 250 items is √(0.76 × 0.24 / 250), about 2.7 percentage points. If you treat the two runs as independent samples, the standard error of the *difference* is about 3.8 points, and its 95% confidence interval runs from −5.4 to +9.4 points. A two-point gain sits comfortably inside it.

Independence is the wrong model, though. Both checkpoints answered the same 250 items, and an item that is hard for one is usually hard for the other. A paired comparison uses that: only the items where the two models disagree carry information about which is better. With a correlation of 0.65 between the two models' item-level correctness, the paired interval shrinks to −2.4 to +6.4 points (p = 0.37). Narrower, and still not a result. Detecting a true two-point gain with 80% power at that correlation would take about 2,400 items.

You can change these numbers in the [simulator](/#simulator).

## What helps

1. **Pair the test.** Compare the models item by item. McNemar's test works directly on the discordant pairs, and the paired interval is often far narrower than the unpaired one.
2. **Put an interval on every number.** Bootstrapping over items gives a confidence interval for the difference without assuming normality.
3. **Respect clusters.** Turns of one conversation, or variants generated from one template, are not independent items. Cluster-robust standard errors keep the variance from being understated.
4. **Do the power analysis first.** If a benchmark cannot detect the effect you care about, no single run will tell you whether you got it.

## What I'm building

Most public AI leaderboards, and the deep mutational scanning (DMS) benchmarks used to compare protein models, rank models by point estimates without power analysis or cluster-robust standard errors. With Bhone Myint Myat, a mathematician at the University of Chicago, I am building [EvalCI](/work/evalci/), which puts these tests into CI, and [genesis](/work/genesis/), which measures rank uncertainty on the ProteinGym DMS leaderboard. The aim is that model releases and scientific benchmarks are gated by paired hypothesis tests rather than single-seed luck.

Next on my list: reanalyzing comparisons published at NeurIPS, and predictive evaluation.
