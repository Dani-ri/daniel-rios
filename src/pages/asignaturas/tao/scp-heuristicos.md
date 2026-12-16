---
layout: ../../../layouts/ProjectLayout.astro
slug: scp-heuristicos
resumen: Ocho algoritmos voraces para el problema de cubrimiento de mínimo coste, programados en C con la matriz en formato disperso y aplicados a una instancia de 500 filas y 10 000 columnas. El mejor queda a un 7.37 % del óptimo en 6 milisegundos, y se demuestra por qué termina, por qué es factible y cuánto puede llegar a equivocarse.
datos: SCP18 (OR-Library), m = 500, n = 10 000, densidad 1.5 %
---

<div class="resultados">

Resultados

- Mejor solución: **G2v+R**, con $z = 407.7816$ y 177 columnas, a un **7.37 %** del óptimo $z^* = 379.7808$.
- Las ocho soluciones son factibles y las cuatro con eliminación de redundantes son minimales.
- Todos los algoritmos tardan menos de 6 ms, y los voraces por filas, menos de 0.4 ms.

</div>

## El problema

Hay $m$ elementos que cubrir (las *filas*) y $n$ subconjuntos disponibles (las *columnas*). Elegir la columna $j$ cuesta $c_j>0$ y cubre las filas de $S_j$. El **problema de cubrimiento de mínimo coste** (*set covering problem*, SCP) pide la colección más barata de columnas que cubra todas las filas. Aparece en localización de servicios, asignación de tripulaciones o diseño de turnos, y es NP-duro, así que en instancias grandes se recurre a heurísticas.

Con la matriz de incidencia $A=(a_{ij})$, donde $a_{ij}=1$ si la columna $j$ cubre la fila $i$, y $x_j=1$ si se elige la columna $j$, es el programa entero

$$
z^* = \min\Big\{ \sum_{j=1}^n c_j x_j \;:\; \sum_{j=1}^n a_{ij}x_j \ge 1,\ i=1,\dots,m;\ \ x\in\{0,1\}^n \Big\}.
$$

La instancia `SCP18.dat` tiene 500 filas, 10 000 columnas y 75 221 unos. Dos de sus rasgos explican casi todos los resultados: los costes están **correlados con el tamaño** de las columnas (correlación 0.676: las columnas que cubren más filas son más caras), y hay 10 columnas vacías que ningún algoritmo debe elegir.

## Matemáticas

### Un esquema voraz común

Los cuatro algoritmos parten de $x=0$ y añaden columnas una a una hasta cubrirlo todo. Si $M$ es el conjunto de filas aún sin cubrir, al elegir la columna $k$ se hace $x_k\leftarrow1$, $z\leftarrow z+c_k$ y $M\leftarrow M\setminus S_k$. Se diferencian en cómo eligen $k$:

| Algoritmo | Criterio de elección |
|---|---|
| G1var | la columna que cubre más filas nuevas, $\max_j \lvert S_j\cap M\rvert$ |
| G2var | la de menor coste por fila nueva, $\max_j \lvert S_j\cap M\rvert / c_j$ (Chvátal) |
| G1row | la fila más difícil de cubrir y, para ella, la columna más barata |
| G2row | la fila más difícil de cubrir y, para ella, la de mejor cociente |

<div class="caja teorema">

**Proposición.** Si cada columna elegida cumple $S_k\cap M\neq\emptyset$, el esquema termina en a lo sumo $m$ iteraciones con un cubrimiento factible.

Cada iteración reduce $\lvert M\rvert$ en al menos una unidad, y mientras quede una fila $i\in M$, cualquier columna de las que la cubren es candidata. El invariante $M = \{1,\dots,m\}\setminus\bigcup_{x_j=1}S_j$ da la factibilidad al llegar a $M=\emptyset$.

</div>

### La garantía de Chvátal

G2var es el único con una cota de calidad. Sea $d=\max_j\lvert S_j\rvert$ y $H(d)=1+\tfrac12+\dots+\tfrac1d$.

<div class="caja teorema">

**Teorema (Chvátal, 1979).** La solución de G2var cumple $z^{G} \le H(d)\, z^*$.

*Idea de la prueba.* Cuando una iteración elige $k$, se reparte su coste entre las filas que cubre por primera vez: cada una recibe el precio $p_i = c_k/\lvert S_k\cap M\rvert$, de modo que $\sum_i p_i = z^G$. Para cualquier columna $j$ con filas $i_1,\dots,i_s$ ordenadas según se cubren, cuando se cubre $i_r$ quedaban al menos $s-r+1$ filas de $j$ sin cubrir, y como el voraz eligió la mejor, $p_{i_r}\le c_j/(s-r+1)$. Sumando, las filas de $j$ pagan como mucho $c_j H(s)\le c_j H(d)$. Basta sumar sobre las columnas de una solución óptima.

</div>

En esta instancia $d=28$ y $H(28)\approx 3.93$: a priori G2var podría costar casi el cuádruple del óptimo. En la práctica se queda en un 11.55 % por encima. G1var, en cambio, no tiene ninguna garantía en el caso con costes: una sola columna enorme y cara puede ganar a muchas pequeñas y baratas.

### Eliminación de redundantes

Una solución es **minimal** si no se puede quitar ninguna columna sin dejar una fila descubierta. Como todos los costes son positivos, toda solución óptima es minimal. Tras cada voraz se recorren las columnas elegidas de **mayor a menor coste** y se quita cada una cuyas filas estén todas cubiertas por otras. Una sola pasada basta: si una columna no se pudo quitar es porque tenía una fila que solo ella cubría, y eso sigue siendo cierto al quitar otras.

## Implementación

El programa está escrito en C. Con una densidad del 1.5 %, guardar $A$ como matriz densa supondría cinco millones de enteros casi todos nulos, así que se guarda en **formato disperso doble**, por filas y por columnas a la vez (`row_ptr`, `row_col_idx`, `col_ptr`, `col_row_idx`). Recorrer las columnas que cubren una fila o las filas de una columna cuesta exactamente su tamaño, y la memoria es 31 veces menor.

La pieza clave es mantener actualizado, para cada columna, cuántas filas sin cubrir cubriría, $\lvert S_j\cap M\rvert$. Recalcularlo en cada iteración costaría $O(\mathrm{nnz})$. En su lugar se guarda un contador y, cuando una fila pasa a estar cubierta, se resta uno a todas las columnas que la cubren. Como cada fila se cubre una sola vez, el coste total de todas las actualizaciones es $O(\mathrm{nnz})$:

<div class="code-file">scp_heuristicos.c (con comentarios añadidos)</div>

```c
static void cubrir_columna(int k, char *cubierta, int *cnt, int *nm)
{
    int q, qq, i;
    for (q = col_ptr[k]; q < col_ptr[k + 1]; q++) {   /* filas de S_k */
        i = col_row_idx[q];
        if (!cubierta[i]) {
            cubierta[i] = 1;
            (*nm)--;                                   /* |M| baja en uno */
            for (qq = row_ptr[i]; qq < row_ptr[i + 1]; qq++)
                cnt[row_col_idx[qq]]--;                /* columnas que cubrían i */
        }
    }
}
```

Los empates se resuelven de forma determinista (en G1var, la columna más barata y después la de menor índice), y la lectura del fichero se hace en dos pasadas para dimensionar los vectores exactamente. Cada algoritmo se ejecuta 500 veces para medir el tiempo medio. Como referencia externa, y no como parte de los heurísticos, el óptimo se calculó con HiGHS: la relajación lineal ya tiene una solución entera, de valor $379.7808$, lo que certifica que es el óptimo.

## Resultados

| Algoritmo | Columnas | $z(x)$ | Distancia al óptimo | Tiempo (ms) |
|---|---:|---:|---:|---:|
| G1var | 48 | 452.6116 | 19.18 % | 1.27 |
| G1v+R | 48 | 452.6116 | 19.18 % | 1.37 |
| G2var | 245 | 423.6574 | 11.55 % | 5.27 |
| **G2v+R** | **177** | **407.7816** | **7.37 %** | **5.75** |
| G1row | 289 | 459.7111 | 21.05 % | 0.29 |
| G1r+R | 253 | 446.5170 | 17.57 % | 0.37 |
| G2row | 132 | 415.1589 | 9.32 % | 0.17 |
| G2r+R | 126 | 412.9145 | 8.72 % | 0.19 |
| Óptimo | 50 | 379.7808 | 0 | |

<figure class="figura">
<img src="/img/scp-heuristicos/comparacion.png" alt="Gráfico de barras con la distancia al óptimo de los ocho algoritmos" loading="lazy">
<figcaption>Distancia relativa al óptimo. La eliminación de redundantes mejora tres de los cuatro voraces.</figcaption>
</figure>

Los criterios que combinan **coste y cobertura** (G2var, G2row) ganan claramente a los que solo miran uno de los dos. G1var elige columnas grandes, como el óptimo (48 frente a 50, y comparte 31), pero por la correlación coste-tamaño esas columnas son caras. G1row hace lo contrario: elige siempre la más barata de la fila crítica y acaba con 289 columnas y cada fila cubierta casi tres veces.

<figure class="figura">
<img src="/img/scp-heuristicos/convergencia.png" alt="Filas cubiertas frente a coste acumulado para cada voraz" loading="lazy">
<figcaption>Filas cubiertas frente al coste acumulado durante la construcción. G2var cubre muchísimas filas a coste casi nulo al principio y se encarece al final, cuando aparecen las redundancias.</figcaption>
</figure>

La eliminación de redundantes ayuda más cuanto más miope es el voraz: nada en G1var, 68 columnas y casi 16 unidades de coste en G2var. Su coste de cálculo es despreciable, así que siempre compensa.

## Conclusiones

Las mejores soluciones heurísticas tienen **muchas columnas pequeñas y baratas** y apenas comparten columnas con el óptimo, que usa **pocas columnas grandes**. El espacio de soluciones tiene muchas soluciones casi óptimas con estructuras muy distintas, y la cota de Chvátal ($\times 3.93$) es muy pesimista frente a lo observado ($\times 1.12$).

Esa diferencia de estructura fue el punto de partida del [trabajo de metaheurísticas](/proyectos/scp-metaheuristicas): una búsqueda que sepa cambiar grupos de columnas pequeñas por una grande debería acercarse mucho más al óptimo, y así fue.
