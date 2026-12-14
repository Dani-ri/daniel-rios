---
layout: ../../layouts/ProjectLayout.astro
slug: nacimientos-box-jenkins
resumen: Modelizo la serie mensual de nacimientos en España entre 2009 y 2025 siguiendo la metodología Box-Jenkins. La serie cae un 36 %, tiene una estacionalidad marcada y dos experimentos naturales, la supresión del cheque-bebé y el confinamiento de 2020, que mido con variables de intervención. El modelo elegido predice a un año vista con un error medio del 2.2 %.
datos: INE, Estadística de Nacimientos, 204 meses (enero de 2009 a diciembre de 2025)
---

<div class="resultados">

Resultados

- Modelo de líneas aéreas $(0,1,1)(0,1,1)_{12}$ para $\log y_t$, con días laborables, febrero bisiesto y cinco intervenciones: el mejor según SBC entre 36 alternativas, con residuos de ruido blanco.
- Cheque-bebé: unos **2 292 partos adelantados** a diciembre de 2010. Confinamiento: unos **14 446 nacimientos perdidos** entre noviembre de 2020 y febrero de 2021.
- Error de predicción a un año vista: **MAPE medio del 2.21 %** en 2016-2025, el menor de los modelos comparados. Para 2026 se prevén 319 915 nacimientos (IC 95 %: 306 977 a 333 349).

</div>

## El problema

El número de nacimientos es la variable demográfica que más ha cambiado en España en los últimos quince años: de casi medio millón en 2009 a 318 005 en 2024, el mínimo de la serie moderna. Predecirlo a corto plazo importa para planificar plazas de maternidad y de escolarización, las prestaciones por nacimiento o las proyecciones de población.

La serie mensual combina todo lo que estudia la asignatura: una **tendencia estocástica**, una **estacionalidad** estable (mínimo en febrero, máximo en otoño), **efectos de calendario** (los partos programados se concentran en días laborables) y dos episodios documentados que permiten un análisis de intervención con hipótesis fijadas **antes** de mirar los datos:

- la supresión del cheque-bebé el 1 de enero de 2011, que adelantó partos a diciembre de 2010;
- el confinamiento de marzo de 2020, cuyo efecto aparece nueve meses después.

<figure class="figura ancha">
<img src="/img/nacimientos-box-jenkins/fig01_serie.png" alt="Serie mensual de nacimientos en España 2009-2025 con su tendencia" loading="lazy">
<figcaption>Nacimientos mensuales en España, 2009-2025.</figcaption>
</figure>

## Matemáticas

### Estabilizar la varianza

La dispersión crece con el nivel, lo que sugiere una transformación de Box-Cox

$$
z_t(\lambda)=\begin{cases}\dfrac{y_t^{\lambda}-1}{\lambda\, g^{\lambda}}, & \lambda\neq0,\\[1.2ex] \log y_t, & \lambda=0,\end{cases}
$$

normalizada con la media geométrica $g$ para que las verosimilitudes sean comparables entre valores de $\lambda$. Sin controlar los atípicos, el intervalo de confianza para $\lambda$ excluye el logaritmo; controlándolos, $\hat\lambda=-0.3$ con intervalo $[-0.7,\ 0.2]$, que incluye $\lambda=0$ y excluye $\lambda=1$. Los atípicos son grandes cambios porcentuales que, en escala logarítmica, pesan mucho; por eso conviene revisar la transformación **después** del análisis de intervención. Se trabaja con $\log y_t$, que además hace que los efectos se lean como porcentajes.

### Diferenciar e identificar

Con una diferencia regular y otra estacional, $w_t=\nabla\nabla_{12}\log y_t$, la función de autocorrelación tiene un único pico claro en el retardo 12 y la parcial decae en 12, 24, 36: la firma de un MA(1) estacional. La parte regular sugiere un MA de orden bajo. El candidato natural es el **modelo de líneas aéreas**:

$$
\nabla\nabla_{12}\log y_t=(1-\theta_1B)(1-\Theta_1B^{12})\,a_t,\qquad a_t\sim\mathrm{RB}(0,\sigma^2).
$$

Sin intervenciones, **ningún** candidato pasa el contraste de Ljung-Box

$$
Q(m)=n(n+2)\sum_{k=1}^{m}\frac{\hat r_k^2}{n-k}\ \sim\ \chi^2_{m-(p+q+P+Q)} ,
$$

porque unos pocos meses, de 3 a 6 desviaciones típicas, contaminan todas las autocorrelaciones. En lugar de subir los órdenes ARMA para perseguirlas, se incorpora información externa.

### Regresión con errores SARIMA

$$
\begin{aligned}
\log y_t={}&\beta_1\mathrm{LAB}_t+\beta_2\mathrm{BIS}_t+\omega_1\mathrm{AO}^{2010:12}_t+\omega_2\mathrm{AO}^{2011:1}_t
+\omega_3\mathrm{AO}^{2020:11}_t+\omega_4E_t+\omega_5\mathrm{AO}^{2021:2}_t+N_t,\\
\nabla\nabla_{12}N_t={}&(1-\theta_1B)(1-\Theta_1B^{12})\,a_t .
\end{aligned}
$$

$\mathrm{LAB}$ son los días laborables del mes, $\mathrm{BIS}$ marca febrero de los años bisiestos, los $\mathrm{AO}$ son impulsos y $E_t$ un escalón temporal que vale 1 en diciembre de 2020 y enero de 2021 (las concepciones de la fase más estricta del confinamiento). El efecto porcentual de cada intervención es $100(e^{\hat\omega}-1)$.

## Implementación

Los modelos se estiman en SAS con `PROC ARIMA` por máxima verosimilitud exacta. El calendario se construye con una tabla diaria de 2009 a 2027 (festivos nacionales de fecha fija y Semana Santa con la función `HOLIDAY`), y las intervenciones entran con la misma diferenciación que la serie para que su efecto se interprete sobre el nivel:

<div class="code-file">trabajo_series_temporales_nacimientos.sas (fragmento)</div>

```sas
%let XREG   = lab bis ao_2010_12 ao_2011_01 ao_2020_11 tc_covid ao_2021_02;
%let XCROSS = lab(1,12) bis(1,12) ao_2010_12(1,12) ao_2011_01(1,12) ao_2020_11(1,12) tc_covid(1,12) ao_2021_02(1,12);

title "Bloques 5 y 6. Modelo final estimado con 2009-2024 y predicción de 2025";
proc arima data=work.val25 plots(only)=(residual(corr normal) forecast(forecast));
   identify var=lnac_tr(1,12) crosscorr=(&XCROSS) nlag=48 noprint;
   estimate q=(1)(12) input=(&XREG) noconstant method=ml;
   forecast lead=12 id=fecha interval=month out=work.fc_val;
run; quit;

/* Errores de 2025 (media de la lognormal: exp(m + s**2/2)) */
data work.eval25;
   merge work.fc_val(keep=fecha forecast std l95 u95) work.base(keep=fecha nacimientos);
   by fecha;
   if '01JAN2025'd <= fecha <= '01DEC2025'd;
   pred = exp(forecast + 0.5 * std**2);
```

Además, una macro estima la rejilla completa de modelos $(p,1,q)(P,1,Q)_{12}$ con $p,q\le2$ y $P,Q\le1$, y otra repite la predicción con **origen móvil** para cada año de 2016 a 2025. Los cálculos se replicaron en Python para comprobarlos. Las predicciones se devuelven a la escala original con la media de la lognormal, $\hat y=\exp(\hat m+v/2)$.

## Resultados

| Parámetro | Estimación | $t$ | Efecto |
|---|---:|---:|---:|
| Días laborables | 0.0069 | 6.37 | +0.7 % por día |
| Febrero bisiesto | 0.0291 | 3.68 | +3.0 % |
| Impulso dic-2010 | 0.0540 | 3.54 | +5.5 % |
| Impulso ene-2011 | −0.0508 | −3.38 | −5.0 % |
| Impulso nov-2020 | −0.0844 | −5.53 | −8.1 % |
| Escalón dic-2020 y ene-2021 | −0.1993 | −15.10 | −18.1 % |
| Impulso feb-2021 | −0.0649 | −4.21 | −6.3 % |
| MA regular $\theta_1$ | 0.4895 | 7.56 | |
| MA estacional $\Theta_1$ | 0.8267 | 13.23 | |

Modelo final reestimado con 2009-2025: desviación residual del 1.71 %, Ljung-Box con $p=0.080$ a 12 retardos y $p=0.512$ a 24.

<figure class="figura ancha">
<img src="/img/nacimientos-box-jenkins/fig07_efectos_intervencion.png" alt="Efectos estimados del cheque-bebé y del confinamiento" loading="lazy">
<figcaption>Efecto de las intervenciones. El cheque-bebé es un desplazamiento puro (lo que sube diciembre lo baja enero); el confinamiento, una pérdida neta concentrada en cuatro meses.</figcaption>
</figure>

El SBC elige el modelo de líneas aéreas entre las 36 alternativas. El AIC prefiere un $(2,1,2)(0,1,1)_{12}$ por solo 2.45 puntos, pero con coeficientes no significativos que casi se cancelan, y predice peor fuera de muestra.

<figure class="figura ancha">
<img src="/img/nacimientos-box-jenkins/fig10_origen_movil.png" alt="Error de predicción con origen móvil para cada año" loading="lazy">
<figcaption>Error de predicción a 1-12 meses con origen móvil, un año cada vez de 2016 a 2025.</figcaption>
</figure>

En la evaluación con origen móvil el modelo elegido tiene el menor error medio (2.21 %), por delante del mismo modelo sin diferencia regular (2.56 %), sin logaritmo (3.04 %), sin intervenciones (3.48 %) y del ingenuo estacional (4.02 %). La excepción es 2025: los nacimientos subieron un 1.2 % por primera vez en una década, el modelo extrapolaba la caída reciente y el ingenuo estacional, que supone crecimiento cero, acertó más.

<figure class="figura ancha">
<img src="/img/nacimientos-box-jenkins/fig11_prediccion_2026_2027.png" alt="Predicción de los nacimientos para 2026 y 2027 con intervalos" loading="lazy">
<figcaption>Predicción para 2026 y 2027 con intervalos del 80 % y del 95 %.</figcaption>
</figure>

Para 2026 se prevén 319 915 nacimientos y para 2027, 314 355, con una incertidumbre que crece rápido con el horizonte. Frente a la estimación mensual provisional del INE para enero a septiembre de 2026, la predicción tiene un error medio (MAPE) del 1.47 %.

## Conclusiones

La metodología funciona cuando se respeta su orden: los atípicos distorsionaban tanto la elección de Box-Cox como las autocorrelaciones, y la solución no fue complicar el modelo sino incorporar información externa fijada de antemano. El resultado es parsimonioso (9 parámetros), todos sus coeficientes son significativos y cuantifica dos experimentos naturales con precisión. Su límite también está claro: es univariante y extrapola la pendiente reciente, así que no puede anticipar cambios de tendencia como el de 2025. Para horizontes largos haría falta un modelo con variables explicativas, como la población femenina en edad fértil o la inmigración.
