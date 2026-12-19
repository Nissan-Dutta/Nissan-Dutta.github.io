---
title: Reading inference engines from source
description: Notes on how vLLM, SGLang and TensorRT-LLM work around the memory-bandwidth bottleneck of autoregressive generation, and the questions I am following up.
date: 2026-12-10
tags: [Inference, Systems]
related: [nanochat-navigator]
---

Autoregressive generation produces one token per forward pass. At small batch sizes, each pass is dominated by moving the weights and the KV cache through memory rather than by arithmetic, so generation is bound by memory bandwidth. Most of the ideas in modern serving engines are ways around that. I have been studying how [vLLM](https://github.com/vllm-project/vllm), [SGLang](https://github.com/sgl-project/sglang) and [TensorRT-LLM](https://github.com/NVIDIA/TensorRT-LLM) implement them by reading the source rather than the documentation.

## What I’m looking at

- **Continuous batching.** Scheduling at the level of individual decoding steps, so finished sequences leave the batch and new ones join without waiting for the whole batch to drain.
- **Paged KV cache.** Storing the attention cache in fixed-size blocks, like virtual-memory pages, so memory is not reserved up front for the longest possible sequence, and requests with a common prefix can share blocks.
- **Speculative decoding.** A cheap draft proposes several tokens and the target model verifies them in a single pass, with an acceptance rule that leaves the target’s output distribution unchanged.
- **Multi-token prediction.** Training extra heads to predict several future tokens at once, which can also provide the draft for speculative decoding.

On the training side, I mapped Andrej Karpathy’s [nanochat](https://github.com/karpathy/nanochat) from source, including the Muon and NorMuon optimizers, sliding-window attention with its FlashAttention-3 and SDPA fallbacks, and value embeddings. That map is [<span class="nobreak">nanochat-navigator</span>](/work/nanochat-navigator/).

## Open questions

Three questions I am following up. The first is about KV-cache paging: how should pages be shared and evicted when many requests reuse long prefixes? The second is about multi-token prediction: how much of its speed-up survives under continuous batching at high load, when the GPU is already busy?

The third is about reproducible serving benchmarks. Can a comparison between engines measure the engines rather than the setup? This is the evaluation question from [the post on noise](/writing/two-point-gain/), applied to systems.

## Source code

<div class="refs">

1. vLLM. [github.com/vllm-project/vllm](https://github.com/vllm-project/vllm)
2. SGLang. [github.com/sgl-project/sglang](https://github.com/sgl-project/sglang)
3. TensorRT-LLM, NVIDIA. [github.com/NVIDIA/TensorRT-LLM](https://github.com/NVIDIA/TensorRT-LLM)
4. nanochat, Andrej Karpathy. [github.com/karpathy/nanochat](https://github.com/karpathy/nanochat)

</div>

## Background reading

<div class="refs">

1. Yu et al., *Orca: A Distributed Serving System for Transformer-Based Generative Models*, OSDI 2022. Iteration-level scheduling.
2. Kwon et al., *Efficient Memory Management for Large Language Model Serving with PagedAttention*, SOSP 2023. [arXiv:2309.06180](https://arxiv.org/abs/2309.06180)
3. Leviathan, Kalman and Matias, *Fast Inference from Transformers via Speculative Decoding*, ICML 2023. [arXiv:2211.17192](https://arxiv.org/abs/2211.17192)
4. Zheng et al., *SGLang: Efficient Execution of Structured Language Model Programs*, NeurIPS 2024. [arXiv:2312.07104](https://arxiv.org/abs/2312.07104)
5. Gloeckle et al., *Better & Faster Large Language Models via Multi-token Prediction*, ICML 2024. [arXiv:2404.19737](https://arxiv.org/abs/2404.19737)

</div>
