---
layout: ../../layouts/CourseLayout.astro
slug: tao
curso: Máster en Ingeniería Matemática, UCM, curso 2026-2027
---

## De qué trata

La asignatura estudia cómo resolver problemas de optimización que son demasiado grandes, o demasiado combinatorios, para atacarlos solo con un resolvedor genérico. Hay dos líneas que se cruzan en los trabajos:

- **Programación lineal** como herramienta de modelado: problemas que no parecen lineales (la mayor bola dentro de un poliedro, el rango de valores que puede tomar un dato oculto) se reescriben como $\max\{c^\top x : Ax \le b\}$ y se resuelven de forma exacta, con su dual como certificado.
- **Heurísticas y metaheurísticas** para problemas NP-duros como el de cubrimiento, $\min\{c^\top x : Ax \ge \mathbf 1,\ x\in\{0,1\}^n\}$: algoritmos voraces con garantía teórica, búsqueda local por entornos, GRASP, búsqueda tabú y búsqueda en entorno variable.

## Cómo he trabajado

Las prácticas de heurísticas están escritas en **C**, siguiendo los algoritmos de los apuntes y con la matriz guardada en formato disperso, y las de programación lineal, en **Python** con SciPy y el resolvedor HiGHS. En todas he intentado comprobar el resultado por un camino independiente: el óptimo exacto con un resolvedor para medir la distancia de las heurísticas, la solución en 40 cifras o en forma cerrada para el centro de Chebyshev, y un flujo máximo para los intervalos de la tabla.
