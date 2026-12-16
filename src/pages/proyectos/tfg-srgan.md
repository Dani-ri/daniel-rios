---
layout: ../../layouts/ProjectLayout.astro
slug: tfg-srgan
resumen: En el trabajo de fin de grado estudié las matemáticas que hay detrás de las redes neuronales y de las redes generativas antagónicas (GANs), y las usé para entrenar una SRGAN, una red que recibe una foto pequeña y devuelve otra con cuatro veces más resolución en cada dirección. Son dieciséis veces más píxeles, y el objetivo es que el resultado parezca una fotografía real y no una ampliación borrosa.
datos: DIV2K, 800 imágenes de entrenamiento en alta resolución
tutores: Hristo Inouzhe Valdés y José Luis Torrecilla Noguerales
---

<div class="resultados">

Resultados

- Un generador que amplía las imágenes **×4 en cada dimensión (×16 píxeles)**, con 16 bloques residuales y dos capas de sub-píxel, entrenado contra un discriminador de 8 capas convolucionales.
- Entrenamiento en dos fases, 100 épocas solo con el error cuadrático medio y 2000 épocas adversativas, en unas **11 horas** en un servidor externo.
- A simple vista las reconstrucciones tienen texturas realistas; con zoom aparecen fallos en las texturas más finas, que se explican por un conjunto de entrenamiento pequeño (800 imágenes, frente a 350 000 en el artículo original).

</div>

## El problema

La **superresolución** consiste en obtener una imagen de alta resolución (HR) a partir de su versión de baja resolución (LR). Con factores grandes, a partir de $\times4$, es un problema mal planteado: muchas imágenes HR distintas dan la misma imagen LR, y hay que inventar el detalle que falta.

Los métodos clásicos eligen la reconstrucción que minimiza el **error cuadrático medio** píxel a píxel, o lo que es lo mismo, la que maximiza la relación señal-ruido de pico,

$$
\mathrm{PSNR}(I,I')=10\log_{10}\frac{\mathrm{MAX}_p^2}{\mathrm{ECM}(I,I')},\qquad \mathrm{MAX}_p=2^B-1 .
$$

El problema es que el ECM premia **promediar** todas las soluciones posibles, y la media de muchas texturas nítidas es una mancha borrosa. El resultado tiene buen PSNR pero no parece una foto. La idea de la SRGAN (Ledig et al., 2017) es cambiar el criterio: en lugar de pedir que cada píxel se parezca al original, pedir que la imagen sea **indistinguible de una foto real** para otra red entrenada para detectarlo.

## Matemáticas

La memoria construye la teoría desde el principio: qué significa aprender, cómo es una red neuronal, cómo se entrena y por qué una GAN debería funcionar. Tiene tres capítulos y tres apéndices:

| Parte | Contenido |
|---|---|
| Capítulo 1, redes neuronales | aprendizaje supervisado como minimización del riesgo empírico, perceptrón multicapa, funciones de activación, descenso de gradiente estocástico, teorema de aproximación universal y redes convolucionales |
| Capítulo 2, GANs | el juego minimax, el algoritmo de entrenamiento, el discriminador óptimo y su unicidad, las divergencias de Kullback-Leibler y Jensen-Shannon y el teorema del óptimo global |
| Capítulo 3, experimento | arquitectura de la SRGAN, funciones de pérdida, entrenamiento y resultados |
| Apéndices | el algoritmo de retropropagación, las demostraciones de las proposiciones del capítulo 2 y más resultados |

### Por qué una red neuronal puede aprender casi cualquier cosa

Una red con una capa oculta de $k$ neuronas calcula funciones de la forma $f(x)=\sum_{j=1}^k\alpha_j\,\sigma(w_j\cdot x+b_j)$.

<div class="caja teorema">

**Teorema de aproximación universal (Leshno et al., 1993).** Sea $\sigma$ localmente acotada y cuyo conjunto de discontinuidades tenga clausura de medida nula. Entonces el conjunto

$$
\Sigma_n=\operatorname{span}\{\sigma(w\cdot x+b):\ w\in\mathbb R^n,\ b\in\mathbb R\}
$$

es denso en $\mathcal C(\mathbb R^n)$, con la convergencia uniforme sobre compactos, **si y solo si $\sigma$ no es un polinomio**.

</div>

Es la garantía de que existen redes capaces de representar tanto el generador como el discriminador; encontrarlas es el trabajo del entrenamiento.

### El juego de la GAN

Un **generador** $G$ transforma ruido $Z\sim\gamma$ en muestras con distribución $Q=\gamma\circ G^{-1}$, y un **discriminador** $D:\mathbb R^n\to[0,1]$ estima la probabilidad de que una muestra sea real. Juegan un juego minimax con la función

$$
\min_G\max_D\ V(D,G)=\mathbb E_{X\sim P}\big[\log D(X)\big]+\mathbb E_{Z\sim\gamma}\big[\log\big(1-D(G(Z))\big)\big].
$$

<div class="caja teorema">

**Discriminador óptimo.** Para un generador fijo con densidad $q$, el máximo de $V(\cdot,G)$ se alcanza en

$$
D^*_G(x)=\frac{p(x)}{p(x)+q(x)},
$$

y es único si $q>0$ en casi todo punto.

**Óptimo del juego (Goodfellow et al., 2014).** Sustituyendo $D^*_G$,

$$
C(G)=\max_D V(D,G)=-\log 4+2\,D_{JS}(P\,\Vert\,Q),
$$

y como la divergencia de Jensen-Shannon es no negativa y solo se anula cuando las dos distribuciones coinciden, el mínimo $-\log4$ se alcanza **si y solo si $Q=P$**. En ese equilibrio, $D^*\equiv\tfrac12$: el mejor discriminador no puede hacer nada mejor que tirar una moneda.

</div>

### Cómo se entrena una GAN

La distribución $P$ de los datos no se conoce, así que las esperanzas de $V(D,G)$ se aproximan con medias sobre minilotes. Con eso, el entrenamiento alterna pasos de los dos jugadores:

<div class="caja">

**Algoritmo 1 (Goodfellow et al., 2014).** En cada iteración del entrenamiento:

1. Durante $k$ pasos, tomar $m$ muestras de ruido $z^{(i)}\sim\gamma$ y $m$ datos reales $x^{(i)}$, y actualizar el discriminador **ascendiendo** su gradiente estocástico
   $$
   \nabla_{\theta_D}\frac1m\sum_{i=1}^m\Big[\log D\big(x^{(i)}\big)+\log\Big(1-D\big(G(z^{(i)})\big)\Big)\Big].
   $$
2. Tomar otras $m$ muestras de ruido y actualizar el generador **descendiendo**
   $$
   \nabla_{\theta_G}\frac1m\sum_{i=1}^m\log\Big(1-D\big(G(z^{(i)})\big)\Big).
   $$

</div>

Es decir: se entrena el discriminador con el generador fijo y después se mueve el generador contra ese discriminador. Hay un detalle práctico importante. Al principio el discriminador rechaza con facilidad las muestras generadas y el término $\log(1-D(G(z)))$ se **satura**: su gradiente es casi nulo y el generador no aprende. Por eso, en la práctica, el generador maximiza $\mathbb E_{Z\sim\gamma}[\log D(G(Z))]$ en lugar de minimizar $\mathbb E_{Z\sim\gamma}[\log(1-D(G(Z)))]$. No cambia los resultados teóricos, pero da gradientes útiles desde el primer momento, y es la forma que tiene la pérdida adversativa de la SRGAN.

### La SRGAN

En superresolución el generador no recibe ruido sino la imagen LR, y devuelve $I^{SR}=G(I^{LR})$ con dimensiones $rW\times rH\times C$.

| Pieza | Arquitectura |
|---|---|
| Generador | convolución inicial, **16 bloques residuales** (convolución, normalización por lotes, PReLU, convolución, normalización y conexión de salto $F_{out}=F_{in}+H_2$), y dos capas de **sub-píxel** que duplican la resolución cada una |
| Discriminador | **8 capas convolucionales** $3\times3$ con LeakyReLU, siete con normalización por lotes, y dos capas densas (1024 neuronas y una salida sigmoide) |
| Red de características | **VGG19** preentrenada, de la que se toman los mapas de características $\phi_{k,l}$ |

La clave es la **pérdida perceptiva** del generador, que combina tres términos:

$$
L_G=\underbrace{L_{\mathrm{ECM}}(I^{SR},I^{HR})}_{\text{contenido}}+2\cdot10^{-6}\,\underbrace{L_{\phi_{k,l}}(I^{SR},I^{HR})}_{\text{características VGG}}+10^{-3}\,\underbrace{\Big(-\tfrac1N\textstyle\sum_i\log D\big(G(I^{LR}_i)\big)\Big)}_{\text{adversativa}} .
$$

El término VGG compara lo que "ve" una red de clasificación (bordes, texturas, formas) en lugar de los píxeles, y el adversativo empuja las imágenes hacia la variedad de las fotos reales. Si $\phi_{k,l}$ es el mapa de características de la capa $l$ del bloque $k$ de la VGG19, con $c_{k,l}$ canales de tamaño $W_{k,l}\times H_{k,l}$,

$$
L_{\phi_{k,l}}(I^{SR},I^{HR})=\frac{1}{c_{k,l}\,N\,W_{k,l}H_{k,l}}\sum_{i=1}^{N}\sum_{j=1}^{c_{k,l}}\sum_{y=1}^{H_{k,l}}\sum_{x=1}^{W_{k,l}}\Big(\phi_{k,l}(I^{SR}_i)^{(j)}_{x,y}-\phi_{k,l}(I^{HR}_i)^{(j)}_{x,y}\Big)^2 .
$$

El discriminador, en cambio, se entrena con la entropía cruzada binaria de siempre: reconocer como reales las fotos en alta resolución y como falsas las generadas,

$$
L_D=-\mathbb E_{I^{HR}}\big[\log D(I^{HR})\big]-\mathbb E_{I^{LR}}\Big[\log\Big(1-D\big(G(I^{LR})\big)\Big)\Big].
$$

## Implementación

No hay un repositorio propio del TFG. El código del experimento parte del repositorio público [tensorlayer/SRGAN](https://github.com/tensorlayer/SRGAN), una implementación en **Python** de la SRGAN, que tomé y adapté para entrenar con DIV2K en un servidor externo. Los fragmentos de esta sección son de ese repositorio, donde se puede consultar el código completo; solo he añadido comentarios en español que enlazan cada línea con las fórmulas de arriba.

### El proceso, de principio a fin

1. **Datos.** Las 800 imágenes de DIV2K en alta resolución. En cada lote se toman parches de las imágenes originales ($I^{HR}$), se reducen a la cuarta parte en cada dimensión para obtener la entrada ($I^{LR}$) y los dos se reescalan al intervalo $[-1,1]$.
2. **Redes.** Se construyen el generador, el discriminador y la VGG19 preentrenada, que solo se usa para extraer características y no se entrena.
3. **Preentrenamiento.** El generador aprende durante 100 épocas solo con el error cuadrático medio.
4. **Aprendizaje adversativo.** Durante 2000 épocas, en cada lote se da un paso sobre el generador y otro sobre el discriminador.
5. **Guardado y evaluación.** Cada diez épocas se guardan los pesos. Para evaluar, se reduce una imagen que la red no ha visto, se amplía con el generador y se compara con el original y con la interpolación bicúbica.

### El generador en código

El paso hacia delante del generador es la arquitectura de la tabla anterior, línea a línea:

<div class="code-file">tensorlayer/SRGAN · srgan.py (generador)</div>

```python
class ResidualBlock(Module):
    def forward(self, x):          # x = F_in
        z = self.conv1(x)          # convolución 3x3 con 64 filtros
        z = self.bn1(z)            # normalización por lotes y activación: H_1
        z = self.conv2(z)
        z = self.bn2(z)            # H_2
        x = x + z                  # conexión de salto: F_out = F_in + H_2
        return x

class SRGAN_g(Module):
    def forward(self, x):          # x = I^LR
        x = self.conv1(x)
        temp = x
        x = self.residual_block(x) # los 16 bloques residuales, uno tras otro
        x = self.conv2(x)
        x = self.bn1(x)
        x = x + temp               # salto largo por encima de todos los bloques
        x = self.conv3(x)          # 256 = 64 * 2^2 canales
        x = self.subpiexlconv1(x)  # sub-píxel: resolución x2
        x = self.conv4(x)
        x = self.subpiexlconv2(x)  # sub-píxel: x2 otra vez, x4 en total
        x = self.conv5(x)          # 3 canales (RGB) con tanh, valores en [-1, 1]
        return x                   # I^SR = G(I^LR)
```

La capa **sub-píxel** es la que aumenta la resolución. En lugar de interpolar, una convolución produce $r^2$ veces más canales de los necesarios y la capa los reordena en una imagen $r$ veces mayor en cada dimensión, $H\times W\times r^2C\ \longrightarrow\ rH\times rW\times C$. Con $r=2$ y 64 canales, la convolución previa tiene que dar $64\cdot 2^2=256$. Así la red aprende a rellenar los píxeles nuevos, y casi todo el cálculo se hace a la resolución pequeña, que es más barato.

### Las pérdidas en código

La pérdida del generador es una traducción directa de $L_G$:

<div class="code-file">tensorlayer/SRGAN · train.py (pérdida del generador)</div>

```python
class WithLoss_G(Module):
    def forward(self, lr, hr):
        fake_patchs = self.G_net(lr)                      # I^SR = G(I^LR)
        logits_fake = self.D_net(fake_patchs)
        feature_fake = self.vgg((fake_patchs + 1) / 2.)   # phi(I^SR)
        feature_real = self.vgg((hr + 1) / 2.)            # phi(I^HR)
        g_gan_loss = 1e-3 * self.loss_fn1(logits_fake, tlx.ones_like(logits_fake))
        g_gan_loss = tlx.ops.reduce_mean(g_gan_loss)      # pérdida adversativa
        mse_loss = self.loss_fn2(fake_patchs, hr)         # pérdida de contenido
        vgg_loss = 2e-6 * self.loss_fn2(feature_fake, feature_real)
        return mse_loss + vgg_loss + g_gan_loss
```

El término adversativo compara la salida del discriminador con la etiqueta "real" (`ones_like`): es la forma no saturante $-\log D(G(I^{LR}))$. El $(x+1)/2$ devuelve las imágenes de $[-1,1]$ a $[0,1]$, que es la escala que espera la VGG19. La del discriminador es $L_D$, con las fotos reales etiquetadas como 1 y las generadas como 0:

<div class="code-file">tensorlayer/SRGAN · train.py (pérdida del discriminador)</div>

```python
class WithLoss_D(Module):
    def forward(self, lr, hr):
        fake_patchs = self.G_net(lr)
        logits_fake = self.D_net(fake_patchs)
        logits_real = self.D_net(hr)
        d_loss1 = self.loss_fn(logits_real, tlx.ones_like(logits_real))   # -log D(I^HR)
        d_loss1 = tlx.ops.reduce_mean(d_loss1)
        d_loss2 = self.loss_fn(logits_fake, tlx.zeros_like(logits_fake))  # -log(1 - D(G(I^LR)))
        d_loss2 = tlx.ops.reduce_mean(d_loss2)
        return d_loss1 + d_loss2                                          # L_D
```

### El bucle de entrenamiento

Cada `trainfor…` envuelve una pérdida y su optimizador: calcula el gradiente respecto a los pesos de una sola red y da un paso de descenso. Las dos fases quedan así:

<div class="code-file">tensorlayer/SRGAN · train.py (bucle de entrenamiento, sin los mensajes de registro)</div>

```python
# Fase 1: preentrenamiento del generador, solo con el ECM
for epoch in range(n_epoch_init):                    # 100 épocas
    for step, (lr_patch, hr_patch) in enumerate(train_ds):
        loss = trainforinit(lr_patch, hr_patch)       # un paso sobre theta_G

# Fase 2: aprendizaje adversativo
for epoch in range(n_epoch):                         # 2000 épocas
    for step, (lr_patch, hr_patch) in enumerate(train_ds):
        loss_g = trainforG(lr_patch, hr_patch)        # theta_G: minimiza L_G
        loss_d = trainforD(lr_patch, hr_patch)        # theta_D: minimiza L_D
    lr_v.step()                                      # al acabar la época se actualiza la tasa de aprendizaje
    if (epoch != 0) and (epoch % 10 == 0):           # cada 10 épocas se guardan los pesos
        G.save_weights(os.path.join(checkpoint_dir, 'g.npz'), format='npz_dict')
        D.save_weights(os.path.join(checkpoint_dir, 'd.npz'), format='npz_dict')
```

Es el algoritmo 1 con $k=1$, con una diferencia de orden: aquí se actualiza primero el generador y después el discriminador, en cada lote de 8 pares $(I^{LR},I^{HR})$.

El optimizador es el descenso de gradiente estocástico con momento, con una tasa de aprendizaje que baja por escalones:

$$
v_t=\mu\,v_{t-1}-\eta_t\,g_t,\qquad \theta_{t+1}=\theta_t+v_t,
$$

$$
\eta_t=\eta_0\,\delta^{\lfloor t/K\rfloor},\qquad \eta_0=0.005,\quad \delta=0.1,\quad K=1000\ \text{pasos},
$$

es decir, cada mil pasos la tasa de aprendizaje se divide entre diez. Con un ordenador estándar el entrenamiento habría sido inviable; en un servidor externo tardó unas once horas.

## Resultados

Desliza la línea de cada imagen para comparar la entrada (la imagen pequeña, ampliada por el navegador) con la salida de la red. Son imágenes del conjunto de validación de DIV2K, que la red no vio durante el entrenamiento.

<figure class="figura comparador">
<div class="comp" style="--pos: 50%; aspect-ratio: 984 / 725">
<img class="sr" src="/img/tfg-srgan/escaparate_sr.jpg" alt="Salida de la SRGAN: un coche antiguo delante de un escaparate, con detalle nítido" loading="lazy">
<img class="lr" src="/img/tfg-srgan/escaparate_lr.png" alt="Entrada de baja resolución del mismo coche, borrosa al ampliarla" loading="lazy">
<input type="range" min="0" max="100" value="50" aria-label="Posición de la comparación entre entrada y salida">
</div>
<div class="etiquetas"><span>← Entrada (baja resolución)</span><span>Salida de la SRGAN →</span></div>
<figcaption>Entrada de 243 × 182 píxeles (izquierda) frente a la salida de 984 × 725 de la SRGAN (derecha). Con zoom se notan fallos en la textura de la rejilla del radiador.</figcaption>
</figure>

<figure class="figura comparador">
<div class="comp" style="--pos: 50%; aspect-ratio: 773 / 571">
<img class="sr" src="/img/tfg-srgan/pin_sr.jpg" alt="Salida de la SRGAN: un pingüino sobre una roca" loading="lazy">
<img class="lr" src="/img/tfg-srgan/pin_lr.png" alt="Entrada de baja resolución del pingüino" loading="lazy">
<input type="range" min="0" max="100" value="50" aria-label="Posición de la comparación entre entrada y salida">
</div>
<div class="etiquetas"><span>← Entrada (baja resolución)</span><span>Salida de la SRGAN →</span></div>
<figcaption>Entrada de 185 × 141 píxeles frente a la salida de 773 × 571.</figcaption>
</figure>

<figure class="figura comparador">
<div class="comp" style="--pos: 50%; aspect-ratio: 944 / 519">
<img class="sr" src="/img/tfg-srgan/ciudad_sr.jpg" alt="Salida de la SRGAN: una ciudad de noche vista desde arriba" loading="lazy">
<img class="lr" src="/img/tfg-srgan/ciudad_lr.png" alt="Entrada de baja resolución de la ciudad" loading="lazy">
<input type="range" min="0" max="100" value="50" aria-label="Posición de la comparación entre entrada y salida">
</div>
<div class="etiquetas"><span>← Entrada (baja resolución)</span><span>Salida de la SRGAN →</span></div>
<figcaption>Entrada de 236 × 129 píxeles frente a la salida de 944 × 519.</figcaption>
</figure>

A simple vista, la mayoría de las reconstrucciones tienen texturas realistas y pasan por fotografías. Con una ampliación detallada aparecen errores: texturas repetitivas que no encajan, como la rejilla del radiador del coche, y detalles finos en las caras.

Las limitaciones del experimento son claras:

- **Cómputo.** Once horas por entrenamiento hacen muy caro probar cambios en la arquitectura o en el método.
- **Datos.** 800 imágenes de entrenamiento frente a las 350 000 del artículo original.
- **Colapso de modo.** Una GAN puede aprender a producir solo unos pocos patrones que engañan al discriminador, y no hay una señal clara durante el entrenamiento que lo avise.

## Conclusiones

El trabajo recorre el camino completo: de la definición de aprendizaje y el teorema de aproximación universal a los resultados de optimalidad de las GANs, y de ahí a una red que funciona. La teoría explica por qué el juego minimax tiene sentido (su óptimo es exactamente la distribución de los datos) y la práctica enseña lo que la teoría no garantiza: que el entrenamiento llegue a ese óptimo con datos y cómputo limitados. Con más capacidad de cálculo, el siguiente paso sería entrenar con un conjunto mucho mayor o con arquitecturas más modernas.
