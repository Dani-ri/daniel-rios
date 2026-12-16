---
layout: ../../../../layouts/ProjectLayout.astro
slug: seguridad-tabla
resumen: Before publishing a table with suppressed cells, you have to check that nobody can work them out from the totals. With 42 linear programs I compute the smallest and largest possible value of every hidden cell, and I explain the result with a graph in which cycles protect the data and bridges give them away.
datos: an 11 × 10 table with its totals and 21 hidden cells
---

<div class="resultados">

Results

- Three **unprotected** values that can be recovered with a subtraction: D-VII $=17$, D-IX $=7$ and G-V $=18$.
- Maximum width of 21, in the four cells B-II (5:26), B-V (0:21), E-II (2:23) and E-V (0:21).
- There are only three distinct widths (21, 17 and 11), one for each cycle of the hidden-cell graph.

</div>

## The problem

An agency publishes a table with 11 rows (A to K) and 10 columns (I to X) along with its row and column totals, but hides 21 cells to protect confidential data. An intruder who knows the totals and the published cells can write equations for the hidden ones. The question is, for each hidden cell, **which range of values it can take** knowing only what was published and that all values are non-negative. If the minimum and the maximum coincide, the value is exposed. This is the audit that statistical disclosure control performs before publication.

## Mathematics

### The polyhedron of possible tables

All the intruder knows about the hidden cells of a row is how much they add up to: the total minus the published values. That is the row **residual** $r_i$, and $c_j$ is the column residual. For example, $r_{\mathrm A} = 120-(15+5+9+20+9+11+20+8) = 23$. If $S$ is the set of hidden cells, the tables the intruder cannot rule out are the points of

$$
P=\Bigl\{x\in\mathbb{R}^{21} :\ \sum_{j:(i,j)\in S}x_{ij}=r_i\ \ \forall i,\quad \sum_{i:(i,j)\in S}x_{ij}=c_j\ \ \forall j,\quad x\ge 0\Bigr\}.
$$

That is 19 equations in 21 unknowns, but one is redundant (rows and columns add up to the same 265): the rank is 18, which leaves **3 degrees of freedom**.

### One interval per cell, two linear programs

For each hidden cell $e$,

$$
L_e=\min\{x_e : x\in P\},\qquad U_e=\max\{x_e : x\in P\},
$$

so there are $2\cdot 21 = 42$ linear programs. Two properties guarantee that this answers the question exactly:

<div class="caja teorema">

**Every value in the interval is possible.** $P$ is convex: if $x^L$ and $x^U$ are the optimal tables, $(1-\lambda)x^L+\lambda x^U\in P$ for every $\lambda\in[0,1]$, and its cell $e$ sweeps the whole of $[L_e,U_e]$.

**The endpoints are integers.** Every column of the constraint matrix has exactly two ones, one in the equation of its row and one in that of its column: it is the incidence matrix of a bipartite graph, which is **totally unimodular**. With integer right-hand sides, every vertex of $P$ is integer, and the optimum of a linear program is attained at a vertex.

</div>

### Cycles and bridges

To understand the results, draw a graph with one node per row and per column, and one edge per hidden cell, joining its row to its column.

<figure class="figura">
<img src="/img/seguridad-tabla/fig3_grafo.png" alt="Bipartite graph of the hidden cells with three cycles joined by three bridges" loading="lazy">
<figcaption>Graph of the hidden cells: three cycles joined by three bridges. The bridges are the unprotected values.</figcaption>
</figure>

- **Cycles protect.** If, along a cycle (row, column, row…), $t$ is added to one cell, subtracted from the next, added to the next and so on, no total changes. The intruder cannot work out that $t$. There are three cycles, as many as degrees of freedom: $21$ edges $-\ 19$ nodes $+\ 1 = 3$.
- **Bridges give the data away.** A cell that lies on no cycle (removing it splits the graph in two) has a fixed value. Add up the residuals of the columns in the piece that contains the bridge's column and subtract those of its rows: the interior cells cancel and only the bridge remains.

$$
x_{\mathrm{D,VII}} = (c_{\mathrm I}+c_{\mathrm{VII}}+c_{\mathrm{VIII}})-(r_{\mathrm A}+r_{\mathrm F}+r_{\mathrm I}) = 91-74 = 17,
\qquad x_{\mathrm{G,V}} = (28+39)-(26+23) = 18.
$$

Once the bridges are known, each cycle depends on a single parameter $t$, and the condition $x\ge0$ on each cell bounds $t$ on one side. In the cycle of rows B, E and columns II, V, with $t = x_{\mathrm{B,II}}$:

$$
x_{\mathrm{B,II}}=t,\quad x_{\mathrm{E,II}}=28-t,\quad x_{\mathrm{E,V}}=t-5,\quad x_{\mathrm{B,V}}=26-t
\quad\Longrightarrow\quad t\in[5,26].
$$

Since every cell of a cycle equals "constant $\pm\,t$", all the cells of the same cycle have the same width.

## Implementation

In Python. The hidden cells are numbered and $A_{eq}x = b_{eq}$ is built with one row for each row or column of the table that contains a hidden cell. For each cell, the cost vector $e_k$ makes the objective equal exactly $x_k$. Both $e_k^\top x$ and $-e_k^\top x$ are minimized:

<div class="code-file">codigo/modelo_lp.py (excerpt)</div>

```python
for k, celda in enumerate(ocultas):
    e_k = np.zeros(n_var)
    e_k[k] = 1.0                                         # c·x = x_k

    valor_min, x_min = resolver_pl(e_k, A_eq, b_eq)      # min  x_k
    valor_neg, x_max = resolver_pl(-e_k, A_eq, b_eq)     # min -x_k
    valor_max = -valor_neg                               # = max x_k

    # A_eq is totally unimodular and b_eq is integer: the optima must be integers
    lo, hi = round(valor_min), round(valor_max)
    assert abs(valor_min - lo) < tol and abs(valor_max - hi) < tol
```

The `assert` is not decoration: if any optimum were not an integer, the theory would have been misapplied. There are also two independent checks that agree on all 21 cells: a **maximum flow** that tests every possible integer value of every cell, and the hand computation with cycles and bridges from the previous section.

## Results

<figure class="figura">
<img src="/img/seguridad-tabla/fig1_tabla_intervalos.png" alt="Published table with the interval of each hidden cell colored by width" loading="lazy">
<figcaption>The published table with the interval (min:max) of each hidden value, colored by width. In red, the unprotected values.</figcaption>
</figure>

| Cycle | Cells as functions of $t$ | $t\in$ | Width |
|---|---|---|---:|
| B, E / II, V | B-II $=t$, E-II $=28-t$, E-V $=t-5$, B-V $=26-t$ | $[5,26]$ | **21** |
| A, F, I / I, VII, VIII | A-I $=t$, I-I $=28-t$, I-VIII $=t+6$, F-VIII $=18-t$, F-VII $=t-1$, A-VII $=23-t$ | $[1,18]$ | 17 |
| C, G, H, J / III, IV, VI, IX | C-III $=t$, H-III $=25-t$, H-VI $=t-1$, G-VI $=19-t$, G-IV $=t-8$, J-IV $=28-t$, J-IX $=t+6$, C-IX $=31-t$ | $[8,19]$ | 11 |

<figure class="figura">
<img src="/img/seguridad-tabla/fig4_parametro.png" alt="Value of each cell of a cycle as a function of the parameter t" loading="lazy">
<figcaption>Each cell of a cycle is a straight line in t. The cells that reach zero at the endpoints fix the interval of t.</figcaption>
</figure>

## Conclusions

The suppression pattern is **not safe**: D-VII, D-IX and G-V are bridges and can be recovered with a subtraction. Protecting them would require hiding more cells (secondary suppression) until every hidden cell lies on some cycle, and then auditing the table again with the same 42 linear programs. The 42 linear programs give the answer as a list of numbers, while the graph explains at a glance why that is the answer.
