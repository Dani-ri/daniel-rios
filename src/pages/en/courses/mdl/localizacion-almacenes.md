---
layout: ../../../../layouts/ProjectLayout.astro
slug: localizacion-almacenes
resumen: A company can build up to three warehouses to serve two customers. Each warehouse has a capacity and a fixed cost, and each shipment a transport cost. I formulate it as a mixed-integer linear program, solve it with Excel Solver and with GAMS, and explain why the optimal solution discards the warehouse that best serves the large customer.
datos: 3 candidate warehouses, 2 customers, total demand of 8,000 units per month
---

<div class="resultados">

Results

- Build **warehouses 1 and 3**. Warehouse 2 does not pay off.
- Minimum cost $z^* = 15{,}000 + 15{,}500 = $ **30,500 m.u. per month** (fixed costs plus transport).
- Excel Solver and GAMS (with SCIP) give the same solution, with a zero optimality gap.

</div>

## The problem

The decision is **which warehouses to build** and **how to split the demand** so that the total monthly cost is as small as possible.

| | Customer 1 | Customer 2 | Capacity (units/month) | Fixed cost (m.u./month) |
|---|---:|---:|---:|---:|
| Warehouse 1 | 1.50 | 2.00 | 4,000 | 8,000 |
| Warehouse 2 | 2.00 | 1.50 | 5,000 | 12,000 |
| Warehouse 3 | 2.50 | 2.25 | 6,000 | 7,000 |
| Demand (units/month) | 3,000 | 5,000 | | |

The first two columns are the transport costs per unit.

## Mathematics

There is one variable for each kind of decision: $y_i\in\{0,1\}$ equals 1 if warehouse $i$ is built, and $x_{ij}\ge0$ are the monthly units shipped from warehouse $i$ to customer $j$. With fixed costs $F_i$, capacities $K_i$, demands $d_j$ and transport costs $c_{ij}$:

$$
\begin{aligned}
\min\quad & z=\sum_{i}F_i\,y_i+\sum_{i}\sum_{j}c_{ij}\,x_{ij}\\
\text{s.t.}\quad & \sum_{j}x_{ij}\le K_i\,y_i, && i=1,2,3 \quad\text{(capacity)}\\
& \sum_{i}x_{ij}= d_j, && j=1,2 \quad\text{(demand)}\\
& x_{ij}\ge 0,\quad y_i\in\{0,1\}.
\end{aligned}
$$

<div class="caja teorema">

**One constraint doing two jobs.** $\sum_j x_{ij}\le K_i\,y_i$ prevents shipping from a warehouse that is not built ($y_i=0$) and, if anything is shipped, forces $y_i=1$ and therefore payment of its fixed cost. This is the standard way to model a fixed cost, and using the capacity itself as the constant, which is the smallest valid one, gives the tightest linear relaxation.

</div>

It is a mixed-integer problem with 6 continuous variables, 3 binary ones and 5 constraints.

## Implementation

**In Excel Solver**, the data, variables, constraints and objective sit in separate blocks of the sheet. Costs are computed with `SUMPRODUCT` and the $y_i$ are declared binary. It is solved with *Simplex LP*, and two details matter: turning off the option that ignores integer constraints, and setting the integer optimality tolerance to 0%.

**In GAMS** the model is written almost exactly as on paper:

<div class="code-file">Construccion_almacenes.gms (descriptions translated)</div>

```text
SETS
i warehouses / A1 * A3 /
j customers  / C1, C2 /
PARAMETERS
f(i) monthly construction cost of warehouse i
     / A1 8000, A2 12000, A3 7000 /
k(i) capacity of warehouse i in units
     / A1 4000, A2 5000, A3 6000 /
d(j) monthly demand of customer j in units
     / C1 3000, C2 5000 /
TABLE c(i,j) unit transport cost from warehouse i to customer j
        C1      C2
A1      1.50    2.00
A2      2.00    1.50
A3      2.50    2.25
VARIABLES
VFO      Objective function value: total monthly cost
X(i,j)   Units shipped from warehouse i to customer j
Y(i)     Equals 1 if warehouse i is built and 0 otherwise
POSITIVE VARIABLE X
BINARY VARIABLE Y
EQUATIONS
FO            Total monthly cost
CAPACIDAD(i)  A warehouse only ships if it is built, and within its capacity
DEMANDA(j)    Meet each customer's demand ;
FO..           VFO =E= SUM(i, f(i)*Y(i)) + SUM((i,j), c(i,j)*X(i,j)) ;
CAPACIDAD(i).. SUM(j, X(i,j)) =L= k(i)*Y(i) ;
DEMANDA(j)..   SUM(i, X(i,j)) =E= d(j) ;
MODEL ALMACENES /ALL/ ;
OPTION optcr = 0 ;
SOLVE ALMACENES USING MIP MINIMIZING VFO ;
DISPLAY Y.L, X.L, VFO.L ;
```

The solver (SCIP) proves optimality at the root node.

## Results

<figure class="figura">
<svg viewBox="0 0 640 300" role="img" aria-labelledby="alm-titulo" style="width:100%;height:auto;display:block;background:var(--board-deep);border:1px solid var(--rule-soft);border-radius:4px">
<title id="alm-titulo">Optimal shipments: warehouse 1 sends 3000 units to customer 1 and 1000 to customer 2, warehouse 3 sends 4000 to customer 2 and warehouse 2 is not built</title>
<g font-family="IBM Plex Sans, sans-serif" font-size="13" fill="#8a968e">
<text x="40" y="28">warehouses</text>
<text x="470" y="28">customers</text>
</g>
<g stroke-linecap="round" fill="none">
<line x1="178" y1="70" x2="462" y2="90" stroke="#8ec5e8" stroke-width="7"/>
<line x1="178" y1="74" x2="462" y2="208" stroke="#8ec5e8" stroke-width="2.6"/>
<line x1="178" y1="250" x2="462" y2="214" stroke="#8ec5e8" stroke-width="9.5"/>
</g>
<g font-family="IBM Plex Sans, sans-serif" font-size="13" fill="#ece9df">
<text x="300" y="66">3,000</text>
<text x="246" y="132">1,000</text>
<text x="300" y="256">4,000</text>
</g>
<g font-family="CMU Serif, Georgia, serif" font-size="18" fill="#ece9df">
<rect x="40" y="48" width="138" height="48" rx="3" fill="#202b26" stroke="#8ec5e8" stroke-width="1.5"/>
<text x="50" y="78">Warehouse 1</text>
<rect x="40" y="138" width="138" height="48" rx="3" fill="none" stroke="#5a6a62" stroke-width="1.2" stroke-dasharray="5 4"/>
<text x="50" y="168" fill="#8a968e">Warehouse 2</text>
<rect x="40" y="228" width="138" height="48" rx="3" fill="#202b26" stroke="#8ec5e8" stroke-width="1.5"/>
<text x="50" y="258">Warehouse 3</text>
<rect x="462" y="66" width="138" height="48" rx="24" fill="#202b26" stroke="#ece9df" stroke-width="1.5"/>
<text x="478" y="96">Customer 1</text>
<rect x="462" y="186" width="138" height="48" rx="24" fill="#202b26" stroke="#ece9df" stroke-width="1.5"/>
<text x="478" y="216">Customer 2</text>
</g>
<g font-family="IBM Plex Sans, sans-serif" font-size="12.5" fill="#8a968e">
<text x="40" y="114">4,000 of 4,000</text>
<text x="40" y="204">not built</text>
<text x="40" y="294">4,000 of 6,000</text>
<text x="462" y="132">demand 3,000</text>
<text x="462" y="252">demand 5,000</text>
</g>
</svg>
<figcaption>Optimal shipments in units per month. The width of each arrow is proportional to what it carries.</figcaption>
</figure>

The fixed cost is $8{,}000+7{,}000=15{,}000$ and the transport cost $1.5\cdot3{,}000+2\cdot1{,}000+2.25\cdot4{,}000=15{,}500$.

### Why this is the answer

- **At least two warehouses are needed**: total demand is 8,000 units and none of them has that capacity.
- **Warehouse 2 does not pay off**, even though it is the cheapest one for serving customer 2. With warehouses 1 and 2, transport would drop to 12,000, but its fixed cost is 5,000 higher than warehouse 3's, and the 3,500 saving does not cover it: that combination would cost 32,000.
- **The split**: customer 1 is served entirely from warehouse 1, its cheapest option. The 1,000 units warehouse 1 has left over go to customer 2, because they cost 2.00 against 2.25 from warehouse 3. Serving customer 1 from warehouse 3 to free up capacity in warehouse 1 would cost one more unit per shipment and only save 0.25.
- **Spare capacity**: warehouse 1 runs at full capacity and warehouse 3 has 2,000 units to spare. Warehouse 3 is chosen for its low fixed cost, not because all of its capacity is needed.

## Conclusions

With three warehouses there are only eight possible combinations and they could all be tried by hand, but the model scales unchanged to hundreds of warehouses and customers, which is where binary variables and an integer solver become essential. Solving it with two different tools serves as a check and shows which settings need watching in each one.
