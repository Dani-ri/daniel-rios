---
layout: ../../../layouts/NoteLayout.astro
nota: procesos-estocasticos
title: Stochastic processes
---

# Stochastic processes and Monte Carlo

My notes on stochastic processes, where probability theory meets numerical methods.

## 1. Brownian motion

Standard Brownian motion $B_t$ is a continuous-time stochastic process that models random motion. It has independent and stationary increments, so that $B_t - B_s \sim \mathcal{N}(0, t-s)$.

The probability density of the process taking the value $x$ at time $t$ is

$$
f(x, t) = \frac{1}{\sqrt{2\pi t}} e^{-\frac{x^2}{2t}}
$$

### Stochastic differential equations

A general Itô process is described by the differential equation

$$
dX_t = \mu(X_t, t)\, dt + \sigma(X_t, t)\, dB_t
$$

where:

* $\mu(X_t, t)$ is the **drift** term.
* $\sigma(X_t, t)$ is the **diffusion** term (the volatility).
