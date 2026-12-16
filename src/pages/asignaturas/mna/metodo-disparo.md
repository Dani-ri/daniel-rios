---
layout: ../../../layouts/ProjectLayout.astro
slug: metodo-disparo
resumen: Un problema de contorno no se puede integrar paso a paso porque falta un dato en el instante inicial. El método del disparo lo convierte en una incógnita y la ajusta hasta acertar en el otro extremo, como un artillero que corrige el ángulo. En el caso lineal bastan dos integraciones. En el no lineal hay que resolver una ecuación con bisección.
datos: cinco ejercicios con solución exacta conocida
---

<div class="resultados">

Resultados

- Disparo lineal con Euler: error de orden 1, de $1.9\cdot10^{-3}$ con 100 nodos.
- Con `ode45` y tolerancias estrictas, error del orden de $10^{-10}$ en las cuatro combinaciones de condiciones de contorno.
- Disparo no lineal: 27 iteraciones de bisección para una precisión de $10^{-8}$, y una segunda solución que el teorema de unicidad no descartaba.

</div>

## El problema

Queremos resolver el problema de contorno lineal

$$
x''=p(t)x'+q(t)x+r(t),\quad t\in[t_0,T],\qquad x(t_0)=a,\quad x(T)=b .
$$

Los métodos de paso (Euler, Runge-Kutta, `ode45`) necesitan el valor **y la derivada** en el instante inicial, pero aquí la derivada $x'(t_0)$ no se conoce y a cambio se conoce el valor en el otro extremo. El disparo convierte esa derivada en una incógnita $s$: se resuelve el problema de valor inicial con $v'(t_0)=s$, se mira dónde cae $v(T,s)$ y se ajusta $s$ hasta que $v(T,s)=b$.

## Matemáticas

### Superposición: dos integraciones bastan

Sea $L[v]=v''-pv'-qv$, que es lineal. Se definen $v_1$ y $v_2$ por

$$
L[v_1]=r,\ \ v_1(t_0)=a,\ v_1'(t_0)=0;\qquad L[v_2]=0,\ \ v_2(t_0)=0,\ v_2'(t_0)=1 .
$$

Entonces $w=v_1+s\,v_2$ cumple $L[w]=r$, $w(t_0)=a$ y $w'(t_0)=s$, y por unicidad del problema de valor inicial $v(t,s)=v_1(t)+s\,v_2(t)$. La condición final es **afín** en $s$:

$$
v_1(T)+s\,v_2(T)=b\quad\Longrightarrow\quad s=\frac{b-v_1(T)}{v_2(T)} .
$$

Si $v_2(T)=0$, el problema homogéneo tiene una solución no trivial y el problema de contorno tiene infinitas soluciones o ninguna (alternativa de Fredholm).

<div class="caja teorema">

**Proposición.** Si $q(t)\ge0$ en $[t_0,T]$, entonces $v_2(T)>0$ y la solución es única.

Con $P(t)=\int_{t_0}^t p$, la ecuación homogénea se escribe $\big(e^{-P}v_2'\big)'=e^{-P}q\,v_2$. Como $v_2'(t_0)=1>0$, si $v_2'$ se anulase habría un primer instante $t_1$ con $v_2'(t_1)=0$. Antes de él $v_2$ es creciente y no negativa, luego $(e^{-P}v_2')'\ge0$ y $e^{-P(t_1)}v_2'(t_1)\ge1$, una contradicción. Así $v_2'>0$ en todo el intervalo y $v_2(T)>0$.

</div>

### Cualquier combinación de condiciones

Si en cada extremo se puede prescribir el valor ($C=0$) o la derivada ($C=1$), la condición en $t_0$ decide los datos iniciales de $v_1$ y $v_2$, y la de $T$ decide qué componente se iguala:

| $C_1$ | Dato en $t_0$ | $(v_1,v_1')(t_0)$ | $(v_2,v_2')(t_0)$ | Significado de $s$ |
|---|---|---|---|---|
| 0 | $x(t_0)=a$ | $(a,0)$ | $(0,1)$ | $x'(t_0)$ |
| 1 | $x'(t_0)=a$ | $(0,a)$ | $(1,0)$ | $x(t_0)$ |

Con $C_2=0$ se resuelve $v_1(T)+s\,v_2(T)=b$ y con $C_2=1$, $v_1'(T)+s\,v_2'(T)=b$. El caso Neumann-Neumann con $q\equiv0$ es degenerado: si $x$ es solución, también lo es $x+C$.

### El caso no lineal

Para $x''=14+(x')^2-4x$ con $x(0)=3$, $x(1)=4$ (solución exacta $x=t^2+3$) ya no hay superposición: $H(s)=y(1;s)$ no es afín y hay que resolver $H(s)=4$ de forma iterativa, con una integración completa por cada evaluación. Como $H(-1)\approx3.42<4<H(0.5)\approx4.87$ y $H$ es continua, por Bolzano hay una raíz en $[-1,\,0.5]$. La bisección divide el intervalo por dos en cada paso, y para garantizar un error menor que $10^{-8}$ hacen falta

$$
k\ge\log_2\frac{1.5}{10^{-8}}-1\approx26.2\quad\Longrightarrow\quad k=27 \text{ iteraciones}.
$$

Derivando el problema respecto de $s$, $z=\partial y/\partial s$ cumple la ecuación variacional $z''=2y'z'-4z$, $z(0)=0$, $z'(0)=1$, que en la solución exacta tiene la solución $z=t$. Por eso $H(s)\approx4+s$ cerca de la raíz, y esa misma ecuación es la que permitiría aplicar Newton.

## Implementación

En MATLAB. Cada problema de segundo orden se escribe como un sistema de primer orden con $Y=(v,v')$ y se integra con Euler explícito o con `ode45`. La función general `midisplin` resuelve cualquiera de las cuatro combinaciones de condiciones:

<div class="code-file">midisplin.m (cabecera)</div>

```matlab
function [nodos, x] = midisplin(p, q, r, C1, C2, N, intv, a, b, opts)
```

- Respeta los seis argumentos del enunciado y añade el intervalo, los datos $a$ y $b$ (sin ellos el problema no está definido) y, opcionalmente, las opciones de `ode45`.
- Pasa a `ode45` el vector de nodos para obtener $v_1$ y $v_2$ justo ahí.
- Si el denominador es menor que $10^{-12}$ en términos relativos, distingue entre infinitas soluciones y ninguna, y avisa.

El enunciado tenía tres erratas (datos iniciales escritos en $0$ en lugar de $t_0$, un dato inicial equivocado al pasar a sistema y una cabecera sin intervalo ni datos de contorno) que se corrigieron y se documentaron.

## Resultados

Disparo lineal con Euler para $x''-x=0$, $x(0)=1$, $x(1)=e$ (solución $e^t$):

| $N$ | $\max_i\lvert x_i-e^{t_i}\rvert$ | Cociente |
|---:|---:|---:|
| 10 | $1.837\cdot10^{-2}$ | |
| 20 | $9.412\cdot10^{-3}$ | 1.95 |
| 40 | $4.752\cdot10^{-3}$ | 1.98 |
| 80 | $2.388\cdot10^{-3}$ | 1.99 |
| 160 | $1.197\cdot10^{-3}$ | 1.99 |
| 320 | $5.993\cdot10^{-4}$ | 2.00 |
| 640 | $2.998\cdot10^{-4}$ | 2.00 |

Al duplicar $N$ el error se divide por 2: orden 1, el de Euler. El error del disparo es el del integrador.

`midisplin` con $x''=2tx'+x+e^{t^2}$ en $[0,2]$ (solución $e^{t^2}$) y los cuatro tipos de condiciones:

| $C_1$ | $C_2$ | $s$ obtenido | $s$ exacto | Error máximo |
|---|---|---:|---|---:|
| 0 | 0 | $-1.3\cdot10^{-10}$ | $x'(0)=0$ | $5.0\cdot10^{-10}$ |
| 0 | 1 | $-1.3\cdot10^{-10}$ | $x'(0)=0$ | $5.3\cdot10^{-10}$ |
| 1 | 0 | $0.99999999982$ | $x(0)=1$ | $4.1\cdot10^{-10}$ |
| 1 | 1 | $0.99999999981$ | $x(0)=1$ | $4.3\cdot10^{-10}$ |

En el caso no lineal, la bisección termina con $s=1.9\cdot10^{-9}$ (el valor exacto es $0$) y la solución difiere de $t^2+3$ en el orden de $10^{-9}$. Pero el problema tiene **otra solución**, con $s\approx-16.308$: no cumple las hipótesis del teorema de unicidad para el caso no lineal, y la bisección solo encuentra la que está en el intervalo de partida.

## Conclusiones

En el caso lineal el disparo es exacto salvo por el integrador: dos integraciones y una división. La condición $q\ge0$ garantiza que esa división es posible, y el tipo de condición en cada extremo solo cambia los datos iniciales y la componente que se iguala. En el no lineal aparece todo lo que hace difícil una ecuación no lineal: hay que iterar, cada evaluación cuesta una integración completa y puede haber más de una solución.
