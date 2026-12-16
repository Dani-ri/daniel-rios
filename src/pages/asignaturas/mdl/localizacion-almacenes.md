---
layout: ../../../layouts/ProjectLayout.astro
slug: localizacion-almacenes
resumen: Una empresa puede construir hasta tres almacenes para servir a dos clientes. Cada almacén tiene una capacidad y un coste fijo, y cada envío un coste de transporte. Lo planteo como un problema lineal entero mixto, lo resuelvo con Solver de Excel y con GAMS, y explico por qué la solución óptima descarta el almacén que mejor sirve al cliente grande.
datos: 3 almacenes posibles, 2 clientes, demanda total de 8 000 unidades al mes
---

<div class="resultados">

Resultados

- Construir los **almacenes 1 y 3**. El 2 no compensa.
- Coste mínimo $z^* = 15\,000 + 15\,500 = $ **30 500 u.m. al mes** (costes fijos más transporte).
- Solver de Excel y GAMS (con SCIP) dan la misma solución, con brecha de optimalidad nula.

</div>

## El problema

Hay que decidir **qué almacenes construir** y **cómo repartir la demanda** para que el coste mensual total sea mínimo.

| | Cliente 1 | Cliente 2 | Capacidad (ud/mes) | Coste fijo (u.m./mes) |
|---|---:|---:|---:|---:|
| Almacén 1 | 1.50 | 2.00 | 4 000 | 8 000 |
| Almacén 2 | 2.00 | 1.50 | 5 000 | 12 000 |
| Almacén 3 | 2.50 | 2.25 | 6 000 | 7 000 |
| Demanda (ud/mes) | 3 000 | 5 000 | | |

Las dos primeras columnas son los costes de transporte por unidad.

## Matemáticas

Hay una variable por cada tipo de decisión: $y_i\in\{0,1\}$ vale 1 si se construye el almacén $i$, y $x_{ij}\ge0$ son las unidades mensuales que van del almacén $i$ al cliente $j$. Con costes fijos $F_i$, capacidades $K_i$, demandas $d_j$ y costes de transporte $c_{ij}$:

$$
\begin{aligned}
\min\quad & z=\sum_{i}F_i\,y_i+\sum_{i}\sum_{j}c_{ij}\,x_{ij}\\
\text{s.a.}\quad & \sum_{j}x_{ij}\le K_i\,y_i, && i=1,2,3 \quad\text{(capacidad)}\\
& \sum_{i}x_{ij}= d_j, && j=1,2 \quad\text{(demanda)}\\
& x_{ij}\ge 0,\quad y_i\in\{0,1\}.
\end{aligned}
$$

<div class="caja teorema">

**Una restricción que hace dos cosas.** $\sum_j x_{ij}\le K_i\,y_i$ impide enviar desde un almacén que no se construye ($y_i=0$) y, si se envía algo, obliga a $y_i=1$ y por tanto a pagar su coste fijo. Es la forma habitual de modelar un coste fijo, y usar como constante la propia capacidad, que es la menor válida, da la relajación lineal más ajustada.

</div>

Es un problema entero mixto con 6 variables continuas, 3 binarias y 5 restricciones.

## Implementación

**En Solver de Excel**, los datos, las variables, las restricciones y el objetivo están en bloques separados de la hoja. Los costes se calculan con `SUMAPRODUCTO` y las $y_i$ se declaran binarias. Se resuelve con *Simplex LP*, y hay dos detalles importantes: desactivar la opción de ignorar las restricciones enteras y poner la tolerancia de optimalidad entera al 0 %.

**En GAMS** el modelo se escribe casi como en el papel:

<div class="code-file">Construccion_almacenes.gms</div>

```text
SETS
i almacenes / A1 * A3 /
j clientes  / C1, C2 /
PARAMETERS
f(i) coste mensual de construccion del almacen i
     / A1 8000, A2 12000, A3 7000 /
k(i) capacidad del almacen i en unidades
     / A1 4000, A2 5000, A3 6000 /
d(j) demanda mensual del cliente j en unidades
     / C1 3000, C2 5000 /
TABLE c(i,j) coste unitario de transporte del almacen i al cliente j
        C1      C2
A1      1.50    2.00
A2      2.00    1.50
A3      2.50    2.25
VARIABLES
VFO      Valor de la funcion objetivo: coste total mensual
X(i,j)   Unidades enviadas del almacen i al cliente j
Y(i)     Vale 1 si se construye el almacen i y 0 si no
POSITIVE VARIABLE X
BINARY VARIABLE Y
EQUATIONS
FO            Calculo del coste total mensual
CAPACIDAD(i)  Un almacen solo envia si se construye y sin superar su capacidad
DEMANDA(j)    Satisfacer la demanda de cada cliente ;
FO..           VFO =E= SUM(i, f(i)*Y(i)) + SUM((i,j), c(i,j)*X(i,j)) ;
CAPACIDAD(i).. SUM(j, X(i,j)) =L= k(i)*Y(i) ;
DEMANDA(j)..   SUM(i, X(i,j)) =E= d(j) ;
MODEL ALMACENES /ALL/ ;
OPTION optcr = 0 ;
SOLVE ALMACENES USING MIP MINIMIZING VFO ;
DISPLAY Y.L, X.L, VFO.L ;
```

El resolvedor (SCIP) demuestra la optimalidad en el nodo raíz.

## Resultados

<figure class="figura">
<svg viewBox="0 0 640 300" role="img" aria-labelledby="alm-titulo" style="width:100%;height:auto;display:block;background:var(--board-deep);border:1px solid var(--rule-soft);border-radius:4px">
<title id="alm-titulo">Envíos óptimos: el almacén 1 envía 3000 unidades al cliente 1 y 1000 al cliente 2, el almacén 3 envía 4000 al cliente 2 y el almacén 2 no se construye</title>
<g font-family="IBM Plex Sans, sans-serif" font-size="13" fill="#8a968e">
<text x="40" y="28">almacenes</text>
<text x="470" y="28">clientes</text>
</g>
<g stroke-linecap="round" fill="none">
<line x1="178" y1="70" x2="462" y2="90" stroke="#8ec5e8" stroke-width="7"/>
<line x1="178" y1="74" x2="462" y2="208" stroke="#8ec5e8" stroke-width="2.6"/>
<line x1="178" y1="250" x2="462" y2="214" stroke="#8ec5e8" stroke-width="9.5"/>
</g>
<g font-family="IBM Plex Sans, sans-serif" font-size="13" fill="#ece9df">
<text x="300" y="66">3 000</text>
<text x="246" y="132">1 000</text>
<text x="300" y="256">4 000</text>
</g>
<g font-family="CMU Serif, Georgia, serif" font-size="18" fill="#ece9df">
<rect x="40" y="48" width="138" height="48" rx="3" fill="#202b26" stroke="#8ec5e8" stroke-width="1.5"/>
<text x="56" y="78">Almacén 1</text>
<rect x="40" y="138" width="138" height="48" rx="3" fill="none" stroke="#5a6a62" stroke-width="1.2" stroke-dasharray="5 4"/>
<text x="56" y="168" fill="#8a968e">Almacén 2</text>
<rect x="40" y="228" width="138" height="48" rx="3" fill="#202b26" stroke="#8ec5e8" stroke-width="1.5"/>
<text x="56" y="258">Almacén 3</text>
<rect x="462" y="66" width="138" height="48" rx="24" fill="#202b26" stroke="#ece9df" stroke-width="1.5"/>
<text x="490" y="96">Cliente 1</text>
<rect x="462" y="186" width="138" height="48" rx="24" fill="#202b26" stroke="#ece9df" stroke-width="1.5"/>
<text x="490" y="216">Cliente 2</text>
</g>
<g font-family="IBM Plex Sans, sans-serif" font-size="12.5" fill="#8a968e">
<text x="40" y="114">4 000 de 4 000</text>
<text x="40" y="204">no se construye</text>
<text x="40" y="294">4 000 de 6 000</text>
<text x="462" y="132">demanda 3 000</text>
<text x="462" y="252">demanda 5 000</text>
</g>
</svg>
<figcaption>Envíos óptimos en unidades al mes. El grosor de cada flecha es proporcional a lo que transporta.</figcaption>
</figure>

El coste fijo es $8\,000+7\,000=15\,000$ y el de transporte $1.5\cdot3\,000+2\cdot1\,000+2.25\cdot4\,000=15\,500$.

### Por qué sale esto

- **Hacen falta al menos dos almacenes**: la demanda total es de 8 000 unidades y ninguno tiene esa capacidad.
- **El almacén 2 no compensa** aunque es el más barato para servir al cliente 2. Con los almacenes 1 y 2 el transporte bajaría a 12 000, pero su coste fijo es 5 000 mayor que el del almacén 3, y el ahorro de 3 500 no lo cubre: esa combinación costaría 32 000.
- **El reparto**: el cliente 1 se sirve entero desde el almacén 1, su opción más barata. Las 1 000 unidades que le sobran al almacén 1 van al cliente 2, porque cuestan 2.00 frente a 2.25 desde el 3. Servir al cliente 1 desde el 3 para liberar capacidad en el 1 costaría una unidad más por envío y solo ahorraría 0.25.
- **Capacidad sobrante**: el almacén 1 trabaja al completo y al 3 le sobran 2 000 unidades. El 3 se elige por su bajo coste fijo, no porque haga falta toda su capacidad.

## Conclusiones

Con tres almacenes solo hay ocho combinaciones posibles y se podrían probar todas a mano, pero el modelo escala sin cambios a cientos de almacenes y clientes, que es donde las variables binarias y el resolvedor entero son imprescindibles. Resolverlo con dos herramientas distintas sirve de comprobación y enseña los ajustes que hay que vigilar en cada una.
