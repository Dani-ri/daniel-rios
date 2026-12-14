---
layout: ../../layouts/CourseLayout.astro
slug: mna
curso: Máster en Ingeniería Matemática, UCM, curso 2026-2027
---

## De qué trata

Métodos numéricos para ecuaciones diferenciales que no se pueden resolver a mano. El curso va de lo más sencillo a lo más general:

- **Problemas de contorno en una dimensión**: el método del disparo, que los convierte en problemas de valor inicial, y las diferencias finitas.
- **Leyes de conservación** $u_t + (a\,u)_x = 0$ con **volúmenes finitos**: esquemas conservativos, el flujo *upwind* y la condición CFL.
- **Problemas parabólicos** como $v_t - v_{xx} + c\,v = f$ con **elementos finitos**: formulación débil, matrices de masa y rigidez, y métodos en tiempo como Crank-Nicolson.

En cada método importan tres preguntas: si es estable, con qué orden converge y si conserva las propiedades del problema continuo (masa, positividad).

## Cómo he trabajado

Todo está en **MATLAB**. El trabajo final lo entregué como un único *live script* con el texto, las ecuaciones, el código y las figuras juntos, y lo validé siempre con soluciones exactas: midiendo el error y el orden de convergencia antes de fiarme de una simulación sin solución conocida.
