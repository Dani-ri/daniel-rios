---
layout: ../../../layouts/ProjectLayout.astro
slug: poblacion-nutriente
resumen: Una población se desplaza hacia donde más aumenta la concentración de un nutriente, que a su vez se difunde, se consume y se repone. El sistema es no lineal, pero se resuelve con un solo sistema lineal por paso de tiempo si se desacopla en un transporte por volúmenes finitos y una ecuación parabólica por elementos finitos. Valido cada parte con una solución exacta antes de simular el sistema completo.
datos: dominio (−2, 2), malla de 401 nodos (h = 0.01), paso de tiempo 0.001, hasta t = 10 (y 40 en un experimento extra)
---

<div class="resultados">

Resultados

- Volúmenes finitos *upwind*: conservativo, positivo bajo la condición CFL (máximo medido 0.823 ≤ 1) y de orden 1, comprobado con una solución exacta por características.
- Elementos finitos P1 con Crank-Nicolson: **orden 2.00** medido con una solución exacta.
- Sistema completo: la masa de la población se conserva exactamente ($0.32$) y las dos densidades se mantienen no negativas. La población se agrega, migra hacia la fuente de nutriente y acaba concentrándose en su máximo.

</div>

## El problema

Se estudia el sistema no lineal

$$
\begin{cases}
u_t = -(u\,v_x)_x, & x\in(-L,L),\ t>0,\\[2pt]
v_t = v_{xx} - \alpha\, u\, v + f(x,t), & x\in(-L,L),\ t>0,
\end{cases}
$$

con condiciones de Dirichlet homogéneas y datos iniciales no negativos. $u$ es la densidad de una población que se mueve con velocidad $v_x$, es decir, **hacia donde más aumenta el nutriente** $v$. El nutriente se difunde ($v_{xx}$), se consume ($-\alpha uv$) y se aporta desde fuera ($f$). Es un modelo de quimiotaxis: el tipo de ecuación que describe bacterias siguiendo una sustancia química.

La idea del trabajo es **desacoplar** el sistema. Si $v$ fuese conocida, la primera ecuación sería un transporte lineal con velocidad $a=v_x$. Si $u$ fuese conocida, la segunda sería una ecuación parabólica lineal con reacción $c=\alpha u$. Alternando las dos dentro de un mismo bucle temporal, cada paso solo exige resolver un sistema lineal.

## Matemáticas

### Transporte: volúmenes finitos con flujo upwind

Integrando $u_t + (a u)_x = 0$ en la celda $K_i=[x_{i-1/2},x_{i+1/2}]$ y en un paso de tiempo, la media de la celda cambia según lo que entra y sale por sus caras:

$$
u_i^{n+1}=u_i^n-\frac{h_t}{h_x}\Big(F^n_{i+1/2}-F^n_{i-1/2}\Big).
$$

La velocidad en cada cara se toma de los dos nodos vecinos, $a_{i+1/2} = (v_{i+1}-v_i)/h_x$, y como su signo cambia de una cara a otra, el lado "aguas arriba" se decide **cara por cara**. Con $a^+=\max(a,0)$ y $a^-=\min(a,0)$:

$$
F_{i+1/2}=a^{+}_{i+1/2}\,u_i+a^{-}_{i+1/2}\,u_{i+1}.
$$

<div class="caja teorema">

**Positividad.** Sustituyendo el flujo, $u_i^{n+1}$ es una combinación de $u_{i-1}^n$, $u_i^n$ y $u_{i+1}^n$ cuyos coeficientes laterales son siempre no negativos. El central también lo es si

$$
\frac{h_t}{h_x}\Big(a^{+}_{i+1/2}-a^{-}_{i-1/2}\Big)\le 1 ,
$$

y entonces $u^n\ge0$ implica $u^{n+1}\ge0$.

**Conservación.** Al sumar en todas las celdas, los flujos interiores se cancelan: si la población no toca la frontera, la masa discreta $h_x\sum_i u_i$ se conserva exactamente.

</div>

Los coeficientes no suman 1, así que no hay principio del máximo, y no debe haberlo: si la velocidad decrece en la dirección del movimiento, la población se comprime y su densidad crece.

### Nutriente: elementos finitos P1 y Crank-Nicolson

Multiplicando $v_t - v_{xx} + c\,v = f$ por una función test que se anula en los extremos e integrando por partes se obtiene la formulación débil. Con las funciones sombrero $\varphi_j$ como base, $v_h=\sum_j V_j(t)\varphi_j$, queda el sistema de ecuaciones diferenciales

$$
M\,V'(t)+\big(K+C(t)\big)V(t)=F(t),
\qquad M=\tfrac h6\,\mathrm{tridiag}(1,4,1),\quad K=\tfrac1h\,\mathrm{tridiag}(-1,2,-1).
$$

La única novedad respecto a la ecuación del calor es la matriz de reacción. Interpolando $c$ en P1, sus integrales se calculan de forma exacta:

$$
C_{ii}=\frac h{12}\big(c_{i-1}+6c_i+c_{i+1}\big),\qquad C_{i,i+1}=\frac h{12}\big(c_i+c_{i+1}\big),
$$

que con $c\equiv1$ da $C=M$, como debe. En tiempo se usa Crank-Nicolson, la regla del trapecio:

$$
\Big(M+\tfrac{h_t}{2}\big(K+C^{n+1}\big)\Big)V^{n+1}=\Big(M-\tfrac{h_t}{2}\big(K+C^{n}\big)\Big)V^{n}+\frac{h_t}2\big(F^n+F^{n+1}\big).
$$

La matriz del sistema es tridiagonal, simétrica y definida positiva si $c\ge0$: solución única, en $O(N)$ operaciones. El método es incondicionalmente estable y de orden 2.

### El acoplamiento

Las dos ecuaciones usan **la misma malla**. La derivada de una función P1 es constante en cada elemento, y la cara $x_{i+1/2}$ es justo el punto medio del elemento, así que la velocidad que necesitan los volúmenes finitos es exactamente la derivada de la solución de elementos finitos, sin interpolar nada. En cada paso se calcula primero $u^{n+1}$ con el upwind y después $v^{n+1}$ con $c^n=\alpha u^n$ y $c^{n+1}=\alpha u^{n+1}$ ya conocidos: el término no lineal $\alpha uv$ se trata como "coeficiente conocido por incógnita" y no hacen falta iteraciones de Newton.

## Implementación

En MATLAB, como un único *live script* con el texto, las ecuaciones, el código y las figuras. Cada parte es una función local vectorizada que sirve para $v$ y $c$ generales, de modo que el sistema completo reutiliza las mismas funciones que se validaron por separado.

<div class="code-file">TrabajoFinal_MNA.m</div>

```matlab
function [unew, a, F] = pasoUpwind(u, v, hx, ht)
a = diff(v)/hx;                                  % a(j) = a_{j+1/2}, una por cara
F = max(a,0).*u(1:end-1) + min(a,0).*u(2:end);   % flujo upwind en cada cara
unew = u;
unew(2:end-1) = u(2:end-1) - ht/hx*diff(F);      % balance F_{i+1/2} - F_{i-1/2}
unew([1 end]) = 0;                               % Dirichlet homogéneo
end

function C = matrizReaccion(c, h)
% C_ij = int c(x) phi_i phi_j con c interpolado en P1
d = h/12*(c(1:end-2) + 6*c(2:end-1) + c(3:end));  % diagonal
o = h/12*(c(2:end-2) + c(3:end-1));               % C_{i,i+1}
n = numel(d);
C = spdiags([[o;0] d [0;o]], -1:1, n, n);
end

function Vnew = pasoCN(V, M, K, cn, cn1, fn, fn1, h, k)
% Un paso de Crank-Nicolson para M V' + (K + C(t)) V = F(t)
A    = M + k/2*(K + matrizReaccion(cn1, h));
B    = M - k/2*(K + matrizReaccion(cn,  h));
rhs  = B*V(2:end-1) + k/2*(vectorCarga(fn, h) + vectorCarga(fn1, h));
Vnew = zeros(size(V));
Vnew(2:end-1) = A\rhs;                           % sistema tridiagonal
end
```

El bucle del sistema completo es literalmente el algoritmo:

```matlab
[M, K] = matricesFEM(N, hx);              % M y K no cambian: se montan una vez
for n = 1:nt3
    t = (n-1)*ht;
    [unew, a] = pasoUpwind(u, v, hx, ht);                                       % paso 1
    cfl3 = max(cfl3, numeroCFL(a, hx, ht));
    v = pasoCN(v, M, K, alpha*u, alpha*unew, ffun(x,t), ffun(x,t+ht), hx, ht);  % paso 2
    u = unew;
end
```

Es importante no sobrescribir `u` antes de llamar a `pasoCN`, que necesita $c^n$ y $c^{n+1}$. Una observación sobre el enunciado: el dato inicial $u_0=\max(0,(1-x^2)^2)$ tal como está escrito no se anula en la frontera. La intención es claramente $u_0 = \big(\max(0,1-x^2)\big)^2$, un chichón de soporte $[-1,1]$, y es la interpretación usada.

## Resultados

### Validación del transporte

Con $v=(t+1)\max\{0,1-0.1(x-2)^2\}$ la velocidad es $a=0.2(t+1)(2-x)$, positiva y decreciente: la población avanza hacia la derecha y se comprime. Por características se obtiene la solución exacta

$$
u(x,t)=e^{g(t)}\,u_0\big(2-(2-x)\,e^{g(t)}\big),\qquad g(t)=0.1\,(t^2+2t),
$$

con el pico en $x=2-2e^{-g(t)}$ y altura $e^{g(t)}$.

<figure class="figura ancha">
<img src="/img/poblacion-nutriente/p1_perfiles.png" alt="Perfiles numéricos y exactos de la población y velocidad en las caras" loading="lazy">
<figcaption>Perfiles de u en t = 0, 0.5, 1, 1.5 y 2 (color: numérico, trazos: exacto) y velocidad discreta en las caras.</figcaption>
</figure>

| $t$ | Pico numérico | Posición | Pico exacto | Posición exacta |
|---|---:|---:|---:|---:|
| 0 | 1.000 | 0.00 | 1.000 | 0.000 |
| 0.5 | 1.127 | 0.24 | 1.133 | 0.235 |
| 1 | 1.332 | 0.52 | 1.350 | 0.518 |
| 1.5 | 1.647 | 0.82 | 1.690 | 0.817 |
| 2 | 2.125 | 1.11 | 2.226 | 1.101 |

La posición del pico es exacta, pero su altura se queda algo corta por la **difusión numérica** del upwind, que es de orden $h_x$. La masa, $16/15$, se conserva hasta la última cifra.

### Validación de elementos finitos

Con $c\equiv1$, $f=0$ y $v_0=\sin(\pi x)$ en $(0,1)$, la solución exacta es $v=e^{-(\pi^2+1)t}\sin(\pi x)$.

| $h=h_x=h_t$ | Error en $T=0.5$ | Orden |
|---|---:|---:|
| 0.1 | $2.226\cdot10^{-3}$ | |
| 0.05 | $6.114\cdot10^{-4}$ | 1.86 |
| 0.025 | $1.559\cdot10^{-4}$ | 1.97 |
| 0.0125 | $3.917\cdot10^{-5}$ | 1.99 |
| 0.00625 | $9.805\cdot10^{-6}$ | **2.00** |

Al dividir $h$ por dos el error se divide por cuatro. Un error en la matriz de reacción (por ejemplo, olvidar la contribución de los nodos vecinos) rompería este orden, así que la tabla comprueba también esa parte.

### El sistema completo

<figure class="figura ancha">
<img src="/img/poblacion-nutriente/p3_espaciotiempo.png" alt="Mapas espacio-tiempo de la población y del nutriente" loading="lazy">
<figcaption>Mapas espacio-tiempo de u (población) y v (nutriente), con x en horizontal y t en vertical.</figcaption>
</figure>

La dinámica tiene tres fases:

1. **Agregación** ($0\le t\lesssim1$). La población empieza en $x=0$, un máximo local del nutriente, y la velocidad apunta hacia el centro desde ambos lados: su máximo pasa de 0.30 a 0.50 en medio segundo sin moverse de sitio. A la vez, la difusión borra en poco tiempo las oscilaciones cortas del nutriente inicial.
2. **Migración** ($1\lesssim t\le10$). El nutriente se acerca a un perfil casi estacionario fijado por el aporte $f$, que solo es positivo junto a la frontera derecha: crece linealmente desde $x=-2$ hasta su máximo en $x\approx1.27$. Esa pendiente es una velocidad casi uniforme hacia la derecha, y el centro de masas de la población avanza de 0.03 a 0.56 a unas 0.06 unidades por unidad de tiempo.
3. **Concentración** (experimento extra hasta $t=40$). Al llegar al máximo del nutriente, la velocidad vuelve a ser convergente y la población se acumula cada vez más: su máximo pasa de 2.2 en $t=20$ a 18.7 en $t=40$, con la masa todavía igual a 0.32. El modelo continuo tiende a una delta de Dirac. En el discreto, el pico lo limitan la malla y la difusión numérica.

<figure class="figura ancha">
<img src="/img/poblacion-nutriente/p3_perfiles.png" alt="Perfiles de la población y del nutriente en varios instantes" loading="lazy">
<figcaption>Perfiles de la población (izquierda) y del nutriente (derecha) en t = 0, 0.5, 1, 2, 3, 5, 7.5 y 10.</figcaption>
</figure>

## Conclusiones

El upwind se adapta a una velocidad variable decidiendo el lado aguas arriba en cada cara, y resulta conservativo y positivo bajo una condición CFL que el código vigila en cada paso. La reacción se incorpora a los elementos finitos sumando una matriz tridiagonal, sin perder el orden 2 de Crank-Nicolson. Usar la misma malla para los dos métodos y actualizar primero la población convierte un sistema no lineal en una secuencia de problemas lineales, y validar cada pieza con una solución exacta antes de juntarlas es lo que permite fiarse de la simulación final, que no tiene solución conocida.
