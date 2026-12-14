---
layout: ../../layouts/ProjectLayout.astro
slug: scp-metaheuristicas
resumen: Continuación de la práctica de heurísticos. Implementamos tres metaheurísticas para el problema de cubrimiento, calibramos sus parámetros y las comparamos con el mismo presupuesto de CPU. La búsqueda tabú que admite soluciones infactibles penalizadas encuentra soluciones con una estructura parecida a la del óptimo y se queda a un 0.55 % de él.
datos: SCP18 y otras cinco instancias de 500 × 10 000; 10 semillas y 150 s de CPU por ejecución
autoria: trabajo de dos personas. Mi parte, la búsqueda tabú y la VNS; la de mi compañera, el constructivo, la búsqueda local y el GRASP
---

<div class="resultados">

Resultados en SCP18, 10 semillas y 150 s de CPU

- **Búsqueda tabú, variante P**: mejor $z = 381.8860$ (a un **0.55 %** del óptimo 379.7808), media 383.5410.
- Incluso su peor semilla mejora la mejor solución de los otros tres métodos.
- El orden de los métodos se mantiene en las seis instancias: tabú P (1.51 % de media), VNS (2.82 %), GRASP (3.22 %) y tabú F (3.47 %).

</div>

## El problema

Es el mismo **problema de cubrimiento** de la [práctica 1](/proyectos/scp-heuristicos): elegir columnas de coste mínimo que cubran las 500 filas,

$$
\min \sum_{j=1}^{n} c_j x_j \quad\text{s.a.}\quad \sum_{j=1}^{n} a_{ij}x_j \geq 1,\ \ i=1,\dots,m, \qquad x_j\in\{0,1\}.
$$

Allí el mejor voraz quedaba a un 7.37 % del óptimo, y las soluciones voraces tenían muchas columnas pequeñas mientras que el óptimo tiene 50 columnas grandes. Las metaheurísticas buscan escapar de ese tipo de solución equilibrando **intensificación** (profundizar alrededor de lo bueno) y **diversificación** (explorar otras regiones).

## Matemáticas

### Notación y entornos

Una solución es el conjunto de columnas elegidas $S$, con coste $z(S)$. Si $I_j$ son las filas que cubre la columna $j$ y $J_i$ las columnas que cubren la fila $i$, la implementación mantiene de forma incremental:

$$
\nu_i(S) = |S\cap J_i|,\qquad U(S) = \{i : \nu_i(S)=0\},\qquad \kappa_j(S) = |\{i\in I_j : \nu_i(S)=1\}|,\qquad \omega_k(S) = |I_k\cap U(S)| .
$$

Es decir: cuántas veces está cubierta cada fila, qué filas quedan sin cubrir, cuántas filas *críticas* tiene cada columna de la solución (las que solo cubre ella) y cuántas filas sin cubrir cubriría cada columna de fuera. La búsqueda local usa dos entornos:

$$
\mathcal{N}_1(S)=\bigl\{\rho_k\bigl(S\cup\{k\}\bigr):\ k\notin S\bigr\},\qquad
\mathcal{N}_2(S)=\bigl\{\rho\bigl(\gamma(S\setminus\{j\};\{j\})\bigr):\ j\in S\bigr\},
$$

donde $\rho$ elimina redundantes y $\gamma$ repara con el criterio voraz. $\mathcal N_1$ añade una columna y quita las que sobran (cambia varias por una); $\mathcal N_2$ quita una y repara (cambia una por varias).

### Búsqueda tabú

En cada iteración se mueve a la **mejor solución vecina permitida, aunque sea peor** que la actual. Para no volver enseguida al óptimo local, una memoria prohíbe durante $t$ iteraciones deshacer los movimientos recientes, con $t$ sorteado en $[t_{\min},t_{\max}]$. Un movimiento prohibido se admite si mejora la mejor solución factible conocida (criterio de aspiración), y la memoria a largo plazo penaliza los movimientos más repetidos:

$$
\varphi(\mu)=\Delta C(\mu)+\lambda\,\frac{f(\mu)}{f_{\max}}\;\mathbf{1}\!\left[\Delta C(\mu)\ge 0\right].
$$

Implementé dos variantes. La **variante F** solo visita soluciones factibles y usa los entornos $\mathcal N_1\cup\mathcal N_2$. La **variante P** admite soluciones con filas sin cubrir y las penaliza:

$$
C(S)=z(S)+P\,u(S),\qquad P=\theta\,\frac{z_0}{m},
$$

con movimientos de una sola columna cuya variación tiene una expresión cerrada:

$$
\text{quitar } j\in S:\ \ \Delta C=-c_j+P\,\kappa_j(S),\qquad
\text{añadir } k\notin S:\ \ \Delta C=c_k-P\,\omega_k(S).
$$

<div class="caja teorema">

**Por qué la variante P elige columnas distintas.** Si $k$ y $k'$ son candidatas a entrar con $\omega_k>\omega_{k'}$,

$$
\Delta C_k-\Delta C_{k'}=(c_k-c_{k'})-P\,(\omega_k-\omega_{k'})\;\le\;(c_k-c_{k'})-P,
$$

que es negativo en cuanto $c_k-c_{k'}<P$. Con una penalización alta la regla es lexicográfica: primero la columna que cubre **más filas descubiertas** y, a igualdad, la más barata. El criterio voraz por cociente $\omega_k/c_k$ hace lo contrario y favorece columnas muy baratas que cubren pocas filas. Por eso la variante P llega a soluciones con pocas columnas grandes, como el óptimo.

</div>

Como los movimientos de una columna son débiles, cada $W=1000$ iteraciones la mejor solución factible de la ventana se mejora con una búsqueda local de entorno variable (VND), sin alterar la trayectoria tabú.

### Búsqueda en entorno variable (VNS)

Un óptimo local respecto a un entorno no tiene por qué serlo respecto a otro. La VNS general alterna una **perturbación** aleatoria de tamaño creciente con una búsqueda local:

$$
\Omega_k(S)=\rho\bigl(\gamma(S\setminus D;\,D)\bigr),\qquad D\sim\mathcal{U}\{D\subseteq S:\ |D|=k\},
$$

es decir, quitar $k$ columnas al azar, reparar sin dejarlas volver y limpiar redundantes. Si la búsqueda local posterior mejora la solución, se acepta y se vuelve a $k=1$; si no, se prueba con $k+1$ hasta $k_{\max}=5$.

## Implementación

Todo está en C, con un módulo común (lectura, estructuras incrementales, constructivo, búsqueda local) y un ejecutable por método. Evaluar un movimiento de la variante P no requiere construir ningún vecino: basta una pasada por las columnas usando $\kappa$ y $\omega$, que se actualizan solo para las columnas de las filas que cambian de estado.

<div class="code-file">tabu/implementacion.c (variante P, fragmento)</div>

```c
/* --- Quitar una columna j de la solucion --- */
for (k = 0; k < b->nsol; k++) {
    int j = b->sol[k], tabu, asp;
    double dC, valor;
    tabu = (M->hasta_salir[j] >= it);            /* entro hace poco */
    dC = -d->c[j] + pen * b->ncrit[j];           /* ahorra c_j, deja sin cubrir sus filas criticas */
    asp = (b->nunc + b->ncrit[j] == 0 && b->z - d->c[j] < zmejor - EPS);
    if (tabu && !asp) continue;                  /* tabu sin aspiracion */
    valor = valor_movimiento(M, dC, M->frec_sal[j]);   /* + memoria a largo plazo */
    if (valor < vmej) { vmej = valor; mejor = j; tipo = 2; tabu_mejor = tabu; }
}

/* --- Anadir una columna k que cubra alguna fila sin cubrir --- */
if (b->nunc > 0) {
    for (k = 0; k < d->n; k++) {
        int tabu, asp;
        double dC, valor;
        if (b->en_sol[k] || unc[k] == 0) continue;
        tabu = (M->hasta_entrar[k] >= it);       /* salio hace poco */
        dC = d->c[k] - pen * unc[k];             /* cuesta c_k pero cubre unc[k] filas */
        /* ... misma aspiracion y memoria ... */
    }
}
```

Para comparar con justicia, todos los métodos paran por **tiempo de CPU**, usan las mismas 10 semillas y la misma solución inicial para cada semilla, y se ejecutaron en el mismo ordenador. La calibración (60 s por ejecución) la hicimos de forma secuencial, parámetro a parámetro, con scripts de bash y Python que cada uno podía lanzar desde su ordenador. Los óptimos de referencia se calcularon con el resolvedor entero HiGHS.

| Parámetro | Tabú F | Tabú P | VNS |
|---|---|---|---|
| Movimientos | $\mathcal N_1\cup\mathcal N_2$ | añadir o quitar una columna | perturbación $\Omega_k$, $k=1,\dots,5$ |
| Duración tabú | $[30,80]$ | $[30,80]$ | |
| Memoria a largo plazo $\lambda$ | 0.1 | 0.5 | |
| Penalización $\theta$ | | 50 ($P\approx40$) | |
| Búsqueda local | | VND cada 1000 iteraciones | VND $\mathcal N_1\to\mathcal N_2$, mejor mejora |

## Resultados

| Método | Mejor $z$ | $z$ media | Desv. | Distancia media | Columnas |
|---|---:|---:|---:|---:|---:|
| Tabú F | 392.1194 | 392.8434 | 0.50 | 3.44 % | 127–136 |
| **Tabú P** | **381.8860** | **383.5410** | 1.06 | **0.99 %** | **56–69** |
| VNS | 389.7191 | 390.7201 | 0.47 | 2.88 % | 122–131 |
| GRASP | 391.4676 | 392.2873 | 0.53 | 3.29 % | 126–133 |

Como referencia, el mejor voraz con eliminación de redundantes daba 407.7816 y la búsqueda local determinista, 397.5325.

<figure class="figura">
<img src="/img/scp-metaheuristicas/comparacion_semillas.png" alt="Mejor solución de cada semilla para los cuatro métodos" loading="lazy">
<figcaption>Mejor solución de cada semilla con 150 s de CPU. Cada punto es una semilla y el trazo horizontal es la media del método.</figcaption>
</figure>

<figure class="figura">
<img src="/img/scp-metaheuristicas/comparacion_convergencia.png" alt="Evolución de la mejor z media a lo largo del tiempo de CPU" loading="lazy">
<figcaption>Mejor z media de las 10 semillas en cada instante. La VNS va por delante el primer segundo; entre los 5 y los 10 s la tabú P adelanta a todas y es la que más mejora después de los 60 s.</figcaption>
</figure>

La explicación está en la **estructura** de las soluciones. El óptimo tiene 50 columnas que cubren de media 16.9 filas cada una. GRASP, VNS y tabú F mejoran la solución inicial pero conservan su estructura: unas 130 columnas que cubren entre 6 y 7 filas. La tabú P, en las diez semillas, llega a soluciones de 56 a 69 columnas que cubren entre 12.0 y 14.8 filas, mucho más cerca del óptimo.

<figure class="figura">
<img src="/img/scp-metaheuristicas/estructura_soluciones.png" alt="Coste de las soluciones frente al número medio de filas que cubren sus columnas" loading="lazy">
<figcaption>Coste frente al número medio de filas cubiertas por columna. La tabú P es la única que se desplaza hacia la estructura del óptimo.</figcaption>
</figure>

En otras cinco instancias del mismo tipo el orden se mantiene en todas:

| Instancia | Óptimo | Tabú F | Tabú P | VNS | GRASP | Búsqueda local |
|---|---:|---:|---:|---:|---:|---:|
| SCP04 | 344.5675 | 3.33 % | **1.31 %** | 2.74 % | 3.16 % | 3.74 % |
| SCP05 | 347.3748 | 3.29 % | **1.19 %** | 2.65 % | 2.77 % | 3.88 % |
| SCP12 | 359.2725 | 3.62 % | **1.71 %** | 2.88 % | 3.35 % | 4.69 % |
| SCP18 | 379.7808 | 3.44 % | **0.99 %** | 2.88 % | 3.29 % | 4.67 % |
| SCP19 | 359.4288 | 3.35 % | **1.51 %** | 2.71 % | 3.07 % | 4.56 % |
| SCP23 | 363.8613 | 3.79 % | **2.34 %** | 3.08 % | 3.64 % | 4.48 % |
| Media | | 3.47 % | **1.51 %** | 2.82 % | 3.22 % | 4.34 % |

Distancia media al óptimo con 10 semillas y 150 s de CPU.

## Conclusiones

Lo que distingue a la variante P no es solo que admita soluciones infactibles, sino el **criterio con el que entran las columnas**: con una penalización alta prioriza cubrir muchas filas a la vez, justo lo que el criterio por cociente no hace. Sus iteraciones son además muy baratas, así que en el mismo tiempo explora muchas más soluciones. A cambio es la menos estable entre semillas, aunque todas terminan mejor que el resto de métodos.

Las limitaciones están claras: la calibración fue secuencial y con un presupuesto limitado, y las seis instancias son muy parecidas entre sí. Como mejoras, un reinicio de la variante P cuando se estanca y criterios de construcción y reparación que prioricen la cobertura en GRASP y VNS.
