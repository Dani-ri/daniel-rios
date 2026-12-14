---
layout: ../../layouts/CourseLayout.astro
slug: mdl
curso: Máster en Ingeniería Matemática, UCM, curso 2026-2027
---

## De qué trata

Modelos de optimización para decisiones logísticas en las que todos los datos se conocen de antemano: dónde abrir instalaciones, cómo repartir la demanda, por qué caminos ir y en qué orden visitar a los clientes. La asignatura combina dos enfoques:

- **Algoritmos sobre grafos** que resuelven un problema concreto de forma exacta y eficiente: caminos mínimos (Dijkstra), árboles generadores mínimos (Prim, Kruskal) y flujos.
- **Programación lineal entera** para lo que no tiene un algoritmo propio: variables binarias que abren un almacén o usan un arco, restricciones de capacidad del tipo $\sum_j x_{ij} \le K_i\,y_i$ y linealizaciones con constantes $M$ para ventanas de tiempo y cargas.

## Cómo he trabajado

Los modelos están escritos en **GAMS**, que obliga a separar conjuntos, datos, variables y ecuaciones como en el papel, y algunos también en **Solver de Excel** para contrastar la solución. En la entrega de grafos programé los algoritmos de Dijkstra y Prim dentro de GAMS, que no es un lenguaje pensado para eso, de forma general y separada de los datos de cada ejercicio.
