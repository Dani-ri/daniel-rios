---
layout: ../../../layouts/NoteLayout.astro
nota: newton-raphson
title: Multivariate Newton-Raphson
---

# Nonlinear systems with Newton-Raphson

Solving systems of nonlinear equations is a basic tool in mathematical engineering, optimization and data science. Here I apply the Newton-Raphson method in several variables.

## The mathematics

The Newton-Raphson method approximates the roots of a function of several variables. For a system $\mathbf f(\mathbf x) = \mathbf 0$, each iteration uses the Jacobian matrix $J$:

$$\mathbf{x}_{k+1} = \mathbf{x}_k - J(\mathbf{x}_k)^{-1} \mathbf{f}(\mathbf{x}_k)$$

In practice the inverse is never computed: the linear system $J(\mathbf x_k)\,\Delta\mathbf x = -\mathbf f(\mathbf x_k)$ is solved instead. Near a simple root, convergence is quadratic.

## Implementation in Python

```python
import numpy as np

def newton_raphson(f, J, x0, tol=1e-5, max_iter=50):
    x = x0
    for i in range(max_iter):
        # Solve the linear system J * delta_x = -f(x)
        delta_x = np.linalg.solve(J(x), -f(x))
        x = x + delta_x
        if np.linalg.norm(delta_x) < tol:
            print(f"Converged in {i} iterations.")
            return x
    raise ValueError("The method did not converge")
```
