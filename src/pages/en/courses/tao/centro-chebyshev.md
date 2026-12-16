---
layout: ../../../../layouts/ProjectLayout.astro
slug: centro-chebyshev
resumen: What is the largest circle that fits inside a polygon? It looks like a nonlinear geometry problem, but it can be written as a linear program in three variables. I solve it for two polygons, prove with the dual that no larger circle exists, and check the result without using any solver.
datos: two polygons from the assignment, one with ten sides and one given by its four vertices
---

<div class="resultados">

Results

- Case 1 (decagon): center $x_c = (0.1264613692537131,$ $-0.0537308952838071)$, radius $r^* = 1.8296980961251919$. The circle touches sides 3, 7 and 10.
- Case 2 (quadrilateral): $r^* = \dfrac{650}{50+13\sqrt{17}+\sqrt{173}} = 5.5672935244016531$, in closed form.
- Three independent methods match the reference solution with an error below $2\cdot10^{-15}$.

</div>

## The problem

A convex polygon is described by linear inequalities, one per side:

$$
P = \{x\in\mathbb R^2 : a_i^\top x \le b_i,\ i=1,\dots,m\}.
$$

The **Chebyshev center** of $P$ is the center $x_c$ of the largest ball $B(x_c,r)=\{x : \lVert x-x_c\rVert_2\le r\}$ contained in $P$, and $r$ is its radius. It is the "deepest" point of the polygon: the one that is farthest from all of its sides at once. It is used, for example, to choose a robust starting point inside a feasible region.

The assignment asks for it in two cases: a ten-sided polygon given by its inequalities and a quadrilateral given by its vertices.

## Mathematics

### From balls to linear inequalities

A ball fits in the half-plane $a_i^\top x\le b_i$ if and only if its farthest point in the direction of $a_i$ fits, and that point is $x_c + r\,a_i/\lVert a_i\rVert$. By Cauchy-Schwarz, $a_i^\top u \le \lVert a_i\rVert\lVert u\rVert\le r\lVert a_i\rVert$ for every $\lVert u\rVert\le r$, with equality at that point. Therefore

$$
B(x_c,r)\subseteq\{a_i^\top x\le b_i\}
\iff a_i^\top x_c + r\,\lVert a_i\rVert\le b_i
\iff \frac{b_i-a_i^\top x_c}{\lVert a_i\rVert}\ \ge\ r .
$$

The ratio on the right is exactly the distance from $x_c$ to the line of side $i$. Requiring it for all $m$ sides gives a **linear program** in $(x_1,x_2,r)$, because the norms $\lVert a_i\rVert$ are known numbers:

$$
\max\ r \quad\text{s.t.}\quad a_i^\top x_c + \lVert a_i\rVert\,r \le b_i\ \ (i=1,\dots,m),\qquad r\ge 0 .
$$

<figure class="figura">
<img src="/img/centro-chebyshev/idea_bola_y_tejado.png" alt="The ball inside the half-plane and the roof-shaped feasible region of the linear program" loading="lazy">
<figcaption>(a) The ball fits if its farthest point in the direction of the normal does not stick out. (b) The feasible region of the linear program is a roof over the polygon: each side is a plane tilted at 45°. Maximizing r means climbing to the ridge.</figcaption>
</figure>

Geometrically, the feasible region is a **roof** over $P$, and maximizing $r$ means climbing to the top, a vertex where three faces meet. That is why the optimal circle usually touches **three sides**.

### From the quadrilateral to its inequalities

In case 2 the inequalities have to be built. For the side $V_k\to V_{k+1}$ with direction $d=V_{k+1}-V_k$, the vector $a=(d_2,-d_1)$ is perpendicular to the side and the line is $a^\top x = a^\top V_k$. The sign is fixed using an interior point, the centroid $g=(9,\,3.5)$: if $a^\top g > a^\top V_k$, the signs of $a$ and $b$ are flipped so that $g$ satisfies every inequality.

### Exact solution of case 2

The linear program marks three sides as active. Since the data are integers, that system can be solved by hand:

$$
x_2 + r = 9,\qquad 13x_1 + 2x_2 + \sqrt{173}\,r = 200,\qquad -x_1 - 4x_2 + \sqrt{17}\,r = 0 .
$$

From the first, $x_2 = 9-r$, and from the third, $x_1 = (4+\sqrt{17})\,r - 36$. Substituting both into the second, $(50+13\sqrt{17}+\sqrt{173})\,r = 650$. The fourth side is at distance $5.770 > r^*$, and this is no coincidence: a quadrilateral only admits a circle tangent to all four sides if the sums of opposite sides are equal, and here $23.97\neq 24.49$.

### Why it is optimal: the dual certificate

The dual of the problem is

$$
\min\ b^\top\lambda \quad\text{s.t.}\quad A^\top\lambda = 0,\quad \sum_i \lVert a_i\rVert\,\lambda_i \ge 1,\quad \lambda\ge 0 .
$$

<div class="caja teorema">

**Dual bound.** Any feasible $\lambda$ bounds the radius of any circle that fits in $P$:

$$
r \;\le\; r\sum_i \lVert a_i\rVert\lambda_i \;\le\; \sum_i \lambda_i\,(b_i - a_i^\top x_c) \;=\; b^\top\lambda .
$$

The optimal dual value is exactly $r^*$ in both cases: the bound is attained, so no larger circle can exist.

</div>

The geometric reading is a nice one. With weights $w_i = \lVert a_i\rVert\lambda_i^*$ and unit normals $u_i = a_i/\lVert a_i\rVert$, the dual conditions say $\sum_i w_iu_i = 0$ and $\sum_i w_i = 1$: the origin lies inside the triangle formed by the normals of the three tangent sides. If it did not, the circle could be moved away from all three sides at once and grow.

<figure class="figura">
<img src="/img/centro-chebyshev/equilibrio_dual.png" alt="Unit normals of the sides and dual weights of the tangent sides" loading="lazy">
<figcaption>Unit normals of every side (dots) and of the tangent ones (arrows), with their dual weight. The three normals balance out: the origin lies inside their triangle.</figcaption>
</figure>

## Implementation

It is written in Python with `numpy`, `scipy` (HiGHS solver), `matplotlib`, and `sympy` for the exact solution. The core is a single solver call with variables $z=(x_1,x_2,r)$. Since `linprog` minimizes, it minimizes $-r$:

<div class="code-file">the core of the computation, in Python</div>

```python
nrm  = np.linalg.norm(A, axis=1)               # ||a_i|| of each row
c    = [0, 0, -1]                              # min -r  =  max r
A_ub = np.hstack([A, nrm[:, None]])            # row i: [a_i1, a_i2, ||a_i||]
res  = linprog(c, A_ub=A_ub, b_ub=b,
               bounds=[(None, None), (None, None), (0, None)],   # x free, r >= 0
               method="highs")
x1, x2, r = res.x
```

The part that took the most work was **checking** the result in ways that do not depend on the solver:

1. Solving the system of the three active sides.
2. Enumerating every possible basis, that is, every system of 3 constraints (165 in case 1, 10 in case 2), keeping the feasible ones and taking the one with the largest $r$, without any solver.
3. Computing the dual value $b^\top\lambda^*$.

All three are then compared with a reference solution: 40 exact digits in case 1 and the closed form in case 2. The command `python3 main.py` solves both cases, runs the checks, draws the six figures and fills in the assignment sheet.

## Results

<figure class="figura">
<img src="/img/centro-chebyshev/caso1_poligono_y_distancia.png" alt="Decagon with its largest inscribed circle and a map of the distance to the boundary" loading="lazy">
<figcaption>Case 1. (a) The decagon, its lines and the largest inscribed circle, with the tangent sides in blue. (b) The distance to the boundary, which is the roof seen from above: its level curves are shrunken copies of the polygon and its maximum is at the center.</figcaption>
</figure>

<figure class="figura">
<img src="/img/centro-chebyshev/caso2_poligono_y_distancia.png" alt="Quadrilateral with its largest inscribed circle" loading="lazy">
<figcaption>Case 2. The circle touches three of the four sides. The fourth is at distance 5.770.</figcaption>
</figure>

| Method | Case 1 | Case 2 |
|---|---:|---:|
| Linear program with HiGHS | $3.6\cdot10^{-16}$ | $<10^{-15}$ |
| System of the 3 active sides | $4.4\cdot10^{-16}$ | $1.8\cdot10^{-15}$ |
| Basis enumeration, no solver | $4.4\cdot10^{-16}$ | $1.8\cdot10^{-15}$ |
| Dual value ($r^*$ only) | $<10^{-16}$ | $8.9\cdot10^{-16}$ |

Maximum difference from the reference solution. All the errors are at the rounding level of double-precision arithmetic, and in both cases the center is unique.

<figure class="figura">
<img src="/img/centro-chebyshev/holguras_por_lado.png" alt="Slack of each side with respect to the optimal radius" loading="lazy">
<figcaption>Slack of each side, distance to the center minus the radius: zero on the tangent sides and positive on the rest. In case 1, side 5 is only 0.016 away.</figcaption>
</figure>

## Conclusions

A problem that looks geometric and nonlinear becomes linear as soon as the condition "the ball fits" is written properly. That reformulation brings two bonuses: the **dual** certifies that the solution is optimal and has a physical interpretation (the normals in equilibrium), and the vertex structure makes it possible to **verify** the optimum by enumerating bases, without trusting any solver.
