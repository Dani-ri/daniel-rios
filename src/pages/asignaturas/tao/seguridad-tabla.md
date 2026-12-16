---
layout: ../../../layouts/ProjectLayout.astro
slug: seguridad-tabla
resumen: Antes de publicar una tabla con celdas ocultas hay que comprobar que nadie puede deducirlas a partir de los totales. Calculo, con 42 problemas lineales, el menor y el mayor valor posible de cada celda oculta, y explico el resultado con un grafo en el que los ciclos protegen los datos y los puentes los delatan.
datos: tabla de 11 × 10 con sus totales y 21 celdas ocultas
---

<div class="resultados">

Resultados

- Tres datos **desprotegidos**, que se averiguan con una resta: D-VII $=17$, D-IX $=7$ y G-V $=18$.
- Amplitud máxima de 21, en las cuatro celdas B-II (5:26), B-V (0:21), E-II (2:23) y E-V (0:21).
- Solo hay tres amplitudes distintas (21, 17 y 11), una por cada ciclo del grafo de celdas ocultas.

</div>

## El problema

Un organismo publica una tabla de 11 filas (A a K) y 10 columnas (I a X) con sus totales por fila y por columna, pero oculta 21 celdas para proteger datos confidenciales. Un intruso que conoce los totales y las celdas publicadas puede plantear ecuaciones sobre las ocultas. La pregunta es, para cada celda oculta, **entre qué valores puede estar** sabiendo solo lo publicado y que todos los datos son no negativos. Si el mínimo y el máximo coinciden, el dato queda al descubierto. Es la auditoría que se hace en control de revelación estadística antes de publicar.

## Matemáticas

### El poliedro de las tablas posibles

Lo único que el intruso sabe de las celdas ocultas de una fila es cuánto suman: el total menos los datos publicados. Es el **residuo** $r_i$ de la fila, y $c_j$ el de la columna. Por ejemplo, $r_{\mathrm A} = 120-(15+5+9+20+9+11+20+8) = 23$. Si $S$ es el conjunto de celdas ocultas, las tablas que el intruso no puede descartar son los puntos de

$$
P=\Bigl\{x\in\mathbb{R}^{21} :\ \sum_{j:(i,j)\in S}x_{ij}=r_i\ \ \forall i,\quad \sum_{i:(i,j)\in S}x_{ij}=c_j\ \ \forall j,\quad x\ge 0\Bigr\}.
$$

Son 19 ecuaciones con 21 incógnitas, pero una sobra (filas y columnas suman lo mismo, 265): el rango es 18 y quedan **3 grados de libertad**.

### Un intervalo por celda, dos problemas lineales

Para cada celda oculta $e$,

$$
L_e=\min\{x_e : x\in P\},\qquad U_e=\max\{x_e : x\in P\},
$$

así que hay $2\cdot 21 = 42$ problemas lineales. Dos propiedades garantizan que esto responde exactamente a la pregunta:

<div class="caja teorema">

**Todo valor del intervalo es posible.** $P$ es convexo: si $x^L$ y $x^U$ son las tablas óptimas, $(1-\lambda)x^L+\lambda x^U\in P$ para todo $\lambda\in[0,1]$, y su celda $e$ recorre todo $[L_e,U_e]$.

**Los extremos son enteros.** Cada columna de la matriz de restricciones tiene exactamente dos unos, uno en la ecuación de su fila y otro en la de su columna: es la matriz de incidencia de un grafo bipartito, que es **totalmente unimodular**. Con términos independientes enteros, todos los vértices de $P$ son enteros, y el óptimo de un problema lineal se alcanza en un vértice.

</div>

### Ciclos y puentes

Para entender los resultados se dibuja un grafo con un nodo por fila y por columna, y una arista por cada celda oculta, que une su fila con su columna.

<figure class="figura">
<img src="/img/seguridad-tabla/fig3_grafo.png" alt="Grafo bipartito de las celdas ocultas con tres ciclos unidos por tres puentes" loading="lazy">
<figcaption>Grafo de las celdas ocultas: tres ciclos unidos por tres puentes. Los puentes son los datos desprotegidos.</figcaption>
</figure>

- **Los ciclos protegen.** Si a lo largo de un ciclo (fila, columna, fila…) se suma $t$ a una celda, se resta a la siguiente, se suma a la siguiente y así sucesivamente, ningún total cambia. El intruso no puede averiguar ese $t$. Hay tres ciclos, tantos como grados de libertad: $21$ aristas $-\ 19$ nodos $+\ 1 = 3$.
- **Los puentes delatan.** Una celda que no está en ningún ciclo (si se quita, el grafo se parte en dos) tiene un valor fijo. Se suman los residuos de las columnas del trozo que contiene la columna del puente y se restan los de sus filas: las celdas interiores se cancelan y solo queda el puente.

$$
x_{\mathrm{D,VII}} = (c_{\mathrm I}+c_{\mathrm{VII}}+c_{\mathrm{VIII}})-(r_{\mathrm A}+r_{\mathrm F}+r_{\mathrm I}) = 91-74 = 17,
\qquad x_{\mathrm{G,V}} = (28+39)-(26+23) = 18.
$$

Con los puentes conocidos, cada ciclo depende de un solo parámetro $t$, y la condición $x\ge0$ de cada celda acota $t$ por un lado. En el ciclo de las filas B, E y las columnas II, V, con $t = x_{\mathrm{B,II}}$:

$$
x_{\mathrm{B,II}}=t,\quad x_{\mathrm{E,II}}=28-t,\quad x_{\mathrm{E,V}}=t-5,\quad x_{\mathrm{B,V}}=26-t
\quad\Longrightarrow\quad t\in[5,26].
$$

Como cada celda de un ciclo vale "constante $\pm\,t$", todas las de un mismo ciclo tienen la misma amplitud.

## Implementación

En Python. Se numeran las celdas ocultas y se construye $A_{eq}x = b_{eq}$ con una fila por cada fila o columna de la tabla que contiene alguna celda oculta. Para cada celda, el vector de costes $e_k$ hace que la función objetivo valga exactamente $x_k$. Se minimiza $e_k^\top x$ y $-e_k^\top x$:

<div class="code-file">codigo/modelo_lp.py (fragmento)</div>

```python
for k, celda in enumerate(ocultas):
    e_k = np.zeros(n_var)
    e_k[k] = 1.0                                         # c·x = x_k

    valor_min, x_min = resolver_pl(e_k, A_eq, b_eq)      # min  x_k
    valor_neg, x_max = resolver_pl(-e_k, A_eq, b_eq)     # min -x_k
    valor_max = -valor_neg                               # = max x_k

    # A_eq es totalmente unimodular y b_eq entero: los óptimos deben ser enteros
    lo, hi = round(valor_min), round(valor_max)
    assert abs(valor_min - lo) < tol and abs(valor_max - hi) < tol
```

El `assert` no es decorativo: si algún óptimo no fuera entero, la teoría estaría mal aplicada. Además hay dos comprobaciones independientes que coinciden en las 21 celdas: un **flujo máximo** que prueba cada valor entero posible de cada celda, y el cálculo a mano por ciclos y puentes de la sección anterior.

## Resultados

<figure class="figura">
<img src="/img/seguridad-tabla/fig1_tabla_intervalos.png" alt="Tabla publicada con el intervalo de cada celda oculta coloreado por amplitud" loading="lazy">
<figcaption>La tabla publicada con el intervalo (mín:máx) de cada dato oculto, coloreado por amplitud. En rojo, los datos desprotegidos.</figcaption>
</figure>

| Ciclo | Celdas en función de $t$ | $t\in$ | Amplitud |
|---|---|---|---:|
| B, E / II, V | B-II $=t$, E-II $=28-t$, E-V $=t-5$, B-V $=26-t$ | $[5,26]$ | **21** |
| A, F, I / I, VII, VIII | A-I $=t$, I-I $=28-t$, I-VIII $=t+6$, F-VIII $=18-t$, F-VII $=t-1$, A-VII $=23-t$ | $[1,18]$ | 17 |
| C, G, H, J / III, IV, VI, IX | C-III $=t$, H-III $=25-t$, H-VI $=t-1$, G-VI $=19-t$, G-IV $=t-8$, J-IV $=28-t$, J-IX $=t+6$, C-IX $=31-t$ | $[8,19]$ | 11 |

<figure class="figura">
<img src="/img/seguridad-tabla/fig4_parametro.png" alt="Valor de cada celda de un ciclo en función del parámetro t" loading="lazy">
<figcaption>Cada celda de un ciclo es una recta en t. Las celdas que se anulan en los extremos fijan el intervalo de t.</figcaption>
</figure>

## Conclusiones

El patrón de supresión **no es seguro**: D-VII, D-IX y G-V son puentes y se averiguan con una resta. Para protegerlos habría que ocultar más celdas (supresión secundaria) hasta que toda celda oculta estuviera en algún ciclo, y volver a auditar la tabla con los mismos 42 problemas lineales. Los 42 problemas lineales dan la respuesta como una lista de números, mientras que el grafo explica de un vistazo por qué es esa.
