---
layout: ../../layouts/NoteLayout.astro
nota: procesos-estocasticos
title: Procesos estocásticos
---

# Procesos estocásticos y Monte Carlo

Mis notas sobre procesos estocásticos, donde la teoría de la probabilidad se combina con los métodos numéricos.

## 1. Movimiento browniano

El movimiento browniano estándar $B_t$ es un proceso estocástico en tiempo continuo que modela el movimiento aleatorio. Tiene incrementos independientes y estacionarios, de modo que $B_t - B_s \sim \mathcal{N}(0, t-s)$.

La densidad de probabilidad de que el proceso valga $x$ en el instante $t$ es

$$
f(x, t) = \frac{1}{\sqrt{2\pi t}} e^{-\frac{x^2}{2t}}
$$

### Ecuaciones diferenciales estocásticas

Un proceso de Itô general se describe con la ecuación diferencial

$$
dX_t = \mu(X_t, t)\, dt + \sigma(X_t, t)\, dB_t
$$

donde:

* $\mu(X_t, t)$ es el término de **deriva**.
* $\sigma(X_t, t)$ es el término de **difusión** (la volatilidad).
