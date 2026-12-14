---
layout: ../../layouts/CourseLayout.astro
slug: eamd
curso: Máster en Ingeniería Matemática, UCM, curso 2026-2027
---

## De qué trata

Estadística para sacar conclusiones fiables de datos reales, que casi nunca cumplen las hipótesis de los libros. El bloque central son las **series temporales** con la metodología **Box-Jenkins**:

- estabilizar la varianza (transformación de Box-Cox) y la media (diferencias regulares $\nabla$ y estacionales $\nabla_{12}$, contrastes de raíz unitaria);
- identificar un modelo $\mathrm{SARIMA}(p,d,q)(P,D,Q)_{12}$ con la función de autocorrelación simple y parcial;
- estimarlo por máxima verosimilitud, incorporar **intervenciones** y atípicos, validar los residuos y predecir con intervalos.

## Cómo he trabajado

Los modelos de series temporales están en **SAS** (`PROC ARIMA`), como en clase, con una réplica en Python para comprobar los cálculos. El análisis exploratorio, en **Python** y **R**, con las regresiones y los diagnósticos calculados a mano para ver qué hay detrás de cada número.
