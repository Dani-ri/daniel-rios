---
layout: ../../../layouts/ProjectLayout.astro
slug: rutas-vrp
resumen: Una flota de tres vehículos distintos sale de un depósito para entregar mercancía a unos clientes y recoger la de otros, cada uno dentro de su ventana horaria. Formulo el problema como un programa lineal entero, con cargas, tiempos y eliminación de subciclos linealizados, y lo resuelvo de forma exacta en GAMS.
datos: 1 depósito, 5 clientes (3 de entrega, 2 de recogida), 3 vehículos con capacidad y coste fijo distintos
---

<div class="resultados">

Resultados

- Coste óptimo $z^* = 30$ cientos de euros (**3 000 €**): 26 de viaje y 4 de costes fijos.
- Vehículo 1: $1\to3\to6\to5\to1$. Vehículo 3: $1\to4\to2\to1$. El vehículo 2 no se usa.
- Todas las ventanas de tiempo y capacidades se cumplen. El vehículo 3 espera una hora a que abra el cliente 4.

</div>

## El problema

Una flota sale de un único depósito (nodo 1) y vuelve a él tras atender a cinco clientes (nodos 2 a 6). Cada cliente requiere una **entrega** o una **recogida**, nunca ambas, y hay que atenderlo dentro de su **ventana de tiempo**. Los vehículos tienen capacidades y costes fijos distintos. No hay intercambio de mercancía entre clientes, así que cada vehículo sale del depósito con todo lo que va a entregar. Se minimiza el coste de viaje más el coste fijo de cada vehículo usado.

| Cliente | 2 | 3 | 4 | 5 | 6 |
|---|---|---|---|---|---|
| Operación (hl) | recoge 4 | entrega 3 | entrega 4 | recoge 2 | entrega 2 |
| Ventana (h) | $[2,8]$ | $[0,6]$ | $[3,10]$ | $[5,10]$ | $[4,8]$ |

| Vehículo | 1 | 2 | 3 |
|---|---|---|---|
| Capacidad $q_k$ (hl) | 5 | 4 | 4 |
| Coste fijo $b_k$ | 3 | 2 | 1 |

Los costes de viaje $c_{ij}$ son simétricos y los tiempos son $t_{ij} = c_{ij}/2$ horas.

## Matemáticas

### Conjuntos y variables

$N_0=\{1,\dots,6\}$ son los nodos, $N=\{2,\dots,6\}$ los clientes, $N_p=\{2,5\}$ los de recogida, $N_d=\{3,4,6\}$ los de entrega y $V=\{1,2,3\}$ los vehículos. La variación de carga al visitar $i$ es $l_i=p_i$ si recoge y $l_i=-p_i$ si entrega. Las variables son:

- $x_{ijk}\in\{0,1\}$: el vehículo $k$ va directamente de $i$ a $j$.
- $L_i^k\ge0$: carga de $k$ justo después de visitar $i$ ($L_1^k$ es la carga de salida).
- $T_i^k\ge0$: instante en que $k$ empieza a servir a $i$.
- $u_i$: variables de Miller-Tucker-Zemlin para eliminar subciclos.

### Modelo

$$
\min\ z=\sum_{k\in V}\sum_{(i,j)}c_{ij}x_{ijk}+\sum_{k\in V}b_k\sum_{j\in N}x_{1jk}
$$

sujeto a

$$
\begin{aligned}
&\textstyle\sum_{k}\sum_{j\ne i}x_{ijk}=1 && \forall i\in N &&\text{cada cliente, una vez}\\
&\textstyle\sum_{j\in N}x_{1jk}\le1 && \forall k &&\text{cada vehículo sale como mucho una vez}\\
&\textstyle\sum_{i}x_{ijk}=\sum_{i}x_{jik} && \forall j,k &&\text{conservación del flujo}\\
&\textstyle L_1^k=\sum_{i\in N_d}p_i\sum_{j}x_{ijk} && \forall k &&\text{sale con todas sus entregas}\\
&|L_i^k+l_j-L_j^k|\le q_k(1-x_{ijk}) && \forall k,\ j\in N &&\text{evolución de la carga}\\
&T_i^k+t_{ij}-T_j^k\le M_{ij}(1-x_{ijk}) && \forall k,\ j\in N &&\text{tiempos}\\
&u_i-u_j+(n+1)\textstyle\sum_k x_{ijk}\le n && \forall i\ne j\in N &&\text{sin subciclos}\\
&\alpha_i\le T_i^k\le\beta_i,\quad 0\le L_i^k\le q_k && &&\text{ventanas y capacidad}
\end{aligned}
$$

<div class="caja teorema">

**Las linealizaciones.** La condición "si $k$ va de $i$ a $j$, entonces $L_j^k = L_i^k + l_j$" es el producto $x_{ijk}(L_i^k+l_j-L_j^k)=0$, que no es lineal. Se sustituye por dos desigualdades con $q_k$ como constante: si $x_{ijk}=1$ obligan a la igualdad, y si $x_{ijk}=0$ quedan inactivas porque las cotas de capacidad ya dan $|L_i^k+l_j-L_j^k|\le q_k$.

Igual con los tiempos: si $k$ va de $i$ a $j$, $T_j^k\ge T_i^k+t_{ij}$ (se permite esperar). La constante más pequeña que deja la restricción inactiva cuando $x_{ijk}=0$ es $M_{ij}=\max\{\beta_i+t_{ij}-\alpha_j,\,0\}$, y usar la más pequeña posible hace la relajación lineal más ajustada.

</div>

Las restricciones MTZ imponen $u_j\ge u_i+1$ cuando algún vehículo usa el arco $(i,j)$, lo que hace imposible un ciclo entre clientes que no pase por el depósito.

## Implementación

El modelo en GAMS se escribe casi igual que en el papel: cada familia de restricciones es una ecuación indexada, con el dominio filtrado por los conjuntos de arcos y clientes.

<div class="code-file">rutas.gms (fragmento)</div>

```text
obj..  z =e= sum((i,j,k)$A(i,j), c(i,j)*x(i,j,k))
           + sum(k, b(k)*sum(j$N(j), x('1',j,k)));

atender(i)$N(i)..  sum((j,k)$A(i,j), x(i,j,k)) =e= 1;

flujo(j,k)..  sum(i$A(i,j), x(i,j,k)) =e= sum(i$A(j,i), x(j,i,k));

cargaSup(i,j,k)$(A(i,j) and N(j))..
   L(i,k) + ll(j) - L(j,k) =l= (1 - x(i,j,k))*q(k);

tiempo(i,j,k)$(A(i,j) and N(j))..
   T(i,k) + tt(i,j) - T(j,k) =l= (1 - x(i,j,k))*M(i,j);

mtz(i,j)$(N(i) and N(j) and not sameas(i,j))..
   u(i) - u(j) + (nCli + 1)*sum(k, x(i,j,k)) =l= nCli;

option optCR = 0, optCA = 0;
solve rutasVRP using mip minimizing z;
```

Con `optCR = 0` el resolvedor no para hasta demostrar la optimalidad. Después del `solve`, el programa calcula qué vehículos se usan, el coste de cada ruta y la carga con la que sale y vuelve cada uno.

## Resultados

<figure class="figura">
<svg viewBox="0 0 720 420" role="img" aria-labelledby="vrp-titulo" style="width:100%;height:auto;display:block;background:var(--board-deep);border:1px solid var(--rule-soft);border-radius:4px">
<title id="vrp-titulo">Rutas óptimas: el vehículo 1 recorre 1, 3, 6, 5 y vuelve, y el vehículo 3 recorre 1, 4, 2 y vuelve</title>
<defs>
<marker id="fa" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill="#8ec5e8"/></marker>
<marker id="fb" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill="#f2d06b"/></marker>
</defs>
<g fill="none" stroke-width="2.2" stroke-linecap="round">
<line x1="335" y1="277" x2="88" y2="217" stroke="#8ec5e8" marker-end="url(#fa)"/>
<line x1="74" y1="191" x2="132" y2="76" stroke="#8ec5e8" marker-end="url(#fa)"/>
<line x1="164" y1="56" x2="366" y2="50" stroke="#8ec5e8" marker-end="url(#fa)"/>
<line x1="388" y1="72" x2="347" y2="262" stroke="#8ec5e8" marker-end="url(#fa)"/>
<line x1="360" y1="276" x2="615" y2="194" stroke="#f2d06b" marker-end="url(#fb)"/>
<line x1="634" y1="208" x2="610" y2="343" stroke="#f2d06b" marker-end="url(#fb)"/>
<line x1="585" y1="358" x2="364" y2="295" stroke="#f2d06b" marker-end="url(#fb)"/>
</g>
<g font-family="IBM Plex Sans, sans-serif" font-size="13" fill="#bcc5be">
<text x="196" y="236">4 (2 h)</text>
<text x="62" y="128">5 (2.5 h)</text>
<text x="232" y="42">2 (1 h)</text>
<text x="378" y="170">6 (3 h)</text>
<text x="470" y="222">4 (2 h)</text>
<text x="628" y="282">2 (1 h)</text>
<text x="458" y="346">3 (1.5 h)</text>
</g>
<g font-family="CMU Serif, Georgia, serif" font-size="17" text-anchor="middle">
<rect x="327" y="267" width="36" height="36" rx="3" fill="#202b26" stroke="#ece9df" stroke-width="1.5"/>
<text x="345" y="291" fill="#ece9df">1</text>
<circle cx="67" cy="211" r="19" fill="#202b26" stroke="#ece9df" stroke-width="1.5"/><text x="67" y="217" fill="#ece9df">3</text>
<circle cx="142" cy="56" r="19" fill="#202b26" stroke="#ece9df" stroke-width="1.5"/><text x="142" y="62" fill="#ece9df">6</text>
<circle cx="390" cy="50" r="19" fill="#202b26" stroke="#ece9df" stroke-width="1.5" stroke-dasharray="4 3"/><text x="390" y="56" fill="#ece9df">5</text>
<circle cx="637" cy="186" r="19" fill="#202b26" stroke="#ece9df" stroke-width="1.5"/><text x="637" y="192" fill="#ece9df">4</text>
<circle cx="607" cy="366" r="19" fill="#202b26" stroke="#ece9df" stroke-width="1.5" stroke-dasharray="4 3"/><text x="607" y="372" fill="#ece9df">2</text>
</g>
<g font-family="IBM Plex Sans, sans-serif" font-size="12.5" fill="#8a968e">
<text x="345" y="324" text-anchor="middle">depósito</text>
<text x="67" y="252" text-anchor="middle">entrega 3, [0,6]</text>
<text x="116" y="40" text-anchor="end">entrega 2, [4,8]</text>
<text x="418" y="30">recoge 2, [5,10]</text>
<text x="637" y="156" text-anchor="middle">entrega 4, [3,10]</text>
<text x="607" y="406" text-anchor="middle">recoge 4, [2,8]</text>
</g>
<g font-family="IBM Plex Sans, sans-serif" font-size="13">
<line x1="24" y1="384" x2="54" y2="384" stroke="#8ec5e8" stroke-width="2.2"/><text x="62" y="389" fill="#ece9df">vehículo 1</text>
<line x1="24" y1="406" x2="54" y2="406" stroke="#f2d06b" stroke-width="2.2"/><text x="62" y="411" fill="#ece9df">vehículo 3</text>
<circle cx="182" cy="384" r="7" fill="none" stroke="#ece9df" stroke-width="1.3"/><text x="196" y="389" fill="#bcc5be">entrega</text>
<circle cx="182" cy="406" r="7" fill="none" stroke="#ece9df" stroke-width="1.3" stroke-dasharray="3 2"/><text x="196" y="411" fill="#bcc5be">recogida</text>
</g>
</svg>
<figcaption>Rutas óptimas. Cada arco indica su coste en cientos de euros y su duración.</figcaption>
</figure>

| Vehículo | Ruta | Sale con | Vuelve con | Viaje | Fijo |
|---|---|---:|---:|---:|---:|
| 1 | $1\to3\to6\to5\to1$ | 5 hl | 2 hl | $4+5+2+6=17$ | 3 |
| 3 | $1\to4\to2\to1$ | 4 hl | 4 hl | $4+2+3=9$ | 1 |
| | | | | **26** | **4** |

| Vehículo | Nodo | Llegada | Ventana | Inicio | Espera | Carga tras el nodo |
|---|---|---:|---|---:|---:|---:|
| 1 | 3 (entrega 3) | 2.0 | $[0,6]$ | 2.0 | 0 | 2 |
| 1 | 6 (entrega 2) | 4.5 | $[4,8]$ | 4.5 | 0 | 0 |
| 1 | 5 (recoge 2) | 5.5 | $[5,10]$ | 5.5 | 0 | 2 |
| 1 | vuelta al depósito | 8.5 | | | | 2 |
| 3 | 4 (entrega 4) | 2.0 | $[3,10]$ | 3.0 | **1.0** | 0 |
| 3 | 2 (recoge 4) | 4.0 | $[2,8]$ | 4.0 | 0 | 4 |
| 3 | vuelta al depósito | 5.5 | | | | 4 |

El vehículo 1 sale lleno (5 hl, justo su capacidad), vacía su carga en los clientes 3 y 6 antes de recoger en el 5. El vehículo 3 llega al cliente 4 a las 2 y tiene que esperar una hora a que abra su ventana. El fichero de salida de GAMS da $T_2^3=8$ para el cliente 2: cualquier inicio entre las 4 y las 8 es factible y cuesta lo mismo, y en la tabla se toma el más temprano.

## Conclusiones

El modelo combina las piezas típicas de un problema de rutas real (capacidad, ventanas, flota heterogénea, costes fijos) y todas se linealizan con constantes bien elegidas. Con cinco clientes el resolvedor encuentra y certifica el óptimo enseguida. En instancias grandes, la debilidad de las restricciones MTZ y de las constantes $M$ haría necesario reforzar la formulación o pasar a métodos heurísticos como los de [Técnicas Avanzadas de Optimización](/asignaturas/tao).
