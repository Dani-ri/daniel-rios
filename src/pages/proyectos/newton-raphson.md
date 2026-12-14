---
layout: ../../layouts/Layout.astro
title: Newton-Raphson Multivariable
---

# Resolución de Sistemas No Lineales por Newton-Raphson

En este proyecto aplicamos métodos numéricos para resolver sistemas de ecuaciones no lineales complejas, una herramienta fundamental en la ingeniería matemática, la optimización y la ciencia de datos.

## Fundamento Matemático

El método de Newton-Raphson se utiliza para encontrar aproximaciones de las raíces de una función multivariable. Para un sistema de ecuaciones no lineales, la actualización iterativa mediante el cálculo de la matriz Jacobiana $J$ se define como:

$$\mathbf{x}_{k+1} = \mathbf{x}_k - J(\mathbf{x}_k)^{-1} \mathbf{f}(\mathbf{x}_k)$$

Esta formulación matricial nos permite resolver problemas de alta dimensionalidad convergiendo rápidamente a la solución exacta.

## Implementación en Python

```python
import numpy as np

def newton_raphson(f, J, x0, tol=1e-5, max_iter=50):
    x = x0
    for i in range(max_iter):
        # Resolvemos el sistema lineal J * delta_x = -f(x)
        delta_x = np.linalg.solve(J(x), -f(x))
        x = x + delta_x
        if np.linalg.norm(delta_x) < tol:
            print(f"Convergencia en {i} iteraciones.")
            return x
    raise ValueError("El método no convergió")
```
