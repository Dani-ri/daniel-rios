---
layout: ../../../../layouts/ProjectLayout.astro
slug: rutas-vrp
resumen: A fleet of three different vehicles leaves a depot to deliver goods to some customers and pick up goods from others, each within its time window. I formulate the problem as an integer linear program, with loads, times and subtour elimination all linearized, and solve it exactly in GAMS.
datos: 1 depot, 5 customers (3 deliveries, 2 pickups), 3 vehicles with different capacities and fixed costs
---

<div class="resultados">

Results

- Optimal cost $z^* = 30$ hundred euros (**€3,000**): 26 for travel and 4 for fixed costs.
- Vehicle 1: $1\to3\to6\to5\to1$. Vehicle 3: $1\to4\to2\to1$. Vehicle 2 is not used.
- Every time window and capacity is respected. Vehicle 3 waits one hour for customer 4 to open.

</div>

## The problem

A fleet leaves a single depot (node 1) and returns to it after serving five customers (nodes 2 to 6). Each customer needs either a **delivery** or a **pickup**, never both, and must be served within its **time window**. The vehicles have different capacities and fixed costs. There is no exchange of goods between customers, so each vehicle leaves the depot carrying everything it is going to deliver. The objective is to minimize travel cost plus the fixed cost of each vehicle used.

| Customer | 2 | 3 | 4 | 5 | 6 |
|---|---|---|---|---|---|
| Operation (hl) | pick up 4 | deliver 3 | deliver 4 | pick up 2 | deliver 2 |
| Window (h) | $[2,8]$ | $[0,6]$ | $[3,10]$ | $[5,10]$ | $[4,8]$ |

| Vehicle | 1 | 2 | 3 |
|---|---|---|---|
| Capacity $q_k$ (hl) | 5 | 4 | 4 |
| Fixed cost $b_k$ | 3 | 2 | 1 |

Travel costs $c_{ij}$ are symmetric and travel times are $t_{ij} = c_{ij}/2$ hours.

## Mathematics

### Sets and variables

$N_0=\{1,\dots,6\}$ are the nodes, $N=\{2,\dots,6\}$ the customers, $N_p=\{2,5\}$ the pickup customers, $N_d=\{3,4,6\}$ the delivery customers and $V=\{1,2,3\}$ the vehicles. The change in load when visiting $i$ is $l_i=p_i$ for a pickup and $l_i=-p_i$ for a delivery. The variables are:

- $x_{ijk}\in\{0,1\}$: vehicle $k$ goes directly from $i$ to $j$.
- $L_i^k\ge0$: load of $k$ right after visiting $i$ ($L_1^k$ is the departure load).
- $T_i^k\ge0$: time at which $k$ starts serving $i$.
- $u_i$: Miller-Tucker-Zemlin variables for subtour elimination.

### Model

$$
\min\ z=\sum_{k\in V}\sum_{(i,j)}c_{ij}x_{ijk}+\sum_{k\in V}b_k\sum_{j\in N}x_{1jk}
$$

subject to

$$
\begin{aligned}
&\textstyle\sum_{k}\sum_{j\ne i}x_{ijk}=1 && \forall i\in N &&\text{each customer, once}\\
&\textstyle\sum_{j\in N}x_{1jk}\le1 && \forall k &&\text{each vehicle leaves at most once}\\
&\textstyle\sum_{i}x_{ijk}=\sum_{i}x_{jik} && \forall j,k &&\text{flow conservation}\\
&\textstyle L_1^k=\sum_{i\in N_d}p_i\sum_{j}x_{ijk} && \forall k &&\text{leaves with all its deliveries}\\
&|L_i^k+l_j-L_j^k|\le q_k(1-x_{ijk}) && \forall k,\ j\in N &&\text{load evolution}\\
&T_i^k+t_{ij}-T_j^k\le M_{ij}(1-x_{ijk}) && \forall k,\ j\in N &&\text{times}\\
&u_i-u_j+(n+1)\textstyle\sum_k x_{ijk}\le n && \forall i\ne j\in N &&\text{no subtours}\\
&\alpha_i\le T_i^k\le\beta_i,\quad 0\le L_i^k\le q_k && &&\text{windows and capacity}
\end{aligned}
$$

<div class="caja teorema">

**The linearizations.** The condition "if $k$ goes from $i$ to $j$, then $L_j^k = L_i^k + l_j$" is the product $x_{ijk}(L_i^k+l_j-L_j^k)=0$, which is not linear. It is replaced by two inequalities with $q_k$ as the constant: if $x_{ijk}=1$ they force the equality, and if $x_{ijk}=0$ they become inactive because the capacity bounds already give $|L_i^k+l_j-L_j^k|\le q_k$.

The same goes for times: if $k$ goes from $i$ to $j$, then $T_j^k\ge T_i^k+t_{ij}$ (waiting is allowed). The smallest constant that leaves the constraint inactive when $x_{ijk}=0$ is $M_{ij}=\max\{\beta_i+t_{ij}-\alpha_j,\,0\}$, and using the smallest possible one makes the linear relaxation tighter.

</div>

The MTZ constraints impose $u_j\ge u_i+1$ whenever some vehicle uses arc $(i,j)$, which makes a cycle among customers that does not pass through the depot impossible.

## Implementation

The GAMS model is written almost exactly as on paper: each family of constraints is an indexed equation, with its domain filtered by the sets of arcs and customers.

<div class="code-file">rutas.gms (excerpt)</div>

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

With `optCR = 0` the solver does not stop until it has proven optimality. After the `solve`, the program works out which vehicles are used, the cost of each route and the load each vehicle leaves and returns with.

## Results

<figure class="figura">
<svg viewBox="0 0 720 420" role="img" aria-labelledby="vrp-titulo" style="width:100%;height:auto;display:block;background:var(--board-deep);border:1px solid var(--rule-soft);border-radius:4px">
<title id="vrp-titulo">Optimal routes: vehicle 1 visits 1, 3, 6, 5 and returns, and vehicle 3 visits 1, 4, 2 and returns</title>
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
<text x="345" y="324" text-anchor="middle">depot</text>
<text x="67" y="252" text-anchor="middle">deliver 3, [0,6]</text>
<text x="116" y="40" text-anchor="end">deliver 2, [4,8]</text>
<text x="418" y="30">pick up 2, [5,10]</text>
<text x="637" y="156" text-anchor="middle">deliver 4, [3,10]</text>
<text x="607" y="406" text-anchor="middle">pick up 4, [2,8]</text>
</g>
<g font-family="IBM Plex Sans, sans-serif" font-size="13">
<line x1="24" y1="384" x2="54" y2="384" stroke="#8ec5e8" stroke-width="2.2"/><text x="62" y="389" fill="#ece9df">vehicle 1</text>
<line x1="24" y1="406" x2="54" y2="406" stroke="#f2d06b" stroke-width="2.2"/><text x="62" y="411" fill="#ece9df">vehicle 3</text>
<circle cx="182" cy="384" r="7" fill="none" stroke="#ece9df" stroke-width="1.3"/><text x="196" y="389" fill="#bcc5be">delivery</text>
<circle cx="182" cy="406" r="7" fill="none" stroke="#ece9df" stroke-width="1.3" stroke-dasharray="3 2"/><text x="196" y="411" fill="#bcc5be">pickup</text>
</g>
</svg>
<figcaption>Optimal routes. Each arc shows its cost in hundreds of euros and its duration.</figcaption>
</figure>

| Vehicle | Route | Leaves with | Returns with | Travel | Fixed |
|---|---|---:|---:|---:|---:|
| 1 | $1\to3\to6\to5\to1$ | 5 hl | 2 hl | $4+5+2+6=17$ | 3 |
| 3 | $1\to4\to2\to1$ | 4 hl | 4 hl | $4+2+3=9$ | 1 |
| | | | | **26** | **4** |

| Vehicle | Node | Arrival | Window | Start | Wait | Load after node |
|---|---|---:|---|---:|---:|---:|
| 1 | 3 (deliver 3) | 2.0 | $[0,6]$ | 2.0 | 0 | 2 |
| 1 | 6 (deliver 2) | 4.5 | $[4,8]$ | 4.5 | 0 | 0 |
| 1 | 5 (pick up 2) | 5.5 | $[5,10]$ | 5.5 | 0 | 2 |
| 1 | back to depot | 8.5 | | | | 2 |
| 3 | 4 (deliver 4) | 2.0 | $[3,10]$ | 3.0 | **1.0** | 0 |
| 3 | 2 (pick up 4) | 4.0 | $[2,8]$ | 4.0 | 0 | 4 |
| 3 | back to depot | 5.5 | | | | 4 |

Vehicle 1 leaves full (5 hl, exactly its capacity) and empties its load at customers 3 and 6 before picking up at 5. Vehicle 3 reaches customer 4 at 2 and has to wait one hour for its window to open. The GAMS output file gives $T_2^3=8$ for customer 2: any start time between 4 and 8 is feasible and costs the same, and the table uses the earliest one.

## Conclusions

The model combines the typical pieces of a real routing problem (capacity, time windows, a heterogeneous fleet, fixed costs), and all of them are linearized with well-chosen constants. With five customers the solver finds and certifies the optimum right away. On large instances, the weakness of the MTZ constraints and of the $M$ constants would call for a stronger formulation or for heuristic methods like those of [Advanced Optimization Techniques](/en/courses/tao).
