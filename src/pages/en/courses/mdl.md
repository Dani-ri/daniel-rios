---
layout: ../../../layouts/CourseLayout.astro
slug: mdl
curso: Master's in Mathematical Engineering, UCM, 2026-2027
---

## What it is about

Optimization models for logistics decisions in which all the data are known in advance: where to open facilities, how to split demand, which paths to take and in what order to visit customers. The course combines two approaches:

- **Graph algorithms** that solve a specific problem exactly and efficiently: shortest paths (Dijkstra), minimum spanning trees (Prim, Kruskal) and flows.
- **Integer linear programming** for whatever has no dedicated algorithm: binary variables that open a warehouse or use an arc, capacity constraints of the form $\sum_j x_{ij} \le K_i\,y_i$, and linearizations with $M$ constants for time windows and loads.

## How I worked

The models are written in **GAMS**, which forces you to separate sets, data, variables and equations just as on paper, and some of them also in **Excel Solver** to cross-check the solution. In the graphs assignment I programmed Dijkstra's and Prim's algorithms inside GAMS, a language that was not designed for that, in a general way and separate from the data of each exercise.
