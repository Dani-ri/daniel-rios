---
layout: ../../../../layouts/ProjectLayout.astro
slug: paradojas-estadisticas
resumen: Three datasets built to fool anyone who only looks at summaries. Four point clouds with the same regression line, an algorithm that looks better overall while being worse in every case, and a database with duplicates, non-random missing values and recording errors that sink a regression. Everything computed by hand in Python, with an R version for the missing data.
datos: Anscombe's quartet, 200 cases for Simpson's paradox and 501 contaminated records
---

<div class="resultados">

Results

- Anscombe: the four datasets share the same mean, variance, correlation (0.816) and line $Y=3+0.5X$, and only in one of them is the line a good summary.
- Simpson: A wins overall by 45 points, but **B is better in both strata**. The Kitagawa decomposition attributes +53.4 points to the case mix and −8.4 to A's own performance.
- Contaminated data: three probable decimal-point errors drop $R^2$ from **0.72 to 0.06**. Once flagged, not deleted, the regression recovers.

</div>

## The problem

A numerical summary compresses the data and, in doing so, can hide precisely what matters. The lab session proposes three classic cases:

1. **Anscombe's quartet**: compute the mean, variance, correlation and least-squares line of four datasets and compare them graphically.
2. **Simpson's paradox**: compare the success rate of two algorithms overall, by difficulty, and standardized to a common mix.
3. A **contaminated** dataset: detect, document and decide what to do with duplicates, missing values and outliers before fitting a model.

The rule throughout the work was to delete nothing automatically: detect, flag, and compare the results with and without the doubtful cases.

## Mathematics

### Influence in a regression

In least squares, $\hat y = Hy$ with $H = X(X^\top X)^{-1}X^\top$. The **leverage** of observation $i$ is $h_{ii}$, and its influence on the fit is measured by Cook's distance

$$
D_i=\frac{e_i^2}{p\,\hat\sigma^2}\,\frac{h_{ii}}{(1-h_{ii})^2},
$$

which combines how far the point is in $Y$ (the residual $e_i$) with how far it is in $X$ ($h_{ii}$). In Anscombe's dataset IV, $X$ equals 8 in ten of the eleven cases, and a single point has $h_{ii}=1$: on its own, it sets the slope.

### Confounding and standardization

If $p_{Ak}$ is A's success rate in stratum $k$ and $w_{Ak}$ the share of its cases in that stratum, its overall rate is $p_A=\sum_k w_{Ak}\,p_{Ak}$: an average weighted by **its own case mix**. If A mostly gets easy cases, its overall rate goes up even if it performs worse in every stratum. The **Kitagawa decomposition** splits the raw difference into two parts:

$$
p_A-p_B=\underbrace{\sum_k \bar w_k\,(p_{Ak}-p_{Bk})}_{\text{rate effect}}+\underbrace{\sum_k \bar p_k\,(w_{Ak}-w_{Bk})}_{\text{composition effect}},
$$

with $\bar w_k$ and $\bar p_k$ the averages of A and B in stratum $k$. **Standardization** compares both rates under the same reference mix, and the Mantel-Haenszel estimator combines the odds ratios of the strata into a single one, adjusted for the confounding variable.

### Missing values and robust values

A missing value is not harmless if the probability of it being missing depends on the data. If missingness depends on an observed variable (MAR), the complete-case mean is biased and you need to impute with a model. If it depends on the missing value itself (MNAR), not even that is enough. Outliers are detected with a **robust** $z$, $(x-\mathrm{median})/\mathrm{MAD}$, because a single extreme value can double the standard deviation and hide both itself and the others (masking).

## Implementation

In Python with `numpy`, `pandas`, `scipy` and `matplotlib`, without `statsmodels`: the regressions, the hat matrix, Cook's distances, Huber's robust regression and the Wilson intervals are written by hand in a utilities module, on purpose, to see what is being computed. The missing-data part was repeated in R with `mice` and `naniar`.

<div class="code-file">codigo/02_simpson.py (excerpt, comments translated)</div>

```python
# Raw difference  pA - pB = Σ_k w̄_k (pA_k - pB_k)   [RATE effect]
#                         + Σ_k p̄_k (wA_k - wB_k)   [COMPOSITION effect]
wA, wB = comp_pct.loc["A"], comp_pct.loc["B"]
pAk, pBk = p.loc["A"], p.loc["B"]
ef_tasa = float(((wA + wB) / 2 * (pAk - pBk)).sum())
ef_comp = float(((pAk + pBk) / 2 * (wA - wB)).sum())
```

Each analysis writes its tables, figures and a text summary, and for the contaminated dataset two new files are generated without touching the original: the data with diagnostic columns, and a log of every decision taken and why.

## Results

### Anscombe's quartet

<figure class="figura">
<img src="/img/paradojas-estadisticas/01_dispersion_escalas_comunes.png" alt="The four Anscombe datasets with the same regression line" loading="lazy">
<figcaption>The four datasets on common scales with the same line Y = 3 + 0.5X.</figcaption>
</figure>

In dataset II the relationship is curved: with a quadratic term $R^2$ goes from 0.67 to 0.999999. In III the line is almost perfect except for one outlier, and the robust Theil-Sen slope (0.346) recovers the right line without deleting anything. In IV a single point with leverage 1 decides the slope.

### Simpson's paradox

| | Easy | Hard | Overall | Standardized 50/50 |
|---|---:|---:|---:|---:|
| A | 90.0% (81/90) | 10.0% (1/10) | **82%** | 50.0% |
| B | 95.0% (19/20) | 22.5% (18/80) | 37% | **58.75%** |

<figure class="figura">
<img src="/img/paradojas-estadisticas/03_diagrama_simpson.png" alt="Baker-Kramer diagram of Simpson's paradox" loading="lazy">
<figcaption>Baker-Kramer diagram: each algorithm's overall rate moves along a line depending on the share of hard cases. B's line is always above, but A gets 10% hard cases and B gets 80%.</figcaption>
</figure>

A got 90% easy cases and B 80% hard ones. Unadjusted, the odds ratio of A against B is 7.8. Adjusted by Mantel-Haenszel it is 0.42, meaning A is worse. With these sample sizes (only 10 hard cases for A and 20 easy ones for B), B's adjusted advantage is not significant ($p=0.40$): the honest conclusion is that A's superiority is an artifact, not that B is clearly better.

### Contaminated data

- **One exact duplicate**: the last record copies another one, and it is used only once.
- **Non-random missingness**: $X_2$ is missing in 15.4% of the cases and $Y$ in 7%, but $X_2$ is missing in 38% of the top quintile of $X_1$ against 10% in the rest. This is consistent with MAR depending on $X_1$, so the complete-case mean of $Y$ is biased downward: with regression imputation it goes from 12.67 to 12.79.
- **Three recording errors**: values tens of robust deviations away that, divided by 10, fit with the rest. They are flagged to be checked against the source.
- **Legitimate extremes**: three cases with high $X_1$ and $Y$, consistent with the relationship between them, which are kept.

<figure class="figura">
<img src="/img/paradojas-estadisticas/07_coeficientes_comparados.png" alt="Regression coefficients with and without the suspicious cases" loading="lazy">
<figcaption>Regression coefficients with all the data, without the three suspicious cases, and with Huber's robust regression.</figcaption>
</figure>

| Coefficient | OLS, all data | OLS without the 3 suspects | Huber, all data |
|---|---:|---:|---:|
| $X_1$ | 1.12 | **2.73** | 2.55 |
| $X_2$ | −0.61 | **−1.75** | −1.62 |
| $X_3$ | 0.34 | **0.70** | 0.56 |
| $R^2$ | 0.06 | **0.72** | |

One of the errors has a Cook's distance of 5.7. Without them, the largest is 0.035. Huber withstands the outlier in $Y$ but not the errors in $X$, which have high leverage. The clean model meets the assumptions (normal residuals, homoscedasticity, variance inflation factors below 1.5) and reveals an interesting suppression effect: the marginal correlation between $X_2$ and $Y$ is almost zero ($-0.10$), but the partial one given $X_1$ is $-0.64$.

## Conclusions

All three parts tell the same story: **the marginal can hide the conditional**. A line does not describe the shape of the data, an overall rate does not compare performance if the mixes differ, and a zero marginal correlation does not mean there is no relationship. Always plot, look at residuals and influence, and document every decision about the data instead of deleting whatever gets in the way.
