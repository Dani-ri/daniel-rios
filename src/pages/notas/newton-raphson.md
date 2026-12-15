---
layout: ../../layouts/NoteLayout.astro
nota: newton-raphson
title: Newton-Raphson multivariable
---

# Sistemas no lineales con el método de Newton-Raphson

Resolver sistemas de ecuaciones no lineales es una herramienta básica en ingeniería matemática, en optimización y en ciencia de datos. Aquí aplico el método de Newton-Raphson en varias variables.

## Fundamento matemático

El método de Newton-Raphson aproxima las raíces de una función de varias variables. Para un sistema $\mathbf f(\mathbf x) = \mathbf 0$, cada iteración usa la matriz jacobiana $J$:

$$\mathbf{x}_{k+1} = \mathbf{x}_k - J(\mathbf{x}_k)^{-1} \mathbf{f}(\mathbf{x}_k)$$

En la práctica no se calcula la inversa: se resuelve el sistema lineal $J(\mathbf x_k)\,\Delta\mathbf x = -\mathbf f(\mathbf x_k)$. Cerca de una raíz simple, la convergencia es cuadrática.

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
