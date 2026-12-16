---
layout: ../../../layouts/ProjectLayout.astro
slug: centro-chebyshev
resumen: ¿Cuál es el mayor círculo que cabe dentro de un polígono? Parece un problema de geometría no lineal, pero se escribe como un problema lineal en tres variables. Lo resuelvo para dos polígonos, demuestro con el dual que no hay un círculo mayor y compruebo el resultado sin usar ningún resolvedor.
datos: dos polígonos del enunciado, uno con diez lados y otro dado por sus cuatro vértices
---

<div class="resultados">

Resultados

- Caso 1 (decágono): centro $x_c = (0.1264613692537131,$ $-0.0537308952838071)$, radio $r^* = 1.8296980961251919$. El círculo toca los lados 3, 7 y 10.
- Caso 2 (cuadrilátero): $r^* = \dfrac{650}{50+13\sqrt{17}+\sqrt{173}} = 5.5672935244016531$, en forma exacta.
- Tres métodos independientes coinciden con la solución de referencia con un error menor que $2\cdot10^{-15}$.

</div>

## El problema

Un polígono convexo se describe con desigualdades lineales, una por lado:

$$
P = \{x\in\mathbb R^2 : a_i^\top x \le b_i,\ i=1,\dots,m\}.
$$

El **centro de Chebyshev** de $P$ es el centro $x_c$ de la mayor bola $B(x_c,r)=\{x : \lVert x-x_c\rVert_2\le r\}$ contenida en $P$, y $r$ es su radio. Es el punto "más interior" del polígono: el que está más lejos de todos sus lados a la vez. Se usa, por ejemplo, para elegir un punto de partida robusto dentro de una región factible.

La práctica pide resolverlo en dos casos: un polígono de diez lados dado por sus desigualdades y un cuadrilátero dado por sus vértices.

## Matemáticas

### De bolas a desigualdades lineales

Una bola cabe en el semiplano $a_i^\top x\le b_i$ si y solo si cabe su punto más alejado en la dirección de $a_i$, que es $x_c + r\,a_i/\lVert a_i\rVert$. Por Cauchy-Schwarz, $a_i^\top u \le \lVert a_i\rVert\lVert u\rVert\le r\lVert a_i\rVert$ para todo $\lVert u\rVert\le r$, con igualdad en ese punto. Por tanto

$$
B(x_c,r)\subseteq\{a_i^\top x\le b_i\}
\iff a_i^\top x_c + r\,\lVert a_i\rVert\le b_i
\iff \frac{b_i-a_i^\top x_c}{\lVert a_i\rVert}\ \ge\ r .
$$

El cociente de la derecha es justo la distancia de $x_c$ a la recta del lado $i$. Exigiéndolo para los $m$ lados queda un **problema lineal** en $(x_1,x_2,r)$, porque las normas $\lVert a_i\rVert$ son números conocidos:

$$
\max\ r \quad\text{s.a.}\quad a_i^\top x_c + \lVert a_i\rVert\,r \le b_i\ \ (i=1,\dots,m),\qquad r\ge 0 .
$$

<figure class="figura">
<img src="/img/centro-chebyshev/idea_bola_y_tejado.png" alt="La bola dentro del semiplano y la región factible del problema lineal en forma de tejado" loading="lazy">
<figcaption>(a) La bola cabe si su punto más alejado en la dirección de la normal no se sale. (b) La región factible del problema lineal es un tejado sobre el polígono: cada lado es un plano inclinado 45°. Maximizar r es subir a la cumbre.</figcaption>
</figure>

Geométricamente, la región factible es un **tejado** sobre $P$ y maximizar $r$ es subir a la cumbre, un vértice donde se cortan tres caras. Por eso el círculo óptimo suele tocar **tres lados**.

### Del cuadrilátero a sus desigualdades

En el caso 2 hay que construir las desigualdades. Para el lado $V_k\to V_{k+1}$ con dirección $d=V_{k+1}-V_k$, el vector $a=(d_2,-d_1)$ es perpendicular al lado y la recta es $a^\top x = a^\top V_k$. El signo se fija con un punto interior, el baricentro $g=(9,\,3.5)$: si $a^\top g > a^\top V_k$ se cambia el signo de $a$ y $b$, para que $g$ cumpla todas las desigualdades.

### Solución exacta del caso 2

El problema lineal marca como activos tres lados. Como los datos son enteros, ese sistema se resuelve a mano:

$$
x_2 + r = 9,\qquad 13x_1 + 2x_2 + \sqrt{173}\,r = 200,\qquad -x_1 - 4x_2 + \sqrt{17}\,r = 0 .
$$

De la primera, $x_2 = 9-r$, y de la tercera, $x_1 = (4+\sqrt{17})\,r - 36$. Llevándolas a la segunda, $(50+13\sqrt{17}+\sqrt{173})\,r = 650$. El cuarto lado queda a distancia $5.770 > r^*$, y no es casualidad: un cuadrilátero solo admite un círculo tangente a sus cuatro lados si las sumas de lados opuestos coinciden, y aquí $23.97\neq 24.49$.

### Por qué es el óptimo: el certificado dual

El dual del problema es

$$
\min\ b^\top\lambda \quad\text{s.a.}\quad A^\top\lambda = 0,\quad \sum_i \lVert a_i\rVert\,\lambda_i \ge 1,\quad \lambda\ge 0 .
$$

<div class="caja teorema">

**Cota dual.** Cualquier $\lambda$ factible acota el radio de cualquier círculo que quepa en $P$:

$$
r \;\le\; r\sum_i \lVert a_i\rVert\lambda_i \;\le\; \sum_i \lambda_i\,(b_i - a_i^\top x_c) \;=\; b^\top\lambda .
$$

El óptimo del dual vale exactamente $r^*$ en los dos casos: la cota se alcanza, así que no puede existir un círculo mayor.

</div>

La lectura geométrica es bonita. Con pesos $w_i = \lVert a_i\rVert\lambda_i^*$ y normales unitarias $u_i = a_i/\lVert a_i\rVert$, las condiciones del dual dicen $\sum_i w_iu_i = 0$ y $\sum_i w_i = 1$: el origen está dentro del triángulo que forman las normales de los tres lados tangentes. Si no lo estuviera, se podría desplazar el círculo alejándolo a la vez de los tres lados y hacerlo crecer.

<figure class="figura">
<img src="/img/centro-chebyshev/equilibrio_dual.png" alt="Normales unitarias de los lados y pesos duales de los lados tangentes" loading="lazy">
<figcaption>Normales unitarias de todos los lados (puntos) y de los tangentes (flechas), con su peso dual. Las tres normales se equilibran: el origen queda dentro de su triángulo.</figcaption>
</figure>

## Implementación

Está hecha en Python con `numpy`, `scipy` (resolvedor HiGHS), `matplotlib` y `sympy` para la solución exacta. El núcleo es una sola llamada al resolvedor con las variables $z=(x_1,x_2,r)$. Como `linprog` minimiza, se minimiza $-r$:

<div class="code-file">el núcleo del cálculo, en Python</div>

```python
nrm  = np.linalg.norm(A, axis=1)               # ||a_i|| de cada fila
c    = [0, 0, -1]                              # min -r  =  max r
A_ub = np.hstack([A, nrm[:, None]])            # fila i: [a_i1, a_i2, ||a_i||]
res  = linprog(c, A_ub=A_ub, b_ub=b,
               bounds=[(None, None), (None, None), (0, None)],   # x libre, r >= 0
               method="highs")
x1, x2, r = res.x
```

Lo que más trabajo tuvo fue **comprobar** el resultado por caminos que no dependan del resolvedor:

1. Resolver el sistema de los tres lados activos.
2. Enumerar todas las bases posibles, es decir, todos los sistemas de 3 restricciones (165 en el caso 1, 10 en el caso 2), quedarse con los factibles y tomar el de mayor $r$, sin usar ningún resolvedor.
3. Calcular el valor del dual $b^\top\lambda^*$.

Y comparar los tres con una solución de referencia: 40 cifras exactas en el caso 1 y la fórmula cerrada en el caso 2. La orden `python3 main.py` resuelve los dos casos, hace las comprobaciones, dibuja las seis figuras y rellena la hoja de la práctica.

## Resultados

<figure class="figura">
<img src="/img/centro-chebyshev/caso1_poligono_y_distancia.png" alt="Decágono con su mayor círculo inscrito y mapa de distancia al borde" loading="lazy">
<figcaption>Caso 1. (a) El decágono, sus rectas y el mayor círculo inscrito, con los lados tangentes en azul. (b) La distancia al borde, que es el tejado visto desde arriba: sus curvas de nivel son copias encogidas del polígono y su máximo está en el centro.</figcaption>
</figure>

<figure class="figura">
<img src="/img/centro-chebyshev/caso2_poligono_y_distancia.png" alt="Cuadrilátero con su mayor círculo inscrito" loading="lazy">
<figcaption>Caso 2. El círculo toca tres de los cuatro lados. El cuarto queda a distancia 5.770.</figcaption>
</figure>

| Método | Caso 1 | Caso 2 |
|---|---:|---:|
| Problema lineal con HiGHS | $3.6\cdot10^{-16}$ | $<10^{-15}$ |
| Sistema de los 3 lados activos | $4.4\cdot10^{-16}$ | $1.8\cdot10^{-15}$ |
| Enumeración de bases, sin resolvedor | $4.4\cdot10^{-16}$ | $1.8\cdot10^{-15}$ |
| Valor del dual (solo $r^*$) | $<10^{-16}$ | $8.9\cdot10^{-16}$ |

Máxima diferencia con la solución de referencia. Todos los errores están al nivel del redondeo de la aritmética de doble precisión, y en ambos casos el centro es único.

<figure class="figura">
<img src="/img/centro-chebyshev/holguras_por_lado.png" alt="Holgura de cada lado respecto al radio óptimo" loading="lazy">
<figcaption>Holgura de cada lado, distancia al centro menos el radio: cero en los lados tangentes y positiva en el resto. En el caso 1, el lado 5 se queda a solo 0.016.</figcaption>
</figure>

## Conclusiones

Un problema que parece geométrico y no lineal es lineal en cuanto se escribe bien la condición "la bola cabe". Esa reformulación da además dos regalos: el **dual** certifica que la solución es óptima y tiene una interpretación física (las normales en equilibrio), y la estructura de vértices permite **comprobar** el óptimo enumerando bases, sin fiarse de ningún resolvedor.
