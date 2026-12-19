---
title: Where neural networks meet physical laws
description: From particle detector design to physics-informed neural networks, and why failure handling matters as much as accuracy in physical AI.
date: 2026-12-10
tags: [Physical AI, SciML]
related: [cern-mwpc]
---

Before evaluation, my work was in experimental physics. For [CERN Beamline for Schools](/work/cern-mwpc/) I designed a multi-wire proportional chamber, a gas detector that locates charged particles, and wrote the interlock and fail-safe protocols for operating it in a beamline. Coursework in Lagrangian mechanics, differential equations and numerical methods followed. Both left me interested in where learning systems meet physical law.

## Physics-informed neural networks

A physics-informed neural network (PINN) is trained with a loss that includes the residual of a differential equation, evaluated at collocation points inside the domain, alongside any measured data. The network is pushed towards solutions that obey the physics even where there is no data.

Two parts of this interest me. The first is where to put the collocation points. Uniform sampling spends effort where the residual is already small; adaptive schemes resample points where it is largest, which matters for sharp fronts and boundary layers.

The second is conservation laws. A soft penalty in the loss does not guarantee that mass or energy is conserved. Building the constraint into the architecture or the discretization is stricter.

## Failure as a design input

Detector work is mostly about failure: what happens when the gas flow stops, a high-voltage supply trips or a reading drifts. The interlock logic has to fail safe. Physical AI faces the same problem, at larger scale and with learned components in the loop. The habits carry over: diagnostics on every control loop, and data pipelines that do not depend on one particular piece of hardware.

## Reading

<div class="refs">

1. Raissi, Perdikaris and Karniadakis, *Physics-informed neural networks: A deep learning framework for solving forward and inverse problems involving nonlinear partial differential equations*, Journal of Computational Physics 378 (2019).
2. Lu, Meng, Mao and Karniadakis, *DeepXDE: A deep learning library for solving differential equations*, SIAM Review 63 (2021). Introduces residual-based adaptive refinement of collocation points.

</div>
