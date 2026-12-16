---
layout: ../../../layouts/ProjectLayout.astro
slug: nacimientos-box-jenkins
resumen: I model the monthly series of births in Spain between 2009 and 2025 following the Box-Jenkins methodology. The series falls by 36%, has marked seasonality and two natural experiments, the abolition of the baby bonus and the 2020 lockdown, which I measure with intervention variables. The chosen model forecasts one year ahead with a mean error of 2.2%.
datos: INE (Spanish National Statistics Institute), Birth Statistics, 204 months (January 2009 to December 2025)
---

<div class="resultados">

Results

- Airline model $(0,1,1)(0,1,1)_{12}$ for $\log y_t$, with working days, leap-year February and five interventions: the best by SBC among 36 alternatives, with white-noise residuals.
- Baby bonus: about **2,292 births brought forward** to December 2010. Lockdown: about **14,446 births lost** between November 2020 and February 2021.
- One-year-ahead forecast error: **mean MAPE of 2.21%** over 2016-2025, the lowest among the models compared. For 2026 the forecast is 319,915 births (95% CI: 306,977 to 333,349).

</div>

## The problem

The number of births is the demographic variable that has changed the most in Spain over the last fifteen years: from almost half a million in 2009 to 318,005 in 2024, the lowest figure in the modern series. Forecasting it in the short term matters for planning maternity and school places, birth benefits and population projections.

The monthly series combines everything the course covers: a **stochastic trend**, a stable **seasonality** (minimum in February, maximum in autumn), **calendar effects** (scheduled births concentrate on working days) and two documented episodes that allow an intervention analysis with hypotheses fixed **before** looking at the data:

- the abolition of the baby bonus on 1 January 2011, which brought births forward to December 2010,
- the March 2020 lockdown, whose effect shows up nine months later.

<figure class="figura ancha">
<img src="/img/nacimientos-box-jenkins/fig01_serie.png" alt="Monthly series of births in Spain 2009-2025 with its trend" loading="lazy">
<figcaption>Monthly births in Spain, 2009-2025.</figcaption>
</figure>

### The method, step by step

The Box-Jenkins methodology builds the model in cycles and does not take a step until the previous one is justified. The project follows that order:

1. **Transform** the series so that the variance does not depend on the level (Box-Cox).
2. **Difference** it until it is stationary and **choose candidate orders** from its autocorrelations.
3. **Estimate** by exact maximum likelihood.
4. **Diagnose** the residuals: if they are not white noise, the model has not yet captured all the structure.
5. **Intervene**: add the calendar and the known episodes as regressors, and go back to step 1 with them included.
6. **Select** among a grid of 36 models with information criteria.
7. **Validate** out of sample with a rolling origin and only then **forecast**.

## Mathematics

### Stabilizing the variance

Two things need checking before modeling. Dividing each month by the trend reveals a very stable seasonal profile: February sits 10% below it and July to October, between 4% and 7% above. And comparing each year's standard deviation with its mean, on a log scale, the fitted line has a positive slope (0.39 with all years and 0.64 without the intervention years): the spread grows with the level.

<figure class="figura ancha">
<img src="/img/nacimientos-box-jenkins/fig02_estacionalidad_varianza.png" alt="Seasonal profile of births and relationship between each year's mean and spread" loading="lazy">
<figcaption>(a) Births in each month divided by the trend. (b) Standard deviation against mean for each year, in logs. Hollow points are intervention years.</figcaption>
</figure>

That suggests a Box-Cox transformation

$$
z_t(\lambda)=\begin{cases}\dfrac{y_t^{\lambda}-1}{\lambda\, g^{\lambda}}, & \lambda\neq0,\\[1.2ex] \log y_t, & \lambda=0,\end{cases}
$$

normalized by the geometric mean $g$ so that the likelihoods are comparable across values of $\lambda$. Without controlling for outliers, the confidence interval for $\lambda$ excludes the logarithm. Controlling for them gives $\hat\lambda=-0.3$ with interval $[-0.7,\ 0.2]$, which includes $\lambda=0$ and excludes $\lambda=1$. The outliers are large percentage changes that weigh heavily on a logarithmic scale. That is why the transformation should be revisited **after** the intervention analysis. The work uses $\log y_t$, which also makes the effects read as percentages.

<figure class="figura ancha">
<img src="/img/nacimientos-box-jenkins/fig03_boxcox.png" alt="Box-Cox log-likelihood profile with and without interventions" loading="lazy">
<figcaption>Log-likelihood profile in λ. Without interventions the maximum is around 0.7 and the logarithm falls outside the interval. With the calendar and the interventions the maximum moves to −0.3 and the logarithm is inside.</figcaption>
</figure>

### Differencing and identification

The logarithm has a trend and seasonality. A regular difference, $(1-B)$, removes the trend but leaves the seasonal pattern. A seasonal one, $(1-B^{12})$, gives the year-on-year rate, whose mean is negative because the series falls year after year. Both are needed:

<figure class="figura ancha">
<img src="/img/nacimientos-box-jenkins/fig04_transformaciones.png" alt="Logarithm of the series and its regular, seasonal and combined differences" loading="lazy">
<figcaption>(a) Log of the series, (b) with a regular difference, (c) with a seasonal difference and (d) with both. Grey bands mark the intervention periods.</figcaption>
</figure>

With one regular and one seasonal difference, $w_t=\nabla\nabla_{12}\log y_t$, the autocorrelation function has a single clear spike at lag 12 and the partial autocorrelation decays at 12, 24, 36: the signature of a seasonal MA(1). The regular part suggests a low-order MA.

<figure class="figura ancha">
<img src="/img/nacimientos-box-jenkins/fig05_fas_fap.png" alt="Simple and partial autocorrelations of the differenced series" loading="lazy">
<figcaption>Autocorrelation (ACF, “fas” in the figure) and partial autocorrelation (PACF, “fap”) of the doubly differenced series. The grey area is the 95% band.</figcaption>
</figure>

The natural candidate is the **airline model**:

$$
\nabla\nabla_{12}\log y_t=(1-\theta_1B)(1-\Theta_1B^{12})\,a_t,\qquad a_t\sim\mathrm{WN}(0,\sigma^2).
$$

Without interventions, **no** candidate passes the Ljung-Box test

$$
Q(m)=n(n+2)\sum_{k=1}^{m}\frac{\hat r_k^2}{n-k}\ \sim\ \chi^2_{m-(p+q+P+Q)} ,
$$

because a handful of months, 3 to 6 standard deviations away, contaminate every autocorrelation. The largest residuals fall exactly on the dates fixed in advance: December 2010 and January 2011, and November 2020 to March 2021. Instead of raising the ARMA orders to chase them, that external information is brought in.

<figure class="figura ancha">
<img src="/img/nacimientos-box-jenkins/fig06_residuos_airline.png" alt="Residuals of the airline model without interventions, with the outlying months marked" loading="lazy">
<figcaption>Residuals of the airline model without interventions. AO are additive outliers (a single month) and LS, level shifts.</figcaption>
</figure>

### Regression with SARIMA errors

$$
\begin{aligned}
\log y_t={}&\beta_1\mathrm{LAB}_t+\beta_2\mathrm{BIS}_t+\omega_1\mathrm{AO}^{2010:12}_t\\
&+\omega_2\mathrm{AO}^{2011:1}_t+\omega_3\mathrm{AO}^{2020:11}_t+\omega_4E_t\\
&+\omega_5\mathrm{AO}^{2021:2}_t+N_t,\\
\nabla\nabla_{12}N_t={}&(1-\theta_1B)(1-\Theta_1B^{12})\,a_t .
\end{aligned}
$$

$\mathrm{LAB}$ is the number of working days in the month, $\mathrm{BIS}$ flags February in leap years, the $\mathrm{AO}$ are pulses and $E_t$ is a temporary step equal to 1 in December 2020 and January 2021 (conceptions during the strictest phase of the lockdown). The percentage effect of each intervention is $100(e^{\hat\omega}-1)$.

## Implementation

The models are estimated in SAS with `PROC ARIMA` by exact maximum likelihood. The calendar is built from a daily table for 2009 to 2027 (fixed-date national holidays, and Easter with the `HOLIDAY` function), and the interventions enter with the same differencing as the series so that their effect is interpreted on the level:

<div class="code-file">trabajo_series_temporales_nacimientos.sas (excerpt, comments translated)</div>

```sas
%let XREG   = lab bis ao_2010_12 ao_2011_01 ao_2020_11 tc_covid ao_2021_02;
%let XCROSS = lab(1,12) bis(1,12) ao_2010_12(1,12) ao_2011_01(1,12) ao_2020_11(1,12) tc_covid(1,12) ao_2021_02(1,12);

title "Blocks 5 and 6. Final model estimated on 2009-2024 and forecast for 2025";
proc arima data=work.val25 plots(only)=(residual(corr normal) forecast(forecast));
   identify var=lnac_tr(1,12) crosscorr=(&XCROSS) nlag=48 noprint;
   estimate q=(1)(12) input=(&XREG) noconstant method=ml;
   forecast lead=12 id=fecha interval=month out=work.fc_val;
run; quit;

/* 2025 errors (lognormal mean: exp(m + s**2/2)) */
data work.eval25;
   merge work.fc_val(keep=fecha forecast std l95 u95) work.base(keep=fecha nacimientos);
   by fecha;
   if '01JAN2025'd <= fecha <= '01DEC2025'd;
   pred = exp(forecast + 0.5 * std**2);
```

On top of that, one macro estimates the full grid of models $(p,1,q)(P,1,Q)_{12}$ with $p,q\le2$ and $P,Q\le1$, and another repeats the forecast with a **rolling origin** for each year from 2016 to 2025. The computations were replicated in Python as a check. Forecasts are transformed back to the original scale with the lognormal mean, $\hat y=\exp(\hat m+v/2)$.

## Results

| Parameter | Estimate | $t$ | Effect |
|---|---:|---:|---:|
| Working days | 0.0069 | 6.37 | +0.7% per day |
| Leap-year February | 0.0291 | 3.68 | +3.0% |
| Pulse Dec-2010 | 0.0540 | 3.54 | +5.5% |
| Pulse Jan-2011 | −0.0508 | −3.38 | −5.0% |
| Pulse Nov-2020 | −0.0844 | −5.53 | −8.1% |
| Step Dec-2020 and Jan-2021 | −0.1993 | −15.10 | −18.1% |
| Pulse Feb-2021 | −0.0649 | −4.21 | −6.3% |
| Regular MA $\theta_1$ | 0.4895 | 7.56 | |
| Seasonal MA $\Theta_1$ | 0.8267 | 13.23 | |

Final model re-estimated on 2009-2025: residual standard deviation of 1.71%, Ljung-Box with $p=0.080$ at 12 lags and $p=0.512$ at 24.

With the interventions included, the residuals no longer show structure or dominant outliers, their autocorrelations stay inside the bands and their distribution is approximately normal. The only weak spot is an autocorrelation of $-0.20$ at lag 7, with no clear explanation, which pushes the Ljung-Box test below 0.05 only between 8 and 11 lags.

<figure class="figura ancha">
<img src="/img/nacimientos-box-jenkins/fig08_diagnostico_final.png" alt="Residual diagnostics of the final model: series, autocorrelations, Ljung-Box and normality" loading="lazy">
<figcaption>Diagnostics of the model estimated on 2009-2024: standardized residuals, ACF, PACF, Ljung-Box p-values and normality.</figcaption>
</figure>

<figure class="figura ancha">
<img src="/img/nacimientos-box-jenkins/fig07_efectos_intervencion.png" alt="Estimated effects of the baby bonus and the lockdown" loading="lazy">
<figcaption>Effect of the interventions. The baby bonus is a pure shift (what December gains, January loses). The lockdown is a net loss concentrated in four months.</figcaption>
</figure>

SBC picks the airline model among the 36 alternatives. AIC prefers a $(2,1,2)(0,1,1)_{12}$ by only 2.45 points, but with non-significant coefficients that almost cancel out, and it forecasts worse out of sample.

<figure class="figura ancha">
<img src="/img/nacimientos-box-jenkins/fig10_origen_movil.png" alt="Rolling-origin forecast error for each year" loading="lazy">
<figcaption>Forecast error at 1-12 months with a rolling origin, one year at a time from 2016 to 2025.</figcaption>
</figure>

In the rolling-origin evaluation, the chosen model has the lowest mean error (2.21%), ahead of the same model without a regular difference (2.56%), without the logarithm (3.04%), without interventions (3.48%) and the seasonal naive forecast (4.02%). The exception is 2025: births rose by 1.2% for the first time in a decade, the model extrapolated the recent decline, and the seasonal naive forecast, which assumes zero growth, did better.

<figure class="figura ancha">
<img src="/img/nacimientos-box-jenkins/fig09_validacion_2025.png" alt="Forecast of 2025 made with data up to 2024 against the observed values" loading="lazy">
<figcaption>Forecast of 2025 with data up to December 2024. The model underestimates the rebound (MAPE of 3.4%). The seasonal naive forecast comes closer.</figcaption>
</figure>

<figure class="figura ancha">
<img src="/img/nacimientos-box-jenkins/fig11_prediccion_2026_2027.png" alt="Forecast of births for 2026 and 2027 with intervals" loading="lazy">
<figcaption>Forecast for 2026 and 2027 with 80% and 95% intervals.</figcaption>
</figure>

The forecast for 2026 is 319,915 births and for 2027, 314,355, with an uncertainty that grows quickly with the horizon. Against INE's provisional monthly estimate for January to September 2026, the forecast has a mean absolute percentage error (MAPE) of 1.47%.

## Conclusions

The methodology works when its order is respected: the outliers distorted both the choice of Box-Cox and the autocorrelations, and the solution was not to complicate the model but to bring in external information fixed in advance. The result is parsimonious (9 parameters), all its coefficients are significant, and it quantifies two natural experiments precisely. Its limit is also clear: it is univariate and extrapolates the recent slope, so it cannot anticipate trend changes like the one in 2025. Longer horizons would call for a model with explanatory variables, such as the female population of childbearing age or immigration.
