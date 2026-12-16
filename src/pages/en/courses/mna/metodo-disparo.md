---
layout: ../../../../layouts/ProjectLayout.astro
slug: metodo-disparo
resumen: A boundary value problem cannot be integrated step by step because one piece of data is missing at the initial time. The shooting method turns it into an unknown and adjusts it until it hits the target at the other end, like a gunner correcting the angle. In the linear case two integrations are enough. In the nonlinear one, an equation has to be solved by bisection.
datos: five exercises with a known exact solution
---

<div class="resultados">

Results

- Linear shooting with Euler: first-order error, $1.9\cdot10^{-3}$ with 100 nodes.
- With `ode45` and strict tolerances, errors of the order of $10^{-10}$ for all four combinations of boundary conditions.
- Nonlinear shooting: 27 bisection iterations for a precision of $10^{-8}$, and a second solution that the uniqueness theorem did not rule out.

</div>

## The problem

We want to solve the linear boundary value problem

$$
x''=p(t)x'+q(t)x+r(t),\quad t\in[t_0,T],\qquad x(t_0)=a,\quad x(T)=b .
$$

Step-by-step methods (Euler, Runge-Kutta, `ode45`) need the value **and the derivative** at the initial time, but here the derivative $x'(t_0)$ is unknown, and the value at the other end is known instead. Shooting turns that derivative into an unknown $s$: the initial value problem is solved with $v'(t_0)=s$, you look at where $v(T,s)$ lands, and $s$ is adjusted until $v(T,s)=b$.

## Mathematics

### Superposition: two integrations are enough

Let $L[v]=v''-pv'-qv$, which is linear. Define $v_1$ and $v_2$ by

$$
L[v_1]=r,\ \ v_1(t_0)=a,\ v_1'(t_0)=0;\qquad L[v_2]=0,\ \ v_2(t_0)=0,\ v_2'(t_0)=1 .
$$

Then $w=v_1+s\,v_2$ satisfies $L[w]=r$, $w(t_0)=a$ and $w'(t_0)=s$, and by uniqueness of the initial value problem $v(t,s)=v_1(t)+s\,v_2(t)$. The final condition is **affine** in $s$:

$$
v_1(T)+s\,v_2(T)=b\quad\Longrightarrow\quad s=\frac{b-v_1(T)}{v_2(T)} .
$$

If $v_2(T)=0$, the homogeneous problem has a nontrivial solution and the boundary value problem has either infinitely many solutions or none (Fredholm alternative).

<div class="caja teorema">

**Proposition.** If $q(t)\ge0$ on $[t_0,T]$, then $v_2(T)>0$ and the solution is unique.

With $P(t)=\int_{t_0}^t p$, the homogeneous equation can be written as $\big(e^{-P}v_2'\big)'=e^{-P}q\,v_2$. Since $v_2'(t_0)=1>0$, if $v_2'$ ever vanished there would be a first time $t_1$ with $v_2'(t_1)=0$. Before it, $v_2$ is increasing and non-negative, so $(e^{-P}v_2')'\ge0$ and $e^{-P(t_1)}v_2'(t_1)\ge1$, a contradiction. Hence $v_2'>0$ on the whole interval and $v_2(T)>0$.

</div>

### Any combination of conditions

If at each end either the value ($C=0$) or the derivative ($C=1$) can be prescribed, the condition at $t_0$ determines the initial data of $v_1$ and $v_2$, and the one at $T$ determines which component is matched:

| $C_1$ | Data at $t_0$ | $(v_1,v_1')(t_0)$ | $(v_2,v_2')(t_0)$ | Meaning of $s$ |
|---|---|---|---|---|
| 0 | $x(t_0)=a$ | $(a,0)$ | $(0,1)$ | $x'(t_0)$ |
| 1 | $x'(t_0)=a$ | $(0,a)$ | $(1,0)$ | $x(t_0)$ |

With $C_2=0$ one solves $v_1(T)+s\,v_2(T)=b$, and with $C_2=1$, $v_1'(T)+s\,v_2'(T)=b$. The Neumann-Neumann case with $q\equiv0$ is degenerate: if $x$ is a solution, so is $x+C$.

### The nonlinear case

For $x''=14+(x')^2-4x$ with $x(0)=3$, $x(1)=4$ (exact solution $x=t^2+3$) there is no superposition any more: $H(s)=y(1;s)$ is not affine, and $H(s)=4$ has to be solved iteratively, with a full integration for each evaluation. Since $H(-1)\approx3.42<4<H(0.5)\approx4.87$ and $H$ is continuous, Bolzano's theorem gives a root in $[-1,\,0.5]$. Bisection halves the interval at each step, and guaranteeing an error below $10^{-8}$ requires

$$
k\ge\log_2\frac{1.5}{10^{-8}}-1\approx26.2\quad\Longrightarrow\quad k=27 \text{ iterations}.
$$

Differentiating the problem with respect to $s$, $z=\partial y/\partial s$ satisfies the variational equation $z''=2y'z'-4z$, $z(0)=0$, $z'(0)=1$, which at the exact solution has the solution $z=t$. That is why $H(s)\approx4+s$ near the root, and the same equation is what would make it possible to apply Newton's method.

## Implementation

In MATLAB. Each second-order problem is written as a first-order system with $Y=(v,v')$ and integrated with explicit Euler or with `ode45`. The general function `midisplin` solves any of the four combinations of conditions:

<div class="code-file">midisplin.m (header)</div>

```matlab
function [nodos, x] = midisplin(p, q, r, C1, C2, N, intv, a, b, opts)
```

- It keeps the six arguments from the assignment and adds the interval, the data $a$ and $b$ (without them the problem is not defined) and, optionally, the `ode45` options.
- It passes the vector of nodes to `ode45` so that $v_1$ and $v_2$ are obtained exactly there.
- If the denominator is smaller than $10^{-12}$ in relative terms, it tells apart infinitely many solutions from none, and warns about it.

The assignment had three typos (initial data written at $0$ instead of $t_0$, a wrong initial datum when converting to a system, and a header with no interval or boundary data), which were corrected and documented.

## Results

Linear shooting with Euler for $x''-x=0$, $x(0)=1$, $x(1)=e$ (solution $e^t$):

| $N$ | $\max_i\lvert x_i-e^{t_i}\rvert$ | Ratio |
|---:|---:|---:|
| 10 | $1.837\cdot10^{-2}$ | |
| 20 | $9.412\cdot10^{-3}$ | 1.95 |
| 40 | $4.752\cdot10^{-3}$ | 1.98 |
| 80 | $2.388\cdot10^{-3}$ | 1.99 |
| 160 | $1.197\cdot10^{-3}$ | 1.99 |
| 320 | $5.993\cdot10^{-4}$ | 2.00 |
| 640 | $2.998\cdot10^{-4}$ | 2.00 |

Doubling $N$ halves the error: first order, Euler's order. The error of shooting is the error of the integrator.

`midisplin` with $x''=2tx'+x+e^{t^2}$ on $[0,2]$ (solution $e^{t^2}$) and the four types of conditions:

| $C_1$ | $C_2$ | Computed $s$ | Exact $s$ | Maximum error |
|---|---|---:|---|---:|
| 0 | 0 | $-1.3\cdot10^{-10}$ | $x'(0)=0$ | $5.0\cdot10^{-10}$ |
| 0 | 1 | $-1.3\cdot10^{-10}$ | $x'(0)=0$ | $5.3\cdot10^{-10}$ |
| 1 | 0 | $0.99999999982$ | $x(0)=1$ | $4.1\cdot10^{-10}$ |
| 1 | 1 | $0.99999999981$ | $x(0)=1$ | $4.3\cdot10^{-10}$ |

In the nonlinear case, bisection ends with $s=1.9\cdot10^{-9}$ (the exact value is $0$) and the solution differs from $t^2+3$ by something of the order of $10^{-9}$. But the problem has **another solution**, with $s\approx-16.308$: it does not satisfy the hypotheses of the uniqueness theorem for the nonlinear case, and bisection only finds the solution inside the starting interval.

## Conclusions

In the linear case, shooting is exact up to the integrator: two integrations and one division. The condition $q\ge0$ guarantees that the division is possible, and the type of condition at each end only changes the initial data and the component that is matched. The nonlinear case brings in everything that makes a nonlinear equation hard: you have to iterate, each evaluation costs a full integration, and there may be more than one solution.
