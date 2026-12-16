---
layout: ../../layouts/ProjectLayout.astro
slug: grokking-transformer
resumen: Entreno desde cero un transformer pequeño para que sume módulo 113 y después lo abro para leer el algoritmo que ha aprendido. Reproduzco el grokking, un aprendizaje en dos tiempos en el que la red memoriza los datos enseguida y solo generaliza miles de épocas después, y demuestro con la transformada de Fourier discreta que la red suma girando números sobre círculos y eligiendo la respuesta con una suma de cosenos. Lo compruebo con ablaciones y con medidas de progreso que anticipan la generalización.
datos: Los 12 769 pares (a, b) con a y b entre 0 y 112, el 30 % para entrenar y el 70 % para test. Código propio en PyTorch. El diseño del experimento sigue a Nanda et al. (2023).
---

<div class="resultados">

Resultados

- **Grokking**: el modelo acierta el 100 % de los pares de entrenamiento en la época 150, cuando en test solo acierta el 1.6 %, y no supera el 99 % en test hasta la época 6 700. Sin decaimiento de pesos no generaliza nunca.
- **El algoritmo**: la red usa solo 3 de las 56 frecuencias posibles ($k = 1, 8, 21$) y sus logits son $\sum_k \alpha_k\cos\big(\tfrac{2\pi k}{113}(a+b-c)\big)$, una fórmula que explica el **98.8 %** de su varianza. Esa fórmula sola, sin la red, acierta el **100 %** de los pares.
- **Ablaciones**: con el embedding reducido a 7 de sus 113 direcciones de Fourier (las frecuencias clave) el modelo sigue acertando el **100 %**. Sin ellas cae al **0.9 %**.

</div>

## El problema

Los modelos de lenguaje son cajas negras: sabemos medir lo que hacen, pero no cómo lo hacen. La **interpretabilidad mecanicista** intenta leer el algoritmo directamente de los pesos, como quien hace ingeniería inversa de un programa compilado. En una red grande es casi imposible llegar al final, pero hay problemas pequeños en los que la respuesta se puede encontrar y comprobar con exactitud. La suma modular es el más conocido.

En 2022, Power et al. observaron algo extraño al entrenar transformers pequeños con aritmética modular: la red memoriza los ejemplos de entrenamiento en pocas épocas, pasa miles de épocas sin acertar casi nada fuera de ellos y, de repente, generaliza. Lo llamaron **grokking**. Un año después, Nanda et al. abrieron una de estas redes y encontraron que suma con transformadas de Fourier e identidades trigonométricas. Este proyecto reproduce ese estudio con una implementación propia, escribe las matemáticas completas y lo comprueba todo con experimentos.

| Elemento | Valor |
|---|---|
| Tarea | dado «a b =», predecir $a+b \bmod 113$ |
| Datos | los $113^2 =$ 12 769 pares, 3 831 (30 %) para entrenar y 8 938 para test |
| Modelo | un bloque transformer sin LayerNorm: 4 cabezas de atención, 512 neuronas ReLU, 226 688 parámetros |
| Entrenamiento | AdamW con todo el lote, tasa $10^{-3}$, decaimiento de pesos $\lambda = 1$, 15 000 épocas en CPU |

<figure class="figura ancha">
<img src="/img/grokking-transformer/es/fig01_grokking.png" alt="Precisión y pérdida en entrenamiento y en test a lo largo de 15 000 épocas" loading="lazy">
<figcaption>Grokking. En entrenamiento la red acierta todo en la época 150. En test, la pérdida sube mientras memoriza y la precisión no pasa del 99 % hasta la época 6 700.</figcaption>
</figure>

## Matemáticas

### Fourier en el grupo cíclico

Los números módulo $p = 113$ forman un grupo cíclico, $\mathbb Z_p$, y las coordenadas naturales para estudiar funciones sobre él son las de Fourier. Con $w_k = 2\pi k/p$, las funciones

$$
f_0(x)=\tfrac{1}{\sqrt p},\qquad c_k(x)=\sqrt{\tfrac{2}{p}}\cos(w_k x),\qquad s_k(x)=\sqrt{\tfrac{2}{p}}\sin(w_k x),\qquad k=1,\dots,56,
$$

forman una base ortonormal de $\mathbb R^{113}$. Cualquier función de los números, por ejemplo el vector que la red asigna a cada número (su *embedding*), se puede escribir en esta base, y la **norma en la frecuencia** $k$ mide cuánto pesa esa frecuencia. Para funciones de dos números, $g(a,b)$, se usan los productos $u(a)\,v(b)$ de funciones de la base.

La clave está en las fórmulas del ángulo suma:

$$
\cos\big(w_k(a+b)\big)=\cos(w_k a)\cos(w_k b)-\sin(w_k a)\sin(w_k b).
$$

Una función de $a+b$ con frecuencia $k$ es una combinación de **productos** de funciones de $a$ y de $b$ de esa misma frecuencia. Una capa lineal no puede multiplicar. La red necesita para ello su no linealidad, las neuronas ReLU.

### El algoritmo: girar, multiplicar y leer

El algoritmo que he encontrado en la red tiene tres pasos. Sea $\mathcal K$ el conjunto de frecuencias clave.

**1. Representar en círculos.** El embedding de un número es, salvo una constante, una suma de rotaciones: $W_E[a]\approx e_0+\sum_{k\in\mathcal K}\big(u_k\cos(w_k a)+v_k\sin(w_k a)\big)$. En el plano de cada frecuencia, los 113 números quedan sobre un círculo, con $a$ en el ángulo $w_k a$: un reloj.

**2. Multiplicar con las neuronas.** La atención mezcla las representaciones de $a$ y de $b$, de modo que la entrada de una neurona de frecuencia $k$ es aproximadamente $P\cos(w_k a+\varphi)+Q\cos(w_k b+\psi)$. La ReLU no es un producto, pero su parte cuadrática sí contiene el término cruzado, y

$$
2\cos(w_k a+\varphi)\cos(w_k b+\psi)=\cos\big(w_k(a+b)+\varphi+\psi\big)+\cos\big(w_k(a-b)+\varphi-\psi\big).
$$

Cada neurona lleva así una componente $\cos(w_k(a+b)+\theta)$, con una fase propia.

**3. Leer con cosenos.** La última capa combina las fases de cada grupo de neuronas y produce

$$
\operatorname{logit}(c\mid a,b)\approx\sum_{k\in\mathcal K}\alpha_k\cos\big(w_k(a+b-c)\big).
$$

### Por qué siempre acierta y por qué usa varias frecuencias

**Proposición.** Si $p$ es primo y todos los $\alpha_k>0$, los logits anteriores son máximos exactamente en $c=a+b \bmod p$.

*Demostración.* Con $t=a+b-c$ y $S(t)=\sum_k\alpha_k\cos(w_k t)$, se tiene $S(0)-S(t)=2\sum_k\alpha_k\sin^2(\pi k t/p)$. Cada sumando se anula solo si $p$ divide a $kt$, y como $p$ es primo y $0<k<p$, solo si $p$ divide a $t$. $\square$

Una sola frecuencia bastaría para acertar, pero no para acertar con **margen**, que es lo que reduce la pérdida. Con una frecuencia, la respuesta correcta solo supera a la siguiente en $2\alpha\sin^2(\pi/p)$, un 0.15 % de la escala $\alpha$. Cada coseno «casi se confunde» con respuestas erróneas distintas (las $t$ con $kt\equiv\pm1,\pm2,\dots$), así que al sumar varias frecuencias los errores no coinciden y el margen crece: con las 3 frecuencias y los $\alpha_k$ de la red, el margen es el 23.5 % de $\sum_k\alpha_k$. Como el decaimiento de pesos penaliza los pesos grandes, a la red le compensa repartir la salida entre varias frecuencias.

Se ve en la red entrenada. Con los $\alpha_k$ ajustados y solo la frecuencia más fuerte, la fórmula sigue acertando todos los pares, pero con un margen mínimo de 0.06 y una pérdida de 2.02. Cada frecuencia que se añade multiplica el margen:

| Frecuencias | Acierto | Margen mínimo | Pérdida |
|---|---:|---:|---:|
| 1 | 100 % | 0.06 | 2.02 |
| 1 y 21 | 100 % | 4.15 | 0.032 |
| 1, 21 y 8 | 100 % | 18.48 | $4.4\times10^{-8}$ |

### Medidas de progreso

Conocer el algoritmo permite medir cuánto de él ha construido la red en cada momento, aunque la precisión en test todavía no lo refleje. Con las frecuencias clave del modelo final:

- **Pérdida restringida**: la pérdida en todos los pares cuando en las neuronas se deja solo su media y sus componentes $\cos(w_k(a+b))$ y $\sin(w_k(a+b))$. Es baja cuando el circuito de Fourier resuelve el problema por sí solo.
- **Pérdida excluida**: la pérdida en entrenamiento cuando se quitan de los logits esas mismas componentes. Sube cuando la red deja de apoyarse en la memoria y pasa a depender del circuito.
- **Concentración**: el coeficiente de Gini de las 56 normas de Fourier del embedding y de la matriz que lleva las neuronas a los logits.

## Implementación

Todo el código es mío, en PyTorch, con las operaciones escritas como contracciones de tensores para poder leer y sustituir cualquier activación. Como hay una sola capa y la respuesta se lee en la última posición, no hace falta calcular las consultas, la atención ni el MLP en las dos primeras: el resultado es idéntico (un test lo compara con un transformer de libro) y el entrenamiento, tres veces más rápido.

<div class="code-file">src/grokking/model.py (fragmento)</div>

```python
q = torch.einsum("bd,hde->bhe", x[:, -1], self.W_Q)  # solo la consulta del token "="
k = torch.einsum("bpd,hde->bhpe", x, self.W_K)
v = torch.einsum("bpd,hde->bhpe", x, self.W_V)
scores = torch.einsum("bhe,bhke->bhk", q, k) / math.sqrt(cfg.d_head)
pattern = tap("attn_pattern", torch.softmax(scores, dim=-1))  # atención desde "="
z = torch.einsum("bhk,bhke->bhe", pattern, v)
head_out = tap("head_out", torch.einsum("bhe,hed->bhd", z, self.W_O))
x = tap("resid_mid", x[:, -1] + head_out.sum(dim=1))

pre = tap("mlp_pre", x @ self.W_in + self.b_in)
post = tap("mlp_post", torch.relu(pre))  # las 512 neuronas
x = tap("resid_post", x + post @ self.W_out + self.b_out)
return tap("logits", x @ self.W_U)
```

Cada `tap` guarda la activación y permite cambiarla, que es como se hacen las ablaciones. El análisis trabaja siempre sobre los 12 769 pares a la vez. Por ejemplo, el ajuste de los logits es una proyección, porque las funciones $\cos(w_k(a+b-c))$ son ortogonales entre sí:

<div class="code-file">src/grokking/interp.py (fragmento)</div>

```python
def fit_logits(logits, freqs):
    p = logits.shape[1]
    L = logits.double()
    L = L - L.mean(dim=1, keepdim=True)  # el softmax ignora una constante por fila
    total = float((L**2).sum())
    alpha, fve = [], []
    for k in freqs:
        v = cos_abc(p, k)  # cos(w_k (a + b - c)) en toda la rejilla
        a_k = float((L * v).sum() / (v**2).sum())
        alpha.append(a_k)
        fve.append(a_k**2 * float((v**2).sum()) / total)
    return LogitFit(freqs, alpha, float(sum(fve)), fve)
```

Dos detalles importan. La entropía cruzada se calcula en doble precisión: cuando la pérdida de entrenamiento baja de $10^{-7}$, el `log_softmax` en precisión simple redondea a cero muchas pérdidas y aparecen picos espurios. Y la suite de tests comprueba cada herramienta de análisis sobre estructuras de Fourier plantadas a mano, con respuesta conocida, antes de usarla con la red.

## Resultados

### El embedding: pocas frecuencias y números en círculos

Al principio, las 56 frecuencias pesan lo mismo en el embedding. Al final, 3 de ellas concentran el 94.3 % de su norma al cuadrado: la red ha descubierto por su cuenta que le basta con representar cada número por unos pocos ángulos.

<figure class="figura ancha">
<img src="/img/grokking-transformer/es/fig03_spectrum.png" alt="Norma del embedding en cada una de las 56 frecuencias al final y durante el entrenamiento" loading="lazy">
<figcaption>Norma del embedding en cada frecuencia, al final del entrenamiento y a lo largo de él. Las frecuencias clave aparecen mucho antes de que la red generalice.</figcaption>
</figure>

<figure class="figura ancha">
<img src="/img/grokking-transformer/es/fig04_circles.png" alt="Los 113 números proyectados en el plano de cada frecuencia clave forman círculos" loading="lazy">
<figcaption>Los embeddings de 0 a 112 proyectados en el plano de cada frecuencia clave. Pasar de un número al siguiente es girar k/113 de vuelta.</figcaption>
</figure>

### Las neuronas y la atención

De las 512 neuronas, 411 se agrupan por frecuencia: más del 85 % de la variación de cada una se explica con términos de una sola frecuencia clave. El patrón de activación sobre los 12 769 pares lo deja a la vista.

<figure class="figura ancha">
<img src="/img/grokking-transformer/es/fig05_neurons.png" alt="Activación de cuatro neuronas sobre todos los pares y tamaño de cada grupo de frecuencia" loading="lazy">
<figcaption>Activación de una neurona de cada grupo sobre todas las entradas (a, b), y número de neuronas de cada frecuencia.</figcaption>
</figure>

La atención también se puede leer. La consulta sale siempre del mismo token, «=», así que la puntuación que una cabeza da a una posición depende solo del número que hay en ella (más una constante por posición). Esa puntuación es casi un coseno de una frecuencia clave: $k = 1$ en las cabezas 0 y 2 y $k = 8$ en las 1 y 3, que explica entre el 75 % y el 92 % de su varianza. De media, cada cabeza reparte su atención a partes iguales entre $a$ y $b$ y casi ignora «=» (un 0.2 %), así que lo que entrega es una mezcla de los dos números ponderada por un coseno de cada uno: el material que las neuronas multiplican después. Las cuatro cabezas hacen falta: sin cualquiera de ellas el modelo baja a entre el 44 % y el 61 % de acierto.

<figure class="figura ancha">
<img src="/img/grokking-transformer/es/fig06_attention.png" alt="Puntuación de atención de cada cabeza a cada número, ordenada por el ángulo de su frecuencia" loading="lazy">
<figcaption>Puntuación que cada cabeza da, desde «=», a cada número, con los números ordenados por su ángulo en la frecuencia de la cabeza, y el coseno que mejor se ajusta.</figcaption>
</figure>

### Los logits: una suma de cosenos

| $k$ | Neuronas | $\alpha_k$ | Varianza de los logits explicada |
|---:|---:|---:|---:|
| 1 | 91 | 36.37 | 56.2 % |
| 8 | 156 | 14.08 | 8.4 % |
| 21 | 164 | 28.33 | 34.1 % |

Las 3 frecuencias explican juntas el 98.8 % de la varianza de los logits, y un ajuste con las 56 frecuencias explica lo mismo: la red no usa ninguna otra. La fórmula sola, con esos 3 números y sin la red, acierta el 100 % de los pares.

<figure class="figura ancha">
<img src="/img/grokking-transformer/es/fig07_logits.png" alt="Logits de la red para un par frente a la fórmula de cosenos y la contribución de cada frecuencia" loading="lazy">
<figcaption>Logits de la red para a = 37 y b = 91 frente a la fórmula, y la aportación de cada frecuencia: todas valen su máximo en la respuesta correcta, 15, y en el resto se contradicen y se cancelan.</figcaption>
</figure>

### Ablaciones

Si la explicación es correcta, quitar las frecuencias clave debe destruir el modelo y quedarse solo con ellas no debe estropearlo. Es lo que ocurre:

<figure class="figura ancha">
<img src="/img/grokking-transformer/es/fig08_ablations.png" alt="Precisión y pérdida del modelo tras cada ablación" loading="lazy">
<figcaption>Ablaciones del modelo final, evaluadas en los 12 769 pares. En azul, las intervenciones que conservan las frecuencias clave, y en naranja, las que las quitan.</figcaption>
</figure>

Con el embedding reducido a la constante y a las 3 frecuencias clave (7 de sus 113 direcciones) el modelo sigue acertando el 100 % de los pares. Sin ellas acierta el 0.9 %, lo mismo que al azar (1 de cada 113). A la salida pasa igual: si en las neuronas solo se deja su media y su parte $\cos/\sin(w_k(a+b))$ en las frecuencias clave, el modelo sigue en el 100 %, y si esa parte se quita de los logits cae al 3.3 %. Las 101 neuronas que no tienen frecuencia se pueden anular sin perder acierto. Anular un grupo de frecuencia deja entre el 71 % y el 93 %, porque las frecuencias se reparten el trabajo.

### Qué pasa durante el grokking

Las medidas de progreso dividen el entrenamiento en tres fases:

1. **Memorización** (hasta la época 1 200): la red acierta todo el entrenamiento desde la época 150 y su pérdida sigue bajando, la de test sube y la pérdida excluida baja con la de entrenamiento. La red se aprende los datos sin el circuito.
2. **Formación del circuito** (hasta la 6 600): la precisión en test apenas se mueve, pero la pérdida restringida baja, la excluida sube y el espectro se concentra. El algoritmo general se construye al lado de la tabla memorizada.
3. **Limpieza** (hasta la 7 600): el decaimiento de pesos elimina la memoria, que solo metía ruido en test. La pérdida en test cae varios órdenes de magnitud y la suma de los pesos al cuadrado baja de 3 629 a 876.

<figure class="figura ancha">
<img src="/img/grokking-transformer/es/fig09_progress.png" alt="Pérdidas restringida y excluida, concentración del espectro y norma de los pesos durante el entrenamiento" loading="lazy">
<figcaption>Medidas de progreso a lo largo del entrenamiento. Las bandas grises marcan la memorización y la limpieza.</figcaption>
</figure>

El salto de la precisión en test es, por tanto, el final visible de un proceso gradual.

### Decaimiento de pesos, cantidad de datos y semillas

Sin decaimiento de pesos ($\lambda = 0$) el modelo memoriza igual de rápido pero no generaliza: en 10 000 épocas no pasa del 3.1 % en test. Con $\lambda = 0.3$ sigue en el 11.9 % a las 15 000 épocas. Con $\lambda = 1$ llega al 99.5 % en la época 6 800 y con $\lambda = 3$, en la 1 400. Es lo que predice la explicación: el decaimiento de pesos hace que la solución memorizada, que necesita pesos más grandes, deje de compensar. Los datos actúan al revés: con el 20 % de los pares la red no generaliza en 15 000 épocas, con el 30 % tarda 6 800 y a partir del 40 % la meseta casi desaparece (1 150 épocas con el 40 % y 650 con el 70 %), porque memorizar más ejemplos sale más caro que aprender el algoritmo.

<figure class="figura ancha">
<img src="/img/grokking-transformer/es/fig02_sweeps.png" alt="Precisión en test con distintos decaimientos de pesos y épocas hasta generalizar según la fracción de datos" loading="lazy">
<figcaption>Izquierda: precisión en test con distintos decaimientos de pesos (cada entrenamiento se detiene al llegar al 99.5 %). Derecha: épocas hasta el 99.5 % en test según la fracción de pares de entrenamiento.</figcaption>
</figure>

Con otras dos semillas (otra inicialización y otra partición de los datos) la red llega al mismo algoritmo con otras frecuencias: 1, 30, 32, 41 y 47 en una, y 3, 27, 52 y 53 en la otra. La fórmula de cosenos explica el 92 % y el 91 % de sus logits (estos entrenamientos se detienen en cuanto aciertan todo el test, antes de la limpieza). Qué frecuencias elige es arbitrario: multiplicar por $k$ es una simetría de $\mathbb Z_{113}$ y ninguna frecuencia es mejor que otra. También cambia cuándo generaliza: en la época 4 400 con una semilla y en la 10 500 con la otra.

<figure class="figura ancha">
<img src="/img/grokking-transformer/es/fig10_seeds.png" alt="Espectro del embedding con tres semillas distintas" loading="lazy">
<figcaption>Norma del embedding en cada frecuencia con tres semillas. Cambian las frecuencias, no el algoritmo.</figcaption>
</figure>

## Conclusiones

En un problema lo bastante pequeño para comprobarlo todo, la interpretabilidad mecanicista cumple lo que promete: un algoritmo leído de los pesos, ablaciones que lo confirman causalmente y medidas que siguen su formación antes de que se note en las métricas habituales. También explica el grokking en este caso: la red encuentra primero la solución más fácil de alcanzar, una tabla memorizada, y el decaimiento de pesos la empuja después hacia la que consigue el mismo margen con pesos más pequeños, que es el algoritmo general. El límite también está claro: es un problema de juguete con respuesta conocida, y no es evidente cómo escalar el método a redes cuyos algoritmos no sabemos adivinar. Ni siquiera el algoritmo es universal: con otras variantes de la arquitectura aparece uno distinto («pizza» en lugar de «reloj», Zhong et al., 2023).
