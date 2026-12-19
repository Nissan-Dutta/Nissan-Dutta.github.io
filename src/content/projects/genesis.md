---
title: genesis
subtitle: Rank uncertainty and power analysis for the ProteinGym DMS leaderboard
category: sciml
status: Shipped
summary: Measures how certain the rankings on the ProteinGym deep mutational scanning (DMS) substitution leaderboard are, and how much data it takes to tell two models apart.
result: Separates the rank differences on the leaderboard that are statistically robust from those that are not.
stack: [Python, ProteinGym]
links:
  - label: Repository
    href: https://github.com/Nissan-Dutta/genesis
    kind: code
featured: true
caseStudy: true
order: 3
---

## The problem

ProteinGym compares protein sequence models by how well their predictions correlate (Spearman’s ρ) with deep mutational scanning (DMS) assays, experiments that measure the effect of many mutations to a protein. The substitution leaderboard orders models by that raw correlation, without accounting for assay-level variance or statistical power. When neighboring models differ by a small amount, the order between them may not be distinguishable from noise.

## Approach

- **Rank confidence intervals.** Bootstrap resampling across the substitution assays gives an interval for each model’s rank, not only a point estimate.
- **Power analysis.** For a pair of models: how many assays would it take to detect the difference between them with 80% power? This minimum-sample calculation says whether the leaderboard could separate them at all.
- **Reproducible scripts.** The analysis is plain Python, so it can be rerun as the leaderboard changes.

## Where it leads

Genesis asks the same question as [EvalCI](/work/evalci/), for scientific benchmarks instead of model releases: is a difference larger than the noise? Both put the uncertainty next to the score, so a ranking is read with its error bars rather than from a single number.
