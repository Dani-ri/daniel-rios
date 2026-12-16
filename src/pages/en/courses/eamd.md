---
layout: ../../../layouts/CourseLayout.astro
slug: eamd
curso: Master's in Mathematical Engineering, UCM, 2026-2027
---

## What it is about

Statistics for drawing reliable conclusions from real data, which almost never satisfy the textbook assumptions. The core of the course is **time series** with the **Box-Jenkins** methodology:

- stabilizing the variance (Box-Cox transformation) and the mean (regular differences $\nabla$ and seasonal differences $\nabla_{12}$, unit root tests),
- identifying a $\mathrm{SARIMA}(p,d,q)(P,D,Q)_{12}$ model from the autocorrelation and partial autocorrelation functions,
- estimating it by maximum likelihood, adding **interventions** and outliers, validating the residuals and forecasting with intervals.

## How I worked

The time series models are in **SAS** (`PROC ARIMA`), as in class, with a Python replica to check the computations. The exploratory analysis is in **Python** and **R**, with the regressions and diagnostics computed by hand to see what lies behind every number.
