---
layout: ../../../../layouts/ProjectLayout.astro
slug: scp-heuristicos
resumen: Eight greedy algorithms for the minimum-cost set covering problem, written in C with the matrix stored in sparse format and run on an instance with 500 rows and 10,000 columns. The best one lands 7.37% above the optimum in 6 milliseconds, and I prove why it terminates, why it is feasible and how wrong it can possibly be.
datos: SCP18 (OR-Library), m = 500, n = 10,000, density 1.5%
---

<div class="resultados">

Results

- Best solution: **G2v+R**, with $z = 407.7816$ and 177 columns, **7.37%** above the optimum $z^* = 379.7808$.
- All eight solutions are feasible, and the four with redundancy elimination are minimal.
- Every algorithm runs in under 6 ms, and the row-based greedy ones in under 0.4 ms.

</div>

## The problem

There are $m$ elements to cover (the *rows*) and $n$ available subsets (the *columns*). Choosing column $j$ costs $c_j>0$ and covers the rows in $S_j$. The **minimum-cost set covering problem** (SCP) asks for the cheapest collection of columns that covers every row. It shows up in facility location, crew scheduling and shift design, and it is NP-hard, so large instances are handled with heuristics.

With the incidence matrix $A=(a_{ij})$, where $a_{ij}=1$ if column $j$ covers row $i$, and $x_j=1$ if column $j$ is chosen, it is the integer program

$$
z^* = \min\Big\{ \sum_{j=1}^n c_j x_j \;:\; \sum_{j=1}^n a_{ij}x_j \ge 1,\ i=1,\dots,m;\ \ x\in\{0,1\}^n \Big\}.
$$

The instance `SCP18.dat` has 500 rows, 10,000 columns and 75,221 ones. Two of its features explain almost all the results: costs are **correlated with column size** (correlation 0.676: columns that cover more rows are more expensive), and there are 10 empty columns that no algorithm should ever pick.

## Mathematics

### A common greedy scheme

The four algorithms start from $x=0$ and add columns one at a time until everything is covered. If $M$ is the set of rows not yet covered, choosing column $k$ sets $x_k\leftarrow1$, $z\leftarrow z+c_k$ and $M\leftarrow M\setminus S_k$. They differ in how they pick $k$:

| Algorithm | Selection rule |
|---|---|
| G1var | the column covering the most new rows, $\max_j \lvert S_j\cap M\rvert$ |
| G2var | the lowest cost per new row, $\max_j \lvert S_j\cap M\rvert / c_j$ (Chvátal) |
| G1row | the hardest row to cover and, for it, the cheapest column |
| G2row | the hardest row to cover and, for it, the best ratio |

<div class="caja teorema">

**Proposition.** If every chosen column satisfies $S_k\cap M\neq\emptyset$, the scheme stops after at most $m$ iterations with a feasible cover.

Each iteration reduces $\lvert M\rvert$ by at least one, and as long as some row $i\in M$ remains, any column covering it is a candidate. The invariant $M = \{1,\dots,m\}\setminus\bigcup_{x_j=1}S_j$ gives feasibility once $M=\emptyset$.

</div>

### Chvátal's guarantee

G2var is the only one with a quality bound. Let $d=\max_j\lvert S_j\rvert$ and $H(d)=1+\tfrac12+\dots+\tfrac1d$.

<div class="caja teorema">

**Theorem (Chvátal, 1979).** The G2var solution satisfies $z^{G} \le H(d)\, z^*$.

*Proof idea.* When an iteration chooses $k$, its cost is split among the rows it covers for the first time: each one gets the price $p_i = c_k/\lvert S_k\cap M\rvert$, so that $\sum_i p_i = z^G$. For any column $j$ with rows $i_1,\dots,i_s$ sorted by the order in which they get covered, when $i_r$ is covered at least $s-r+1$ rows of $j$ were still uncovered, and since the greedy picked the best option, $p_{i_r}\le c_j/(s-r+1)$. Adding up, the rows of $j$ pay at most $c_j H(s)\le c_j H(d)$. Summing over the columns of an optimal solution finishes the proof.

</div>

In this instance $d=28$ and $H(28)\approx 3.93$: a priori G2var could cost almost four times the optimum. In practice it lands 11.55% above it. G1var, on the other hand, has no guarantee at all when costs are present: a single huge, expensive column can beat many small, cheap ones.

### Removing redundant columns

A solution is **minimal** if no column can be removed without leaving a row uncovered. Since all costs are positive, every optimal solution is minimal. After each greedy run, the chosen columns are scanned from **most to least expensive**, and each one whose rows are all covered by others is removed. One pass is enough: if a column could not be removed, it had a row that only it covered, and that stays true when other columns are removed.

## Implementation

The program is written in C. With a density of 1.5%, storing $A$ as a dense matrix would mean five million integers that are almost all zero, so it is stored in **double sparse format**, by rows and by columns at the same time (`row_ptr`, `row_col_idx`, `col_ptr`, `col_row_idx`). Traversing the columns that cover a row, or the rows of a column, costs exactly its size, and memory use is 31 times smaller.

The key piece is keeping up to date, for each column, how many uncovered rows it would cover, $\lvert S_j\cap M\rvert$. Recomputing it at every iteration would cost $O(\mathrm{nnz})$. Instead a counter is stored and, when a row becomes covered, one is subtracted from every column that covers it. Since each row gets covered only once, the total cost of all the updates is $O(\mathrm{nnz})$:

<div class="code-file">scp_heuristicos.c (with added comments)</div>

```c
static void cubrir_columna(int k, char *cubierta, int *cnt, int *nm)
{
    int q, qq, i;
    for (q = col_ptr[k]; q < col_ptr[k + 1]; q++) {   /* rows of S_k */
        i = col_row_idx[q];
        if (!cubierta[i]) {
            cubierta[i] = 1;
            (*nm)--;                                   /* |M| drops by one */
            for (qq = row_ptr[i]; qq < row_ptr[i + 1]; qq++)
                cnt[row_col_idx[qq]]--;                /* columns that covered i */
        }
    }
}
```

Ties are broken deterministically (in G1var, the cheapest column first and then the lowest index), and the file is read in two passes so the arrays are sized exactly. Each algorithm runs 500 times to measure its average time. As an external reference, and not as part of the heuristics, the optimum was computed with HiGHS: the linear relaxation already has an integer solution, with value $379.7808$, which certifies that it is optimal.

## Results

| Algorithm | Columns | $z(x)$ | Gap to optimum | Time (ms) |
|---|---:|---:|---:|---:|
| G1var | 48 | 452.6116 | 19.18% | 1.27 |
| G1v+R | 48 | 452.6116 | 19.18% | 1.37 |
| G2var | 245 | 423.6574 | 11.55% | 5.27 |
| **G2v+R** | **177** | **407.7816** | **7.37%** | **5.75** |
| G1row | 289 | 459.7111 | 21.05% | 0.29 |
| G1r+R | 253 | 446.5170 | 17.57% | 0.37 |
| G2row | 132 | 415.1589 | 9.32% | 0.17 |
| G2r+R | 126 | 412.9145 | 8.72% | 0.19 |
| Optimum | 50 | 379.7808 | 0 | |

<figure class="figura">
<img src="/img/scp-heuristicos/comparacion.png" alt="Bar chart with the gap to the optimum of the eight algorithms" loading="lazy">
<figcaption>Relative gap to the optimum. Redundancy elimination improves three of the four greedy algorithms.</figcaption>
</figure>

The rules that combine **cost and coverage** (G2var, G2row) clearly beat those that look at only one of the two. G1var picks large columns, like the optimum does (48 against 50, sharing 31), but because of the cost-size correlation those columns are expensive. G1row does the opposite: it always picks the cheapest column for the critical row and ends up with 289 columns, covering each row almost three times.

<figure class="figura">
<img src="/img/scp-heuristicos/convergencia.png" alt="Covered rows against accumulated cost for each greedy algorithm" loading="lazy">
<figcaption>Covered rows against accumulated cost during construction. G2var covers a huge number of rows at almost no cost at first and gets expensive at the end, when redundancies appear.</figcaption>
</figure>

Redundancy elimination helps more the more short-sighted the greedy rule is: nothing in G1var, 68 columns and almost 16 cost units in G2var. Its computational cost is negligible, so it always pays off.

## Conclusions

The best heuristic solutions have **many small, cheap columns** and barely share any columns with the optimum, which uses **a few large columns**. The solution space has many near-optimal solutions with very different structures, and Chvátal's bound ($\times 3.93$) is very pessimistic compared with what is observed ($\times 1.12$).

That difference in structure was the starting point of the [metaheuristics project](/en/projects/scp-metaheuristicas): a search that knows how to swap groups of small columns for a large one should get much closer to the optimum, and it did.
