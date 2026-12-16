---
layout: ../../../layouts/CourseLayout.astro
slug: tao
curso: Master's in Mathematical Engineering, UCM, 2026-2027
---

## What it is about

The course studies how to solve optimization problems that are too large, or too combinatorial, to tackle with a generic solver alone. Two lines of work cross paths in the assignments:

- **Linear programming** as a modeling tool: problems that do not look linear (the largest ball inside a polyhedron, the range of values a hidden figure can take) are rewritten as $\max\{c^\top x : Ax \le b\}$ and solved exactly, with their dual as a certificate.
- **Heuristics and metaheuristics** for NP-hard problems such as set covering, $\min\{c^\top x : Ax \ge \mathbf 1,\ x\in\{0,1\}^n\}$: greedy algorithms with theoretical guarantees, neighborhood-based local search, GRASP, tabu search and variable neighborhood search.

## How I worked

The heuristics assignments are written in **C**, following the algorithms from the lecture notes and with the matrix stored in sparse format, and the linear programming ones in **Python** with SciPy and the HiGHS solver. In all of them I tried to check the result by an independent route: the exact optimum from a solver to measure how far the heuristics are, the 40-digit or closed-form solution for the Chebyshev center, and a maximum flow for the table intervals.
