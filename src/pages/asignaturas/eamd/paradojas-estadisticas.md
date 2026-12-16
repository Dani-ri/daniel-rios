---
layout: ../../../layouts/ProjectLayout.astro
slug: paradojas-estadisticas
resumen: Tres conjuntos de datos preparados para engañar a quien solo mira los resúmenes. Cuatro nubes de puntos con la misma recta de regresión, un algoritmo que parece mejor en global siendo peor en cada caso, y una base de datos con duplicados, ausencias no aleatorias y errores de registro que hunden una regresión. Todo calculado a mano en Python, con una versión en R para los datos faltantes.
datos: cuarteto de Anscombe, 200 casos para la paradoja de Simpson y 501 registros contaminados
---

<div class="resultados">

Resultados

- Anscombe: los cuatro conjuntos tienen la misma media, varianza, correlación (0.816) y recta $Y=3+0.5X$, y solo en uno la recta es un buen resumen.
- Simpson: A gana en global por 45 puntos, pero **B es mejor en los dos estratos**; la descomposición de Kitagawa atribuye +53.4 puntos a la mezcla de casos y −8.4 al rendimiento propio de A.
- Datos contaminados: tres probables errores de coma decimal hacen caer el $R^2$ de **0.72 a 0.06**. Marcados y no borrados, la regresión se recupera.

</div>

## El problema

Un resumen numérico comprime los datos y, al hacerlo, puede esconder justo lo importante. La sesión propone tres casos clásicos:

1. El **cuarteto de Anscombe**: calcular media, varianza, correlación y recta de mínimos cuadrados de cuatro conjuntos y compararlos gráficamente.
2. La **paradoja de Simpson**: comparar la tasa de acierto de dos algoritmos en global, por dificultad y estandarizada a una mezcla común.
3. Un conjunto **contaminado**: detectar, documentar y decidir qué hacer con duplicados, valores ausentes y atípicos antes de ajustar un modelo.

El criterio en todo el trabajo fue no borrar nada automáticamente: detectar, marcar y comparar los resultados con y sin los casos dudosos.

## Matemáticas

### Influencia en una regresión

En mínimos cuadrados, $\hat y = Hy$ con $H = X(X^\top X)^{-1}X^\top$. El **apalancamiento** de la observación $i$ es $h_{ii}$, y su influencia sobre el ajuste se mide con la distancia de Cook

$$
D_i=\frac{e_i^2}{p\,\hat\sigma^2}\,\frac{h_{ii}}{(1-h_{ii})^2},
$$

que combina lo lejos que está el punto en $Y$ (el residuo $e_i$) con lo lejos que está en $X$ ($h_{ii}$). En el conjunto IV de Anscombe, $X$ vale 8 en diez de los once casos y un único punto tiene $h_{ii}=1$: él solo fija la pendiente.

### Confusión y estandarización

Si $p_{Ak}$ es la tasa de acierto de A en el estrato $k$ y $w_{Ak}$ la proporción de sus casos en ese estrato, su tasa global es $p_A=\sum_k w_{Ak}\,p_{Ak}$: una media ponderada por **su propia mezcla de casos**. Si A recibe sobre todo casos fáciles, su tasa global sube aunque rinda peor en cada estrato. La **descomposición de Kitagawa** separa la diferencia bruta en dos partes:

$$
p_A-p_B=\underbrace{\sum_k \bar w_k\,(p_{Ak}-p_{Bk})}_{\text{efecto tasa}}+\underbrace{\sum_k \bar p_k\,(w_{Ak}-w_{Bk})}_{\text{efecto composición}},
$$

con $\bar w_k$ y $\bar p_k$ las medias de A y B en el estrato $k$. La **estandarización** compara las dos tasas con una misma mezcla de referencia, y el estimador de Mantel-Haenszel combina las razones de odds de los estratos en una sola, ajustada por la variable de confusión.

### Ausencias y valores robustos

Que falte un dato no es inocuo si la probabilidad de que falte depende de los datos. Si la ausencia depende de una variable observada (MAR), la media de los casos completos está sesgada y hay que imputar con un modelo; si depende del propio valor ausente (MNAR), ni eso basta. Para detectar atípicos se usa un $z$ **robusto**, $(x-\mathrm{mediana})/\mathrm{MAD}$, porque un solo valor extremo puede duplicar la desviación típica y esconderse a sí mismo y a los demás (enmascaramiento).

## Implementación

En Python con `numpy`, `pandas`, `scipy` y `matplotlib`, sin `statsmodels`: las regresiones, la matriz sombrero, las distancias de Cook, la regresión robusta de Huber y los intervalos de Wilson están escritos a mano en un módulo de utilidades, a propósito, para ver qué se calcula. La parte de datos faltantes se repitió en R con `mice` y `naniar`.

<div class="code-file">codigo/02_simpson.py (fragmento)</div>

```python
# Diferencia bruta  pA - pB = Σ_k w̄_k (pA_k - pB_k)   [efecto TASA]
#                           + Σ_k p̄_k (wA_k - wB_k)   [efecto COMPOSICIÓN]
wA, wB = comp_pct.loc["A"], comp_pct.loc["B"]
pAk, pBk = p.loc["A"], p.loc["B"]
ef_tasa = float(((wA + wB) / 2 * (pAk - pBk)).sum())
ef_comp = float(((pAk + pBk) / 2 * (wA - wB)).sum())
```

Cada análisis escribe sus tablas, sus figuras y un resumen de texto, y en el conjunto contaminado se generan dos ficheros nuevos sin tocar el original: los datos con columnas de diagnóstico y un registro de cada decisión tomada y su motivo.

## Resultados

### Cuarteto de Anscombe

<figure class="figura">
<img src="/img/paradojas-estadisticas/01_dispersion_escalas_comunes.png" alt="Los cuatro conjuntos de Anscombe con la misma recta de regresión" loading="lazy">
<figcaption>Los cuatro conjuntos con escalas comunes y la misma recta Y = 3 + 0.5X.</figcaption>
</figure>

En el conjunto II la relación es curva: con un término cuadrático el $R^2$ pasa de 0.67 a 0.999999. En el III la recta es casi perfecta salvo un punto atípico, y la pendiente robusta de Theil-Sen (0.346) recupera la recta buena sin borrar nada. En el IV un solo punto con apalancamiento 1 decide la pendiente.

### Paradoja de Simpson

| | Fácil | Difícil | Global | Estandarizada 50/50 |
|---|---:|---:|---:|---:|
| A | 90.0 % (81/90) | 10.0 % (1/10) | **82 %** | 50.0 % |
| B | 95.0 % (19/20) | 22.5 % (18/80) | 37 % | **58.75 %** |

<figure class="figura">
<img src="/img/paradojas-estadisticas/03_diagrama_simpson.png" alt="Diagrama de Baker-Kramer de la paradoja de Simpson" loading="lazy">
<figcaption>Diagrama de Baker-Kramer: la tasa global de cada algoritmo se mueve sobre una recta según la proporción de casos difíciles. La recta de B está siempre por encima, pero A recibe un 10 % de casos difíciles y B un 80 %.</figcaption>
</figure>

A recibió un 90 % de casos fáciles y B un 80 % de difíciles. Sin ajustar, la razón de odds de A frente a B es 7.8; ajustada por Mantel-Haenszel es 0.42, es decir, A es peor. Con estos tamaños (solo 10 casos difíciles de A y 20 fáciles de B), la ventaja ajustada de B no es significativa ($p=0.40$): la conclusión honesta es que la superioridad de A es un artefacto, no que B sea claramente mejor.

### Datos contaminados

- **Un duplicado exacto**: el último registro copia otro, y se usa una sola vez.
- **Ausencias no aleatorias**: $X_2$ falta en el 15.4 % de los casos y $Y$ en el 7 %, pero $X_2$ falta en el 38 % del quintil más alto de $X_1$ frente a un 10 % en el resto. Compatible con MAR dependiente de $X_1$, así que la media de $Y$ de los casos completos está sesgada a la baja: con imputación por regresión pasa de 12.67 a 12.79.
- **Tres errores de registro**: valores a decenas de desviaciones robustas que, divididos entre 10, encajan con el resto. Se marcan para verificarlos con la fuente.
- **Extremos legítimos**: tres casos con $X_1$ e $Y$ altas, coherentes con la relación entre ambas, que se conservan.

<figure class="figura">
<img src="/img/paradojas-estadisticas/07_coeficientes_comparados.png" alt="Coeficientes de la regresión con y sin los casos sospechosos" loading="lazy">
<figcaption>Coeficientes de la regresión con todos los datos, sin los tres sospechosos y con la regresión robusta de Huber.</figcaption>
</figure>

| Coeficiente | MCO con todo | MCO sin los 3 sospechosos | Huber con todo |
|---|---:|---:|---:|
| $X_1$ | 1.12 | **2.73** | 2.55 |
| $X_2$ | −0.61 | **−1.75** | −1.62 |
| $X_3$ | 0.34 | **0.70** | 0.56 |
| $R^2$ | 0.06 | **0.72** | |

Uno de los errores tiene una distancia de Cook de 5.7; sin ellos, la mayor es 0.035. Huber resiste el atípico en $Y$ pero no los errores en $X$, que tienen mucho apalancamiento. El modelo limpio cumple los supuestos (residuos normales, homocedasticidad, factores de inflación de la varianza menores que 1.5) y deja un efecto de supresión interesante: la correlación marginal entre $X_2$ e $Y$ es casi nula ($-0.10$), pero la parcial dado $X_1$ es $-0.64$.

## Conclusiones

Las tres partes cuentan la misma historia: **lo marginal puede ocultar lo condicional**. Una recta no describe la forma de los datos, una tasa global no compara rendimientos si las mezclas son distintas y una correlación marginal nula no significa ausencia de relación. Graficar siempre, mirar residuos e influencia, y documentar cada decisión sobre los datos en lugar de borrar lo que molesta.
