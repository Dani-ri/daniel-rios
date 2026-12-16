---
layout: ../../../../layouts/ProjectLayout.astro
slug: poblacion-nutriente
resumen: A population moves toward where the concentration of a nutrient increases fastest, and the nutrient in turn diffuses, is consumed and is replenished. The system is nonlinear, but it can be solved with a single linear system per time step if it is decoupled into a finite volume transport step and a finite element parabolic equation. I validate each part against an exact solution before simulating the full system.
datos: domain (−2, 2), mesh of 401 nodes (h = 0.01), time step 0.001, up to t = 10 (and 40 in an extra experiment)
---

<div class="resultados">

Results

- *Upwind* finite volumes: conservative, positive under the CFL condition (maximum measured 0.823 ≤ 1) and first order, checked against an exact solution obtained by characteristics.
- P1 finite elements with Crank-Nicolson: **order 2.00** measured against an exact solution.
- Full system: the population's mass is conserved exactly ($0.32$) and both densities stay non-negative. The population aggregates, migrates toward the nutrient source and ends up concentrating at its maximum.

</div>

## The problem

The nonlinear system under study is

$$
\begin{cases}
u_t = -(u\,v_x)_x, & x\in(-L,L),\ t>0,\\[2pt]
v_t = v_{xx} - \alpha\, u\, v + f(x,t), & x\in(-L,L),\ t>0,
\end{cases}
$$

with homogeneous Dirichlet conditions and non-negative initial data. $u$ is the density of a population that moves with velocity $v_x$, that is, **toward where the nutrient $v$ increases fastest**. The nutrient diffuses ($v_{xx}$), is consumed ($-\alpha uv$) and is supplied from outside ($f$). It is a chemotaxis model: the kind of equation that describes bacteria following a chemical substance.

The idea of the project is to **decouple** the system. If $v$ were known, the first equation would be a linear transport equation with velocity $a=v_x$. If $u$ were known, the second would be a linear parabolic equation with reaction $c=\alpha u$. Alternating the two inside a single time loop, each step only requires solving one linear system.

## Mathematics

### Transport: finite volumes with an upwind flux

Integrating $u_t + (a u)_x = 0$ over the cell $K_i=[x_{i-1/2},x_{i+1/2}]$ and over one time step, the cell average changes according to what enters and leaves through its faces:

$$
u_i^{n+1}=u_i^n-\frac{h_t}{h_x}\Big(F^n_{i+1/2}-F^n_{i-1/2}\Big).
$$

The velocity at each face is taken from its two neighboring nodes, $a_{i+1/2} = (v_{i+1}-v_i)/h_x$, and since its sign changes from one face to the next, the "upwind" side is decided **face by face**. With $a^+=\max(a,0)$ and $a^-=\min(a,0)$:

$$
F_{i+1/2}=a^{+}_{i+1/2}\,u_i+a^{-}_{i+1/2}\,u_{i+1}.
$$

<div class="caja teorema">

**Positivity.** Substituting the flux, $u_i^{n+1}$ is a combination of $u_{i-1}^n$, $u_i^n$ and $u_{i+1}^n$ whose side coefficients are always non-negative. The central one is too if

$$
\frac{h_t}{h_x}\Big(a^{+}_{i+1/2}-a^{-}_{i-1/2}\Big)\le 1 ,
$$

and then $u^n\ge0$ implies $u^{n+1}\ge0$.

**Conservation.** Summing over all cells, the interior fluxes cancel: if the population does not touch the boundary, the discrete mass $h_x\sum_i u_i$ is conserved exactly.

</div>

The coefficients do not add up to 1, so there is no maximum principle, and there should not be one: if the velocity decreases in the direction of motion, the population is compressed and its density grows.

### Nutrient: P1 finite elements and Crank-Nicolson

Multiplying $v_t - v_{xx} + c\,v = f$ by a test function that vanishes at the endpoints and integrating by parts gives the weak formulation. With the hat functions $\varphi_j$ as a basis, $v_h=\sum_j V_j(t)\varphi_j$, the result is the system of differential equations

$$
M\,V'(t)+\big(K+C(t)\big)V(t)=F(t),
\qquad M=\tfrac h6\,\mathrm{tridiag}(1,4,1),\quad K=\tfrac1h\,\mathrm{tridiag}(-1,2,-1).
$$

The only new ingredient compared with the heat equation is the reaction matrix. Interpolating $c$ in P1, its integrals can be computed exactly:

$$
C_{ii}=\frac h{12}\big(c_{i-1}+6c_i+c_{i+1}\big),\qquad C_{i,i+1}=\frac h{12}\big(c_i+c_{i+1}\big),
$$

which gives $C=M$ for $c\equiv1$, as it should. In time, Crank-Nicolson is used, which is the trapezoidal rule:

$$
\Big(M+\tfrac{h_t}{2}\big(K+C^{n+1}\big)\Big)V^{n+1}=\Big(M-\tfrac{h_t}{2}\big(K+C^{n}\big)\Big)V^{n}+\frac{h_t}2\big(F^n+F^{n+1}\big).
$$

The system matrix is tridiagonal, symmetric and positive definite if $c\ge0$: a unique solution, in $O(N)$ operations. The method is unconditionally stable and second order.

### The coupling

Both equations use **the same mesh**. The derivative of a P1 function is constant on each element, and the face $x_{i+1/2}$ is exactly the midpoint of the element, so the velocity the finite volumes need is exactly the derivative of the finite element solution, with no interpolation at all. At each step, $u^{n+1}$ is computed first with the upwind scheme and then $v^{n+1}$ with $c^n=\alpha u^n$ and $c^{n+1}=\alpha u^{n+1}$ already known: the nonlinear term $\alpha uv$ is treated as "known coefficient times unknown", and no Newton iterations are needed.

## Implementation

In MATLAB, as a single *live script* with the text, equations, code and figures together. Each part is a vectorized local function that works for general $v$ and $c$, so the full system reuses the same functions that were validated separately.

<div class="code-file">TrabajoFinal_MNA.m (comments translated)</div>

```matlab
function [unew, a, F] = pasoUpwind(u, v, hx, ht)
a = diff(v)/hx;                                  % a(j) = a_{j+1/2}, one per face
F = max(a,0).*u(1:end-1) + min(a,0).*u(2:end);   % upwind flux at each face
unew = u;
unew(2:end-1) = u(2:end-1) - ht/hx*diff(F);      % balance F_{i+1/2} - F_{i-1/2}
unew([1 end]) = 0;                               % homogeneous Dirichlet
end

function C = matrizReaccion(c, h)
% C_ij = int c(x) phi_i phi_j with c interpolated in P1
d = h/12*(c(1:end-2) + 6*c(2:end-1) + c(3:end));  % diagonal
o = h/12*(c(2:end-2) + c(3:end-1));               % C_{i,i+1}
n = numel(d);
C = spdiags([[o;0] d [0;o]], -1:1, n, n);
end

function Vnew = pasoCN(V, M, K, cn, cn1, fn, fn1, h, k)
% One Crank-Nicolson step for M V' + (K + C(t)) V = F(t)
A    = M + k/2*(K + matrizReaccion(cn1, h));
B    = M - k/2*(K + matrizReaccion(cn,  h));
rhs  = B*V(2:end-1) + k/2*(vectorCarga(fn, h) + vectorCarga(fn1, h));
Vnew = zeros(size(V));
Vnew(2:end-1) = A\rhs;                           % tridiagonal system
end
```

The loop for the full system is literally the algorithm:

```matlab
[M, K] = matricesFEM(N, hx);              % M and K do not change: assembled once
for n = 1:nt3
    t = (n-1)*ht;
    [unew, a] = pasoUpwind(u, v, hx, ht);                                       % step 1
    cfl3 = max(cfl3, numeroCFL(a, hx, ht));
    v = pasoCN(v, M, K, alpha*u, alpha*unew, ffun(x,t), ffun(x,t+ht), hx, ht);  % step 2
    u = unew;
end
```

It is important not to overwrite `u` before calling `pasoCN`, which needs both $c^n$ and $c^{n+1}$. A remark on the assignment: the initial datum $u_0=\max(0,(1-x^2)^2)$ as written does not vanish at the boundary. The intention is clearly $u_0 = \big(\max(0,1-x^2)\big)^2$, a bump supported on $[-1,1]$, and that is the interpretation used.

## Results

### Validating the transport step

With $v=(t+1)\max\{0,1-0.1(x-2)^2\}$ the velocity is $a=0.2(t+1)(2-x)$, positive and decreasing: the population moves to the right and gets compressed. The method of characteristics gives the exact solution

$$
u(x,t)=e^{g(t)}\,u_0\big(2-(2-x)\,e^{g(t)}\big),\qquad g(t)=0.1\,(t^2+2t),
$$

with its peak at $x=2-2e^{-g(t)}$ and height $e^{g(t)}$.

<figure class="figura ancha">
<img src="/img/poblacion-nutriente/p1_perfiles.png" alt="Numerical and exact population profiles and the velocity at the faces" loading="lazy">
<figcaption>Profiles of u at t = 0, 0.5, 1, 1.5 and 2 (color: numerical, dashed: exact) and the discrete velocity at the faces.</figcaption>
</figure>

| $t$ | Numerical peak | Position | Exact peak | Exact position |
|---|---:|---:|---:|---:|
| 0 | 1.000 | 0.00 | 1.000 | 0.000 |
| 0.5 | 1.127 | 0.24 | 1.133 | 0.235 |
| 1 | 1.332 | 0.52 | 1.350 | 0.518 |
| 1.5 | 1.647 | 0.82 | 1.690 | 0.817 |
| 2 | 2.125 | 1.11 | 2.226 | 1.101 |

The position of the peak is exact, but its height falls slightly short because of the upwind scheme's **numerical diffusion**, which is of order $h_x$. The mass, $16/15$, is conserved to the last digit.

### Validating the finite elements

With $c\equiv1$, $f=0$ and $v_0=\sin(\pi x)$ on $(0,1)$, the exact solution is $v=e^{-(\pi^2+1)t}\sin(\pi x)$.

| $h=h_x=h_t$ | Error at $T=0.5$ | Order |
|---|---:|---:|
| 0.1 | $2.226\cdot10^{-3}$ | |
| 0.05 | $6.114\cdot10^{-4}$ | 1.86 |
| 0.025 | $1.559\cdot10^{-4}$ | 1.97 |
| 0.0125 | $3.917\cdot10^{-5}$ | 1.99 |
| 0.00625 | $9.805\cdot10^{-6}$ | **2.00** |

Halving $h$ divides the error by four. A mistake in the reaction matrix (for example, forgetting the contribution of the neighboring nodes) would break this order, so the table checks that part too.

### The full system

<figure class="figura ancha">
<img src="/img/poblacion-nutriente/p3_espaciotiempo.png" alt="Space-time maps of the population and the nutrient" loading="lazy">
<figcaption>Space-time maps of u (population) and v (nutrient), with x on the horizontal axis and t on the vertical one.</figcaption>
</figure>

The dynamics has three phases:

1. **Aggregation** ($0\le t\lesssim1$). The population starts at $x=0$, a local maximum of the nutrient, and the velocity points toward the center from both sides: its maximum goes from 0.30 to 0.50 in half a second without moving. At the same time, diffusion quickly wipes out the short oscillations of the initial nutrient.
2. **Migration** ($1\lesssim t\le10$). The nutrient approaches an almost stationary profile set by the supply $f$, which is only positive near the right boundary: it grows linearly from $x=-2$ up to its maximum at $x\approx1.27$. That slope is an almost uniform velocity to the right, and the population's center of mass moves from 0.03 to 0.56 at about 0.06 units per unit of time.
3. **Concentration** (extra experiment up to $t=40$). Once it reaches the nutrient's maximum, the velocity becomes convergent again and the population piles up more and more: its maximum goes from 2.2 at $t=20$ to 18.7 at $t=40$, with the mass still equal to 0.32. The continuous model tends to a Dirac delta. In the discrete one, the peak is limited by the mesh and the numerical diffusion.

<figure class="figura ancha">
<img src="/img/poblacion-nutriente/p3_perfiles.png" alt="Profiles of the population and the nutrient at several times" loading="lazy">
<figcaption>Profiles of the population (left) and the nutrient (right) at t = 0, 0.5, 1, 2, 3, 5, 7.5 and 10.</figcaption>
</figure>

## Conclusions

The upwind scheme adapts to a variable velocity by deciding the upwind side at each face, and it is conservative and positive under a CFL condition that the code monitors at every step. The reaction term is added to the finite elements as one more tridiagonal matrix, without losing the second order of Crank-Nicolson. Using the same mesh for both methods and updating the population first turns a nonlinear system into a sequence of linear problems, and validating each piece against an exact solution before putting them together is what makes it possible to trust the final simulation, which has no known solution.
