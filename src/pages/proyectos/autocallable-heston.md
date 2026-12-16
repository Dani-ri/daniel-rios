---
layout: ../../layouts/ProjectLayout.astro
slug: autocallable-heston
resumen: Valoro y cubro una nota autocancelable Phoenix a tres años con cupón memoria, el producto estructurado más vendido en Europa, bajo el modelo de volatilidad estocástica de Heston. Calibro el modelo a una superficie de volatilidad con un gradiente analítico, valoro la nota con dos métodos independientes, Monte Carlo y una ecuación en derivadas parciales en dos dimensiones, que coinciden dentro de un céntimo por cada 100 de nominal, y simulo cómo la cubriría el banco emisor.
datos: Superficie de volatilidad sintética de un índice bursátil europeo, libre de arbitraje (parametrización SSVI), con 99 opciones de 1 mes a 3 años. Todo el código es propio, en Python con NumPy y SciPy.
---

<div class="resultados">

Resultados

- Cupón justo del **1.60 % trimestral** (6.4 % anual). Con el 1.5 % del term sheet la nota vale 99.45 por cada 100 de nominal: el emisor se queda 0.55 puntos de margen.
- Dos métodos independientes coinciden: **Monte Carlo 99.446 ± 0.010** (un millón de trayectorias con 25 variables de control) y **EDP 99.446** (esquema ADI de segundo orden, 5 segundos).
- Black-Scholes con la volatilidad en el dinero sobrevalora la nota en **2.1 puntos**. En la cobertura del emisor, una sola put cotizada reduce la desviación típica del error de 6.8 puntos (cobertura delta) a **2.1**.

</div>

## El problema

Una nota autocancelable es un bono cuyos cupones y cuyo reembolso dependen de un índice bursátil. Es el producto estructurado más vendido a inversores particulares en Europa, y en España lo comercializan casi todos los bancos. La que estudio tiene estas condiciones:

| Característica | Valor |
|---|---|
| Plazo y observaciones | 3 años, una observación cada trimestre (12 fechas) |
| Cupón | 1.5 % trimestral (6 % anual) si el índice está por encima del **70 %** de su nivel inicial |
| Memoria | un cupón perdido se cobra en la primera fecha en que se vuelve a cumplir la condición |
| Amortización anticipada | a partir del primer año, si el índice está por encima del **100 %**: devuelve el nominal más el cupón y termina |
| Protección a vencimiento | si el índice está por encima del **60 %** se devuelve el 100 %, y por debajo, el inversor pierde toda la caída del índice |
| Mercado | tipo de interés del 2 %, rentabilidad por dividendo del 3 % |

<figure class="figura ancha">
<img src="/img/autocallable-heston/es/fig01_mechanics.png" alt="Tres trayectorias simuladas del índice con las barreras del 100, 70 y 60 por ciento y los cupones cobrados o perdidos en cada fecha" loading="lazy">
<figcaption>Tres trayectorias simuladas. Círculo relleno: cupón cobrado. Círculo vacío: cupón perdido. Cuadrado: fin de la nota. En la del centro, los cupones perdidos el primer año se cobran al amortizar, gracias a la memoria.</figcaption>
</figure>

Valorarla bien es difícil por tres motivos:

- **Depende de la trayectoria**: del índice en cada fecha, de la primera fecha en que supera la barrera de amortización (un tiempo de parada) y, por la memoria, del número de cupones perdidos hasta entonces.
- **Es una suma de digitales**: su valor y sus griegas saltan al cruzar las barreras, lo que complica cualquier método numérico.
- **El inversor está vendido de una put muy fuera de dinero**, la que se activa por debajo del 60 %. Su precio depende de la volatilidad implícita en strikes muy bajos, es decir, de la pendiente de la sonrisa (el *skew*). Un modelo con una sola volatilidad, como Black-Scholes, no puede capturarla.

Por eso uso el modelo de Heston, el modelo de volatilidad estocástica más sencillo que genera esa pendiente, y organizo el trabajo como una librería de valoración de un banco: un método rápido y exacto para las opciones vanilla con el que calibrar el modelo, y dos métodos independientes para el exótico cuya coincidencia es la validación principal.

## Matemáticas

### El modelo de Heston

Bajo la medida de valoración $\mathbb{Q}$, el índice y su varianza instantánea siguen

$$
\begin{aligned}
dS_t &= (r-q)\,S_t\,dt + \sqrt{v_t}\,S_t\,dW^1_t,\\
dv_t &= \kappa(\theta - v_t)\,dt + \sigma\sqrt{v_t}\,dW^2_t, \qquad d\langle W^1, W^2\rangle_t = \rho\,dt .
\end{aligned}
$$

La varianza revierte a $\theta$ con velocidad $\kappa$ y tiene su propia volatilidad $\sigma$. La correlación $\rho<0$ es el efecto apalancamiento: cuando el índice cae, la volatilidad sube, y eso inclina la sonrisa hacia abajo. La varianza solo es estrictamente positiva si se cumple la **condición de Feller** $2\kappa\theta\ge\sigma^2$. Las calibraciones a índices bursátiles casi nunca la cumplen (la mía da $2\kappa\theta/\sigma^2 = 0.39$), así que todos los métodos están preparados para que la varianza toque cero.

### Función característica

Con $X_T = \log(S_T/F_T)$ el logaritmo del índice respecto a su forward, el teorema de Feynman-Kac y un ansatz exponencial afín reducen el cálculo de $\varphi(u)=\mathbb{E}[e^{iuX_T}]$ a dos ecuaciones de Riccati. Su solución, escrita de forma que el logaritmo complejo no salte de rama, es

$$
\varphi(u) = \exp\!\Big(-A + \frac{\kappa\theta}{\sigma^2}H\Big),\qquad
A = \frac{v_0\,\beta\,(1-e^{-dT})}{\mathcal{D}},\qquad
H = (\xi-d)T + 2\log\frac{2d}{\mathcal{D}},
$$

con $\xi = \kappa - \sigma\rho\, iu$, $\beta = u^2+iu$, $d=\sqrt{\xi^2+\sigma^2\beta}$ y $\mathcal{D} = (d+\xi)+(d-\xi)e^{-dT}$. La fórmula original de Heston usa $e^{+dT}$ y, a plazos largos, su logaritmo cruza el corte de rama y da precios erróneos. Esta versión (la *little Heston trap*) no. Lo compruebo resolviendo numéricamente las ecuaciones de Riccati: coinciden a $10^{-9}$.

Con $\varphi$, una opción europea se valora con el **método COS**: se desarrolla la densidad en serie de cosenos en un intervalo $[a,b]$, cuyos coeficientes son valores de $\varphi$, y el precio queda como un producto escalar de longitud $N$. El error cae exponencialmente con $N$, y toda la sonrisa de un vencimiento cuesta una sola evaluación de $\varphi$. Para elegir $[a,b]$ hacen falta los dos primeros cumulantes de $X_T$. Al deducir el segundo a partir de la covarianza del proceso CIR encontré que la expresión que se suele citar tiene $\theta(6e^{-\kappa T}-7)$ donde debería haber $\theta(4e^{-\kappa T}-5)$, y lo compruebo derivando numéricamente $\log\varphi$.

### Calibración con jacobiano exacto

Los cinco parámetros $\boldsymbol p=(v_0,\theta,\rho,\kappa,\sigma)$ se ajustan a las 99 opciones minimizando errores de precio divididos por la vega, que a primer orden son errores de volatilidad implícita:

$$
\min_{\boldsymbol p}\ \sum_i\Big(\frac{C_i(\boldsymbol p) - C_i^{\text{mkt}}}{\mathcal{V}_i}\Big)^2 .
$$

Como el precio COS es lineal en los valores $\varphi(u_k)$, su gradiente es la misma suma con $\nabla_{\boldsymbol p}\varphi(u_k)$. Derivo $\log\varphi$ en forma cerrada: $\partial_{v_0}\log\varphi = -A/v_0$, $\partial_\theta\log\varphi = \kappa H/\sigma^2$, y para $\rho$, $\kappa$ y $\sigma$ la regla de la cadena a través de $\xi$ y $d$. Ese jacobiano exacto alimenta un método de Levenberg-Marquardt con región de confianza, que converge en 25 evaluaciones (0.4 s).

### Monte Carlo: el esquema cuadrático-exponencial

Euler falla cuando la varianza se acerca a cero. El esquema QE de Andersen simula la varianza con una variable cuyos dos primeros momentos coinciden con los de la transición exacta (una chi-cuadrado no central): si $\psi = s^2/m^2$ es pequeño, $v_{t+\Delta} = a(b+Z)^2$, y si es grande, una masa en cero más una exponencial. Para el índice se usa la relación exacta entre $\int\sqrt{v}\,dW^2$ y el incremento de la varianza, con una corrección que hace que el forward discretizado sea una martingala exacta:

$$
K_0^\star = -\log\mathbb{E}\big[e^{A v_{t+\Delta}}\mid v_t\big] - \big(K_1+\tfrac12K_3\big)v_t .
$$

Además uso variables antitéticas y **25 variables de control**: las digitales en cada fecha y la put en la barrera de protección, que son las piezas de la nota y que COS valora de forma exacta.

### EDP: esquema ADI y aumento del estado

Entre fechas de observación, el valor $V(t,s,v)$ cumple la ecuación de Heston

$$
\partial_\tau V = \tfrac12 s^2v\,V_{ss} + \rho\sigma sv\,V_{sv} + \tfrac12\sigma^2v\,V_{vv} + (r-q)s\,V_s + \kappa(\theta-v)V_v - rV ,
$$

que resuelvo con diferencias finitas de segundo orden en mallas no uniformes (más puntos cerca de las barreras y de $v=0$) y el esquema ADI de **Hundsdorfer-Verwer**: el término cruzado se trata de forma explícita y cada paso solo resuelve sistemas tridiagonales en una dirección. La memoria hace que la nota dependa de la trayectoria, pero solo a través del número de cupones perdidos $m$, que no cambia entre fechas. Así que añado $m$ al estado: resuelvo **una EDP por cada $m$**, acopladas solo en las fechas de observación por la condición de salto

$$
V(t_i^-,s,v,m) =
\begin{cases}
N\big(1 + c(1+m)\big), & s\ge S_0 \ \text{(amortiza)},\\
cN(1+m) + V(t_i^+,s,v,0), & 0.7S_0\le s< S_0 \ \text{(cobra)},\\
V(t_i^+,s,v,m+1), & s<0.7S_0 \ \text{(pierde el cupón)}.
\end{cases}
$$

El primer caso solo se aplica a partir del primer año. Las discontinuidades se suavizan promediando la condición en cada celda de la malla y dando dos medios pasos de Euler implícito tras cada fecha (suavizado de Rannacher).

### Cobertura: la delta de mínima varianza

Con solo el índice el mercado de Heston es incompleto: la varianza no se puede replicar. Si el emisor tiene $\Delta$ unidades del índice, la varianza instantánea de su cartera $V-\Delta S$ es mínima para

$$
\Delta_{\text{MV}} = \frac{\partial V}{\partial S} + \frac{\rho\sigma}{S}\,\frac{\partial V}{\partial v},
$$

que aprovecha la correlación para cubrir una fracción $\rho^2$ (un 62 % aquí) del riesgo de volatilidad. Para cubrir el resto hace falta un segundo activo sensible a la volatilidad, por ejemplo una put cotizada.

## Implementación

Escribí un paquete de Python, `autocall`, desde cero y solo con NumPy y SciPy: la función característica y su gradiente, el método COS, la calibración, los esquemas de Monte Carlo, el solver de la EDP, el producto y la simulación de la cobertura. El código completo, con los tests y los scripts que reproducen todas las cifras y figuras, está en [github.com/Dani-ri/heston-autocallable](https://github.com/Dani-ri/heston-autocallable). La EDP valora las 12 ecuaciones a la vez, como una matriz de 12 columnas, y factoriza una sola vez las matrices de cada dirección:

<div class="code-file">src/autocall/pde.py (fragmento)</div>

```python
for i in range(prod.n_obs - 1, -1, -1):
    U = pde.rollback(U, dt, steps_per_period, damp=True)   # Rannacher + Hundsdorfer-Verwer
    if i == 0:
        break
    # fecha de observación: valores en t+ -> valores en t-
    called = w_ac * N * (1.0 + c * units)                # amortiza con todos los cupones
    coupon_zone = w_c - w_ac                             # cobra y vuelve al estado m = 0
    U = called + coupon_zone * (c * N * units + U[:, [0]]) + (1.0 - w_c) * U[:, nxt]
```

Cada método tiene su comprobación independiente en una batería de **49 tests**: la función característica contra las ecuaciones de Riccati, el gradiente y los cumulantes contra diferencias finitas, COS contra la fórmula integral de Lewis y el valor de referencia de Fang y Oosterlee, la calibración recuperando parámetros conocidos, la EDP contra COS con su orden de convergencia, y dos notas degeneradas con solución cerrada (un bono y un forward). Un script reproduce todas las cifras y figuras, y el documento técnico toma las cifras de macros generadas, sin escribir ninguna a mano.

## Resultados

### Calibración

| | $v_0$ | $\theta$ | $\rho$ | $\kappa$ | $\sigma$ | Error |
|---|---:|---:|---:|---:|---:|---:|
| Heston calibrado | 0.0229 | 0.0719 | −0.789 | 1.344 | 0.708 | 42 pb de volatilidad |

<figure class="figura ancha">
<img src="/img/autocallable-heston/es/fig02_smiles.png" alt="Sonrisas de volatilidad del mercado y del modelo de Heston calibrado para nueve vencimientos" loading="lazy">
<figcaption>Volatilidades implícitas del mercado (puntos) y de Heston calibrado (líneas) para los nueve vencimientos.</figcaption>
</figure>

El ajuste es bueno salvo a un mes, donde el error llega a 1.8 puntos de volatilidad. No es un problema numérico sino estructural: en Heston la pendiente de la sonrisa en el dinero tiende a una constante en plazos cortos, mientras que la del mercado crece como $T^{-0.45}$. Es el principal argumento empírico a favor de los modelos de volatilidad rugosa.

<figure class="figura ancha">
<img src="/img/autocallable-heston/es/fig04_atm_skew.png" alt="Pendiente de la sonrisa en el dinero frente al vencimiento en escala logarítmica, mercado frente a Heston" loading="lazy">
<figcaption>Pendiente de la sonrisa en el dinero según el vencimiento. En plazos de menos de tres meses (zona sombreada) el mercado tiene pendiente −0.45 en escala log-log y Heston −0.09.</figcaption>
</figure>

### Precio de la nota

| Método | Precio (nominal 100) | Tiempo |
|---|---:|---:|
| Monte Carlo QE, 1 000 000 trayectorias | 99.450 ± 0.019 | 19 s |
| Monte Carlo con 25 variables de control | **99.446 ± 0.010** | |
| EDP, malla 160 × 80 | **99.446** | 5 s |
| EDP, malla 320 × 160 | 99.4455 | 55 s |

Las variables de control dividen la varianza por 3.2. La EDP converge con orden dos: doblar la malla divide el error por cuatro. El cupón justo, el que hace que la nota valga el nominal, es del **1.602 % trimestral** por EDP y del 1.601 % por Monte Carlo. Como el valor es lineal en el cupón, sale de una sola valoración.

<figure class="figura ancha">
<img src="/img/autocallable-heston/es/fig08_redemption.png" alt="Probabilidad de que la nota termine en cada fecha de observación" loading="lazy">
<figcaption>Probabilidad de que la nota termine en cada fecha. El 76 % se amortiza antes de vencimiento y el 9.6 % termina con pérdida de capital.</figcaption>
</figure>

La vida media es de 1.6 años y se cobran 5.5 cupones de media. Con probabilidad del 9.6 % el inversor pierde capital, y en ese caso pierde de media el 61.5 % del nominal: el perfil de una put vendida, con ganancias pequeñas y frecuentes y pérdidas raras y grandes.

### Griegas

<figure class="figura ancha">
<img src="/img/autocallable-heston/es/fig09_greeks.png" alt="Valor, delta, gamma y sensibilidad a la varianza de la nota en función del índice" loading="lazy">
<figcaption>Valor y griegas de la nota hoy y una semana antes de la primera fecha de amortización. Líneas verticales: barreras de protección (60), cupón (70) y amortización (100).</figcaption>
</figure>

La EDP da las griegas en la misma resolución que el precio. La delta es máxima cerca de la barrera de protección, donde el reembolso a vencimiento salta de 60 a 100, y por encima de ella la nota pierde valor cuando sube la varianza: **el inversor está vendido de volatilidad**. Una semana antes de la primera fecha de amortización, el riesgo por encima de $S_0$ desaparece porque la nota casi seguro se amortizará. Monte Carlo con diferencias finitas da la misma delta (0.152 ± 0.004 frente a 0.155) y la misma sensibilidad a la varianza (−38.0 ± 1.1 frente a −37.9), pero su gamma tiene un error tan grande como el propio valor.

### Riesgo de modelo

<figure class="figura ancha">
<img src="/img/autocallable-heston/es/fig11_model_risk.png" alt="Precio de la nota con Black-Scholes según la volatilidad frente al precio con Heston" loading="lazy">
<figcaption>Precio de la nota con Black-Scholes y volatilidad constante, frente al precio con Heston calibrado.</figcaption>
</figure>

Con la volatilidad a tres años en el dinero (19.7 %), Black-Scholes valora la nota en 101.55, **2.1 puntos más** que Heston, y el cupón justo sería del 1.26 % trimestral en lugar del 1.60 %. Con la volatilidad del strike del 60 % la infravalora. Ninguna volatilidad única tiene sentido: la nota está comprada de digitales cerca del dinero y vendida de una put muy por debajo, y cada pieza vive en un punto distinto de la sonrisa.

### Cobertura del emisor

Simulo 20 000 trayectorias del modelo calibrado. El emisor vende la nota a la par (con el cupón justo) y se cubre con las griegas de la EDP, guardadas en cada paso de tiempo y para cada número de cupones perdidos.

<figure class="figura ancha">
<img src="/img/autocallable-heston/es/fig12_hedging.png" alt="Desviación típica y distribución del resultado de la cobertura del emisor según la estrategia" loading="lazy">
<figcaption>Izquierda: desviación típica del resultado de la cobertura según la estrategia y la frecuencia de reequilibrado. Derecha: distribución con reequilibrado diario.</figcaption>
</figure>

| Estrategia (reequilibrado diario) | Media | Desviación típica |
|---|---:|---:|
| Sin cubrir | −0.08 | 19.18 |
| Delta | −0.10 | 6.78 |
| Delta de mínima varianza | −0.08 | 4.34 |
| Delta-vega, con una put a 4 años | 0.00 | 2.08 |

La media es cero en todos los casos: el precio del modelo es el coste de replicar la nota, una comprobación de toda la cadena. La delta elimina la mayor parte del riesgo pero deja abierto el de volatilidad. La delta de mínima varianza reduce el error un 36 % aprovechando la correlación, como predice la fórmula, y una sola put lo reduce a un tercio del de la delta. Lo que queda se debe al reequilibrado discreto alrededor de las digitales.

## Conclusiones

Tres métodos con estructuras de error independientes (COS para calibrar, Monte Carlo y EDP para el exótico) dan el mismo precio, y la simulación de la cobertura cierra el círculo mostrando que ese precio es el coste de replicar. Las conclusiones financieras son claras: el valor de una autocancelable depende de la pendiente de la sonrisa, así que un modelo con volatilidad constante se equivoca en varios puntos, y su cobertura necesita instrumentos sensibles a la volatilidad.

Quedan varias extensiones naturales. Un modelo de **volatilidad local-estocástica** ajustaría la superficie de forma exacta, y la **volatilidad rugosa** reproduciría la pendiente en plazos cortos que Heston no alcanza. Incluir el **riesgo de crédito del emisor** subiría el cupón justo. En las notas sobre el **peor de varios índices**, la EDP deja de ser viable y entran Monte Carlo con regresión o métodos de aprendizaje profundo.

El documento técnico (21 páginas, en inglés) contiene todas las deducciones: la función característica, los cumulantes, el gradiente analítico, los momentos del esquema QE, el esquema ADI y la delta de mínima varianza.
