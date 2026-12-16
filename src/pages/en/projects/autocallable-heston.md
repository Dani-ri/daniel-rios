---
layout: ../../../layouts/ProjectLayout.astro
slug: autocallable-heston
resumen: I price and hedge a three-year Phoenix autocallable note with memory coupon, the most widely sold structured product in Europe, under the Heston stochastic-volatility model. I calibrate the model to a volatility surface with an analytic gradient, price the note with two independent methods, Monte Carlo and a two-dimensional partial differential equation, which agree to within one cent per 100 of notional, and simulate how the issuing bank would hedge it.
datos: Synthetic, arbitrage-free volatility surface of a European equity index (SSVI parametrisation), with 99 options from 1 month to 3 years. All the code is my own, in Python with NumPy and SciPy.
---

<div class="resultados">

Results

- Fair coupon of **1.60% a quarter** (6.4% a year). With the 1.5% of the term sheet the note is worth 99.45 per 100 of notional: the issuer keeps a 0.55-point margin.
- Two independent methods agree: **Monte Carlo 99.446 ± 0.010** (one million paths with 25 control variates) and **PDE 99.446** (second-order ADI scheme, 5 seconds).
- Black-Scholes with the at-the-money volatility overprices the note by **2.1 points**. In the issuer's hedge, a single listed put cuts the standard deviation of the error from 6.8 points (delta hedge) to **2.1**.

</div>

## The problem

An autocallable note is a bond whose coupons and redemption depend on an equity index. It is the structured product most sold to retail investors in Europe, and almost every Spanish bank markets one. The note I study has these terms:

| Feature | Value |
|---|---|
| Term and observations | 3 years, one observation per quarter (12 dates) |
| Coupon | 1.5% a quarter (6% a year) if the index is above **70%** of its initial level |
| Memory | a missed coupon is paid on the first date the condition holds again |
| Early redemption | from the first year on, if the index is above **100%**: pays back the notional plus the coupon and ends |
| Protection at maturity | above **60%** the investor gets 100% back, and below it they take the full fall of the index |
| Market | 2% interest rate, 3% dividend yield |

<figure class="figura ancha">
<img src="/img/autocallable-heston/en/fig01_mechanics.png" alt="Three simulated paths of the index with the 100, 70 and 60 percent barriers and the coupons paid or missed on each date" loading="lazy">
<figcaption>Three simulated paths. Filled circle: coupon paid. Open circle: coupon missed. Square: end of the note. In the middle one, the coupons missed in the first year are paid at the call date, thanks to the memory.</figcaption>
</figure>

Pricing it well is hard for three reasons:

- **It is path dependent**: on the index at each date, on the first date it crosses the call barrier (a stopping time) and, through the memory, on the number of coupons missed so far.
- **It is a sum of digitals**: its value and Greeks jump across the barriers, which complicates every numerical method.
- **The investor is short a put far out of the money**, the one that kicks in below 60%. Its price depends on the implied volatility at very low strikes, that is, on the slope of the smile (the *skew*). A model with a single volatility, such as Black-Scholes, cannot capture it.

That is why I use the Heston model, the simplest stochastic-volatility model that generates such a skew, and organise the work as a bank's pricing library would be: a fast and exact method for vanilla options to calibrate the model, and two independent methods for the exotic whose agreement is the main validation.

## Mathematics

### The Heston model

Under the pricing measure $\mathbb{Q}$, the index and its instantaneous variance follow

$$
\begin{aligned}
dS_t &= (r-q)\,S_t\,dt + \sqrt{v_t}\,S_t\,dW^1_t,\\
dv_t &= \kappa(\theta - v_t)\,dt + \sigma\sqrt{v_t}\,dW^2_t, \qquad d\langle W^1, W^2\rangle_t = \rho\,dt .
\end{aligned}
$$

The variance reverts to $\theta$ at speed $\kappa$ and has its own volatility $\sigma$. The correlation $\rho<0$ is the leverage effect: when the index falls, volatility rises, which tilts the smile downwards. The variance stays strictly positive only under the **Feller condition** $2\kappa\theta\ge\sigma^2$. Calibrations to equity indices almost never satisfy it (mine gives $2\kappa\theta/\sigma^2 = 0.39$), so every method is built to handle a variance that hits zero.

### Characteristic function

With $X_T = \log(S_T/F_T)$ the log of the index over its forward, the Feynman-Kac theorem and an exponential-affine ansatz reduce $\varphi(u)=\mathbb{E}[e^{iuX_T}]$ to two Riccati equations. Their solution, written so that the complex logarithm never jumps branch, is

$$
\varphi(u) = \exp\!\Big(-A + \frac{\kappa\theta}{\sigma^2}H\Big),\qquad
A = \frac{v_0\,\beta\,(1-e^{-dT})}{\mathcal{D}},\qquad
H = (\xi-d)T + 2\log\frac{2d}{\mathcal{D}},
$$

with $\xi = \kappa - \sigma\rho\, iu$, $\beta = u^2+iu$, $d=\sqrt{\xi^2+\sigma^2\beta}$ and $\mathcal{D} = (d+\xi)+(d-\xi)e^{-dT}$. Heston's original formula uses $e^{+dT}$ and, at long maturities, its logarithm crosses the branch cut and gives wrong prices. This version (the *little Heston trap*) does not. I check it by solving the Riccati equations numerically: they agree to $10^{-9}$.

With $\varphi$, a European option is priced with the **COS method**: the density is expanded in a cosine series on an interval $[a,b]$, whose coefficients are values of $\varphi$, and the price becomes a dot product of length $N$. The error decays exponentially in $N$, and the whole smile of a maturity costs a single evaluation of $\varphi$. Choosing $[a,b]$ needs the first two cumulants of $X_T$. Deriving the second one from the covariance of the CIR process I found that the expression usually quoted has $\theta(6e^{-\kappa T}-7)$ where it should have $\theta(4e^{-\kappa T}-5)$, and I check it by differentiating $\log\varphi$ numerically.

### Calibration with an exact Jacobian

The five parameters $\boldsymbol p=(v_0,\theta,\rho,\kappa,\sigma)$ are fitted to the 99 options by minimising price errors divided by vega, which to first order are implied-volatility errors:

$$
\min_{\boldsymbol p}\ \sum_i\Big(\frac{C_i(\boldsymbol p) - C_i^{\text{mkt}}}{\mathcal{V}_i}\Big)^2 .
$$

Since the COS price is linear in the values $\varphi(u_k)$, its gradient is the same sum with $\nabla_{\boldsymbol p}\varphi(u_k)$. I differentiate $\log\varphi$ in closed form: $\partial_{v_0}\log\varphi = -A/v_0$, $\partial_\theta\log\varphi = \kappa H/\sigma^2$, and for $\rho$, $\kappa$ and $\sigma$ the chain rule through $\xi$ and $d$. That exact Jacobian feeds a trust-region Levenberg-Marquardt method, which converges in 25 evaluations (0.4 s).

### Monte Carlo: the quadratic-exponential scheme

Euler breaks down when the variance approaches zero. Andersen's QE scheme simulates the variance with a variable whose first two moments match those of the exact transition (a non-central chi-square): if $\psi = s^2/m^2$ is small, $v_{t+\Delta} = a(b+Z)^2$, and if it is large, a mass at zero plus an exponential. For the index it uses the exact relation between $\int\sqrt{v}\,dW^2$ and the variance increment, with a correction that makes the discretised forward an exact martingale:

$$
K_0^\star = -\log\mathbb{E}\big[e^{A v_{t+\Delta}}\mid v_t\big] - \big(K_1+\tfrac12K_3\big)v_t .
$$

On top of that I use antithetic variates and **25 control variates**: the digitals on each date and the put at the protection barrier, which are the building blocks of the note and which COS prices exactly.

### PDE: ADI scheme and state augmentation

Between observation dates the value $V(t,s,v)$ satisfies the Heston equation

$$
\partial_\tau V = \tfrac12 s^2v\,V_{ss} + \rho\sigma sv\,V_{sv} + \tfrac12\sigma^2v\,V_{vv} + (r-q)s\,V_s + \kappa(\theta-v)V_v - rV ,
$$

which I solve with second-order finite differences on non-uniform grids (more points near the barriers and near $v=0$) and the **Hundsdorfer-Verwer** ADI scheme: the mixed term is treated explicitly and each step only solves tridiagonal systems in one direction. The memory makes the note path dependent, but only through the number of missed coupons $m$, which does not change between dates. So I add $m$ to the state: I solve **one PDE for each $m$**, coupled only at the observation dates by the jump condition

$$
V(t_i^-,s,v,m) =
\begin{cases}
N\big(1 + c(1+m)\big), & s\ge S_0 \ \text{(called)},\\
cN(1+m) + V(t_i^+,s,v,0), & 0.7S_0\le s< S_0 \ \text{(coupon paid)},\\
V(t_i^+,s,v,m+1), & s<0.7S_0 \ \text{(coupon missed)}.
\end{cases}
$$

The first case only applies from the first year on. The discontinuities are smoothed by averaging the condition over each grid cell and taking two implicit-Euler half steps after each date (Rannacher smoothing).

### Hedging: the minimum-variance delta

With the index alone the Heston market is incomplete: the variance cannot be replicated. If the issuer holds $\Delta$ units of the index, the instantaneous variance of the portfolio $V-\Delta S$ is minimal for

$$
\Delta_{\text{MV}} = \frac{\partial V}{\partial S} + \frac{\rho\sigma}{S}\,\frac{\partial V}{\partial v},
$$

which uses the correlation to hedge a fraction $\rho^2$ (62% here) of the volatility risk. Hedging the rest needs a second asset sensitive to volatility, such as a listed put.

## Implementation

I wrote a Python package, `autocall`, from scratch and with NumPy and SciPy only: the characteristic function and its gradient, the COS method, the calibration, the Monte Carlo schemes, the PDE solver, the product and the hedging simulation. The full code, with the tests and the scripts that reproduce every number and figure, is at [github.com/Dani-ri/heston-autocallable](https://github.com/Dani-ri/heston-autocallable). The PDE prices the 12 equations at once, as a 12-column matrix, and factorises the matrices of each direction only once:

<div class="code-file">src/autocall/pde.py (excerpt)</div>

```python
for i in range(prod.n_obs - 1, -1, -1):
    U = pde.rollback(U, dt, steps_per_period, damp=True)   # Rannacher + Hundsdorfer-Verwer
    if i == 0:
        break
    # observation date: values at t+ -> values at t-
    called = w_ac * N * (1.0 + c * units)                # called, with every coupon owed
    coupon_zone = w_c - w_ac                             # coupon paid, back to state m = 0
    U = called + coupon_zone * (c * N * units + U[:, [0]]) + (1.0 - w_c) * U[:, nxt]
```

Every method has its own independent check in a suite of **49 tests**: the characteristic function against the Riccati equations, the gradient and the cumulants against finite differences, COS against Lewis's integral formula and the Fang-Oosterlee reference value, the calibration by recovering known parameters, the PDE against COS with its order of convergence, and two degenerate notes with closed-form values (a bond and a forward). One script reproduces every number and figure, and the technical note takes its numbers from generated macros, none typed by hand.

## Results

### Calibration

| | $v_0$ | $\theta$ | $\rho$ | $\kappa$ | $\sigma$ | Error |
|---|---:|---:|---:|---:|---:|---:|
| Calibrated Heston | 0.0229 | 0.0719 | −0.789 | 1.344 | 0.708 | 42 bp of volatility |

<figure class="figura ancha">
<img src="/img/autocallable-heston/en/fig02_smiles.png" alt="Market and calibrated Heston volatility smiles for nine maturities" loading="lazy">
<figcaption>Market implied volatilities (dots) and calibrated Heston (lines) for the nine maturities.</figcaption>
</figure>

The fit is good except at one month, where the error reaches 1.8 volatility points. This is structural, not numerical: in Heston the at-the-money skew tends to a constant at short maturities, whereas the market skew grows like $T^{-0.45}$. It is the main empirical argument for rough-volatility models.

<figure class="figura ancha">
<img src="/img/autocallable-heston/en/fig04_atm_skew.png" alt="At-the-money skew against maturity on a log scale, market against Heston" loading="lazy">
<figcaption>At-the-money skew by maturity. Below three months (shaded area) the market has slope −0.45 on a log-log scale and Heston −0.09.</figcaption>
</figure>

### Price of the note

| Method | Price (notional 100) | Time |
|---|---:|---:|
| QE Monte Carlo, 1,000,000 paths | 99.450 ± 0.019 | 19 s |
| Monte Carlo with 25 control variates | **99.446 ± 0.010** | |
| PDE, 160 × 80 grid | **99.446** | 5 s |
| PDE, 320 × 160 grid | 99.4455 | 55 s |

The control variates divide the variance by 3.2. The PDE converges with order two: doubling the grid divides the error by four. The fair coupon, the one that makes the note worth its notional, is **1.602% a quarter** by PDE and 1.601% by Monte Carlo. Since the value is linear in the coupon, it comes out of a single pricing run.

<figure class="figura ancha">
<img src="/img/autocallable-heston/en/fig08_redemption.png" alt="Probability that the note ends on each observation date" loading="lazy">
<figcaption>Probability that the note ends on each date. 76% are called before maturity and 9.6% end with a capital loss.</figcaption>
</figure>

The expected life is 1.6 years and 5.5 coupons are paid on average. With probability 9.6% the investor loses capital, and in that case loses 61.5% of the notional on average: the profile of a short put, with small frequent gains and rare large losses.

### Greeks

<figure class="figura ancha">
<img src="/img/autocallable-heston/en/fig09_greeks.png" alt="Value, delta, gamma and variance sensitivity of the note as functions of the index" loading="lazy">
<figcaption>Value and Greeks of the note today and one week before the first call date. Vertical lines: protection (60), coupon (70) and call (100) barriers.</figcaption>
</figure>

The PDE gives the Greeks in the same solve as the price. Delta is largest near the protection barrier, where the redemption at maturity jumps from 60 to 100, and above it the note loses value when the variance rises: **the investor is short volatility**. One week before the first call date the risk above $S_0$ vanishes because the note will almost surely be called. Monte Carlo with finite differences gives the same delta (0.152 ± 0.004 against 0.155) and the same variance sensitivity (−38.0 ± 1.1 against −37.9), but its gamma has an error as large as the value itself.

### Model risk

<figure class="figura ancha">
<img src="/img/autocallable-heston/en/fig11_model_risk.png" alt="Price of the note under Black-Scholes as a function of the volatility against the Heston price" loading="lazy">
<figcaption>Price of the note under Black-Scholes with a constant volatility, against the calibrated Heston price.</figcaption>
</figure>

With the three-year at-the-money volatility (19.7%), Black-Scholes prices the note at 101.55, **2.1 points above** Heston, and the fair coupon would be 1.26% a quarter instead of 1.60%. With the volatility of the 60% strike it undervalues it. No single volatility makes sense: the note is long digitals near the money and short a put far below, and each piece lives at a different point of the smile.

### The issuer's hedge

I simulate 20,000 paths of the calibrated model. The issuer sells the note at par (with the fair coupon) and hedges with the Greeks from the PDE, stored at every time step and for every number of missed coupons.

<figure class="figura ancha">
<img src="/img/autocallable-heston/en/fig12_hedging.png" alt="Standard deviation and distribution of the issuer's hedging result by strategy" loading="lazy">
<figcaption>Left: standard deviation of the hedging result by strategy and rebalancing frequency. Right: distribution with daily rebalancing.</figcaption>
</figure>

| Strategy (daily rebalancing) | Mean | Std. deviation |
|---|---:|---:|
| Unhedged | −0.08 | 19.18 |
| Delta | −0.10 | 6.78 |
| Minimum-variance delta | −0.08 | 4.34 |
| Delta-vega, with a 4-year put | 0.00 | 2.08 |

The mean is zero in every case: the model price is the cost of replicating the note, a check of the whole chain. The delta removes most of the risk but leaves the volatility risk open. The minimum-variance delta cuts the error by 36% by exploiting the correlation, as the formula predicts, and a single put brings it down to a third of the delta hedge's. What remains comes from discrete rebalancing around the digitals.

## Conclusions

Three methods with independent error structures (COS to calibrate, Monte Carlo and PDE for the exotic) give the same price, and the hedging simulation closes the loop by showing that this price is the cost of replication. The financial conclusions are clear: the value of an autocallable depends on the skew, so a constant-volatility model is off by several points, and its hedge needs instruments sensitive to volatility.

Several natural extensions remain. A **local-stochastic volatility** model would fit the surface exactly, and **rough volatility** would reproduce the short-end skew that Heston cannot reach. Including the issuer's **credit risk** would raise the fair coupon. For notes on the **worst of several indices**, the PDE stops being viable and Monte Carlo with regression or deep-learning methods take over.

The technical note (21 pages) contains every derivation: the characteristic function, the cumulants, the analytic gradient, the moments of the QE scheme, the ADI scheme and the minimum-variance delta.
