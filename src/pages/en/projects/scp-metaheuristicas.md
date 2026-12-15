---
layout: ../../../layouts/ProjectLayout.astro
slug: scp-metaheuristicas
resumen: A follow-up to the greedy heuristics assignment. We implemented three metaheuristics for the set covering problem, tuned their parameters and compared them under the same CPU budget. The tabu search that accepts penalized infeasible solutions finds solutions whose structure resembles the optimum's, and gets within 0.55% of it.
datos: SCP18 and five other 500 × 10,000 instances; 10 seeds and 150 s of CPU per run
autoria: two-person project. My part was the tabu search and the VNS; my teammate's, the constructive heuristic, the local search and GRASP
---

<div class="resultados">

Results on SCP18, 10 seeds and 150 s of CPU

- **Tabu search, variant P**: best $z = 381.8860$ (**0.55%** above the optimum 379.7808), mean 383.5410.
- Even its worst seed beats the best solution of the other three methods.
- The ranking holds on all six instances: tabu P (1.51% on average), VNS (2.82%), GRASP (3.22%) and tabu F (3.47%).

</div>

## The problem

It is the same **set covering problem** as in [assignment 1](/en/projects/scp-heuristicos): choose minimum-cost columns that cover all 500 rows,

$$
\min \sum_{j=1}^{n} c_j x_j \quad\text{s.t.}\quad \sum_{j=1}^{n} a_{ij}x_j \geq 1,\ \ i=1,\dots,m, \qquad x_j\in\{0,1\}.
$$

There, the best greedy algorithm landed 7.37% above the optimum, and the greedy solutions had many small columns while the optimum has 50 large ones. Metaheuristics try to escape that kind of solution by balancing **intensification** (digging deeper around good solutions) and **diversification** (exploring other regions).

## Mathematics

### Notation and neighborhoods

A solution is the set of chosen columns $S$, with cost $z(S)$. If $I_j$ are the rows covered by column $j$ and $J_i$ the columns that cover row $i$, the implementation maintains incrementally:

$$
\nu_i(S) = |S\cap J_i|,\qquad U(S) = \{i : \nu_i(S)=0\},\qquad \kappa_j(S) = |\{i\in I_j : \nu_i(S)=1\}|,\qquad \omega_k(S) = |I_k\cap U(S)| .
$$

That is: how many times each row is covered, which rows are left uncovered, how many *critical* rows each column of the solution has (rows that only it covers), and how many uncovered rows each outside column would cover. The local search uses two neighborhoods:

$$
\mathcal{N}_1(S)=\bigl\{\rho_k\bigl(S\cup\{k\}\bigr):\ k\notin S\bigr\},\qquad
\mathcal{N}_2(S)=\bigl\{\rho\bigl(\gamma(S\setminus\{j\};\{j\})\bigr):\ j\in S\bigr\},
$$

where $\rho$ removes redundant columns and $\gamma$ repairs with the greedy rule. $\mathcal N_1$ adds a column and removes the ones that become unnecessary (swapping several for one); $\mathcal N_2$ removes one and repairs (swapping one for several).

### Tabu search

At each iteration the search moves to the **best allowed neighbor, even if it is worse** than the current solution. To avoid falling straight back into the local optimum, a memory forbids undoing recent moves for $t$ iterations, with $t$ drawn from $[t_{\min},t_{\max}]$. A forbidden move is accepted if it improves the best known feasible solution (aspiration criterion), and the long-term memory penalizes the most repeated moves:

$$
\varphi(\mu)=\Delta C(\mu)+\lambda\,\frac{f(\mu)}{f_{\max}}\;\mathbf{1}\!\left[\Delta C(\mu)\ge 0\right].
$$

I implemented two variants. **Variant F** only visits feasible solutions and uses the neighborhoods $\mathcal N_1\cup\mathcal N_2$. **Variant P** accepts solutions with uncovered rows and penalizes them:

$$
C(S)=z(S)+P\,u(S),\qquad P=\theta\,\frac{z_0}{m},
$$

with single-column moves whose change in cost has a closed form:

$$
\text{remove } j\in S:\ \ \Delta C=-c_j+P\,\kappa_j(S),\qquad
\text{add } k\notin S:\ \ \Delta C=c_k-P\,\omega_k(S).
$$

<div class="caja teorema">

**Why variant P picks different columns.** If $k$ and $k'$ are candidates to enter with $\omega_k>\omega_{k'}$,

$$
\Delta C_k-\Delta C_{k'}=(c_k-c_{k'})-P\,(\omega_k-\omega_{k'})\;\le\;(c_k-c_{k'})-P,
$$

which is negative as soon as $c_k-c_{k'}<P$. With a high penalty the rule is lexicographic: first the column that covers **the most uncovered rows** and, on ties, the cheapest one. The greedy ratio rule $\omega_k/c_k$ does the opposite and favors very cheap columns that cover few rows. That is why variant P reaches solutions with a few large columns, like the optimum.

</div>

Since single-column moves are weak, every $W=1000$ iterations the best feasible solution of the window is improved with a variable neighborhood descent (VND), without altering the tabu trajectory.

### Variable neighborhood search (VNS)

A local optimum with respect to one neighborhood need not be one with respect to another. General VNS alternates a random **perturbation** of increasing size with a local search:

$$
\Omega_k(S)=\rho\bigl(\gamma(S\setminus D;\,D)\bigr),\qquad D\sim\mathcal{U}\{D\subseteq S:\ |D|=k\},
$$

that is, remove $k$ random columns, repair without letting them back in, and clean up redundant columns. If the subsequent local search improves the solution, it is accepted and $k$ goes back to 1; otherwise $k+1$ is tried, up to $k_{\max}=5$.

## Implementation

Everything is in C, with a shared module (input, incremental data structures, constructive heuristic, local search) and one executable per method. Evaluating a variant-P move does not require building any neighbor: a single pass over the columns using $\kappa$ and $\omega$ is enough, and those are updated only for the columns of rows whose state changes.

<div class="code-file">tabu/implementacion.c (variant P, excerpt)</div>

```c
/* --- Remove a column j from the solution --- */
for (k = 0; k < b->nsol; k++) {
    int j = b->sol[k], tabu, asp;
    double dC, valor;
    tabu = (M->hasta_salir[j] >= it);            /* it entered recently */
    dC = -d->c[j] + pen * b->ncrit[j];           /* saves c_j, uncovers its critical rows */
    asp = (b->nunc + b->ncrit[j] == 0 && b->z - d->c[j] < zmejor - EPS);
    if (tabu && !asp) continue;                  /* tabu without aspiration */
    valor = valor_movimiento(M, dC, M->frec_sal[j]);   /* + long-term memory */
    if (valor < vmej) { vmej = valor; mejor = j; tipo = 2; tabu_mejor = tabu; }
}

/* --- Add a column k that covers some uncovered row --- */
if (b->nunc > 0) {
    for (k = 0; k < d->n; k++) {
        int tabu, asp;
        double dC, valor;
        if (b->en_sol[k] || unc[k] == 0) continue;
        tabu = (M->hasta_entrar[k] >= it);       /* it left recently */
        dC = d->c[k] - pen * unc[k];             /* costs c_k but covers unc[k] rows */
        /* ... same aspiration and memory ... */
    }
}
```

For a fair comparison, every method stops on **CPU time**, uses the same 10 seeds and the same initial solution for each seed, and all were run on the same computer. We did the tuning (60 s per run) sequentially, one parameter at a time, with bash and Python scripts that each of us could launch from our own computer. The reference optima were computed with the HiGHS integer solver.

| Parameter | Tabu F | Tabu P | VNS |
|---|---|---|---|
| Moves | $\mathcal N_1\cup\mathcal N_2$ | add or remove one column | perturbation $\Omega_k$, $k=1,\dots,5$ |
| Tabu tenure | $[30,80]$ | $[30,80]$ | |
| Long-term memory $\lambda$ | 0.1 | 0.5 | |
| Penalty $\theta$ | | 50 ($P\approx40$) | |
| Local search | | VND every 1000 iterations | VND $\mathcal N_1\to\mathcal N_2$, best improvement |

## Results

| Method | Best $z$ | Mean $z$ | Std. dev. | Mean gap | Columns |
|---|---:|---:|---:|---:|---:|
| Tabu F | 392.1194 | 392.8434 | 0.50 | 3.44% | 127–136 |
| **Tabu P** | **381.8860** | **383.5410** | 1.06 | **0.99%** | **56–69** |
| VNS | 389.7191 | 390.7201 | 0.47 | 2.88% | 122–131 |
| GRASP | 391.4676 | 392.2873 | 0.53 | 3.29% | 126–133 |

For reference, the best greedy algorithm with redundancy elimination gave 407.7816 and the deterministic local search, 397.5325.

<figure class="figura">
<img src="/img/scp-metaheuristicas/comparacion_semillas.png" alt="Best solution of each seed for the four methods" loading="lazy">
<figcaption>Best solution of each seed with 150 s of CPU. Each dot is a seed and the horizontal line is the method's mean.</figcaption>
</figure>

<figure class="figura">
<img src="/img/scp-metaheuristicas/comparacion_convergencia.png" alt="Evolution of the mean best z over CPU time" loading="lazy">
<figcaption>Mean best z over the 10 seeds at each instant. VNS leads during the first second; between 5 and 10 s tabu P overtakes all the others, and it is the one that keeps improving most after 60 s.</figcaption>
</figure>

The explanation lies in the **structure** of the solutions. The optimum has 50 columns that cover 16.9 rows each on average. GRASP, VNS and tabu F improve the initial solution but keep its structure: about 130 columns covering between 6 and 7 rows. Tabu P, on all ten seeds, reaches solutions with 56 to 69 columns covering between 12.0 and 14.8 rows, much closer to the optimum.

<figure class="figura">
<img src="/img/scp-metaheuristicas/estructura_soluciones.png" alt="Solution cost against the average number of rows covered by their columns" loading="lazy">
<figcaption>Cost against the average number of rows covered per column. Tabu P is the only method that moves toward the structure of the optimum.</figcaption>
</figure>

On five other instances of the same type, the ranking holds on every one:

| Instance | Optimum | Tabu F | Tabu P | VNS | GRASP | Local search |
|---|---:|---:|---:|---:|---:|---:|
| SCP04 | 344.5675 | 3.33% | **1.31%** | 2.74% | 3.16% | 3.74% |
| SCP05 | 347.3748 | 3.29% | **1.19%** | 2.65% | 2.77% | 3.88% |
| SCP12 | 359.2725 | 3.62% | **1.71%** | 2.88% | 3.35% | 4.69% |
| SCP18 | 379.7808 | 3.44% | **0.99%** | 2.88% | 3.29% | 4.67% |
| SCP19 | 359.4288 | 3.35% | **1.51%** | 2.71% | 3.07% | 4.56% |
| SCP23 | 363.8613 | 3.79% | **2.34%** | 3.08% | 3.64% | 4.48% |
| Mean | | 3.47% | **1.51%** | 2.82% | 3.22% | 4.34% |

Mean gap to the optimum with 10 seeds and 150 s of CPU.

## Conclusions

What sets variant P apart is not just that it accepts infeasible solutions, but the **rule by which columns enter**: with a high penalty it prioritizes covering many rows at once, which is exactly what the ratio rule fails to do. Its iterations are also very cheap, so in the same time it explores many more solutions. In exchange, it is the least stable across seeds, although every seed ends up better than the other methods.

The limitations are clear: the tuning was sequential and on a limited budget, and the six instances are very similar to one another. Possible improvements are a restart of variant P when it stagnates, and construction and repair rules that prioritize coverage in GRASP and VNS.
