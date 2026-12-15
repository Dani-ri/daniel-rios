---
layout: ../../../layouts/CourseLayout.astro
slug: mna
curso: Master's in Mathematical Engineering, UCM, 2026-2027
---

## What it is about

Numerical methods for differential equations that cannot be solved by hand. The course goes from the simplest to the most general:

- **One-dimensional boundary value problems**: the shooting method, which turns them into initial value problems, and finite differences.
- **Conservation laws** $u_t + (a\,u)_x = 0$ with **finite volumes**: conservative schemes, the *upwind* flux and the CFL condition.
- **Parabolic problems** such as $v_t - v_{xx} + c\,v = f$ with **finite elements**: weak formulation, mass and stiffness matrices, and time-stepping methods such as Crank-Nicolson.

For each method three questions matter: whether it is stable, at what order it converges, and whether it preserves the properties of the continuous problem (mass, positivity).

## How I worked

Everything is in **MATLAB**. I handed in the final project as a single *live script* with the text, equations, code and figures together, and I always validated it against exact solutions: measuring the error and the order of convergence before trusting a simulation with no known solution.
