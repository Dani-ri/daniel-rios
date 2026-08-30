---
layout: ../../layouts/Layout.astro
title: Stochastic Processes Notes
---

# Stochastic Processes & Monte Carlo

Estas son mis notas para la asignatura. Aquí combinamos teoría de la probabilidad con métodos numéricos.

## 1. Movimiento Browniano (Brownian Motion)

El movimiento Browniano estándar $B_t$ es un proceso estocástico en tiempo continuo que modela el movimiento aleatorio. Cumple con la propiedad de incrementos independientes y estacionarios, de modo que $B_t - B_s \sim \mathcal{N}(0, t-s)$.

La función de densidad de probabilidad para que el proceso alcance un valor $x$ en el instante $t$ se define con la siguiente ecuación:

$$
f(x, t) = \frac{1}{\sqrt{2\pi t}} e^{-\frac{x^2}{2t}}
$$

### Ecuación Diferencial Estocástica (SDE)

Un proceso de Itô general se puede describir mediante la ecuación diferencial:

$$
dX_t = \mu(X_t, t) dt + \sigma(X_t, t) dB_t
$$

Donde:
* $\mu(X_t, t)$ es el término de **deriva** (drift).
* $\sigma(X_t, t)$ es el término de **difusión** (volatilidad).

---
*Fin del apunte 1. (El Layout de la web le pondrá el botón de volver atrás automáticamente).*