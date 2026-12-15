---
layout: ../../layouts/ProjectLayout.astro
slug: tfg-srgan
resumen: En el trabajo de fin de grado estudié las matemáticas que hay detrás de las redes neuronales y de las redes generativas antagónicas (GANs), y las usé para entrenar una SRGAN, una red que recibe una foto pequeña y devuelve otra con cuatro veces más resolución en cada dirección. Son dieciséis veces más píxeles, y el objetivo es que el resultado parezca una fotografía real y no una ampliación borrosa.
datos: DIV2K, 800 imágenes de entrenamiento en alta resolución
tutores: Hristo Inouzhe Valdés y José Luis Torrecilla Noguerales
pdf: /docs/TFG_Daniel_Rios_Palencia.pdf
---

<div class="resultados">

Resultados

- Un generador que amplía las imágenes **×4 en cada dimensión (×16 píxeles)**, con 16 bloques residuales y dos capas de sub-píxel, entrenado contra un discriminador convolucional.
- Entrenamiento en dos fases, 100 épocas solo con el error cuadrático medio y 2000 épocas adversativas, en unas **11 horas** en un servidor con GPU.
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

La memoria construye la teoría desde el principio: qué significa aprender, cómo es una red neuronal, cómo se entrena y por qué una GAN debería funcionar.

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

El término VGG compara lo que "ve" una red de clasificación (bordes, texturas, formas) en lugar de los píxeles, y el adversativo empuja las imágenes hacia la variedad de las fotos reales.

## Implementación

El código parte de la implementación de referencia de la SRGAN en **TensorLayerX** sobre TensorFlow, que adapté para este experimento. Las clases que definen las pérdidas son una traducción directa de las fórmulas:

<div class="code-file">train.py (pérdida del generador)</div>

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

El entrenamiento sigue el algoritmo de Goodfellow con dos fases:

1. **Preentrenamiento del generador** durante 100 épocas solo con el ECM, para partir de un generador razonable y no de ruido.
2. **Aprendizaje adversativo** durante 2000 épocas: en cada lote de 8 parches se actualiza el generador minimizando $L_G$ y después el discriminador con la entropía cruzada binaria.

Los parches de entrenamiento son recortes aleatorios de $384\times384$ de las imágenes HR, con volteo horizontal, y su versión reducida a $96\times96$. El optimizador es el descenso de gradiente estocástico con momento ($\mu=0.9$),

$$
v_t=\mu\,v_{t-1}-\eta_t\,g_t,\qquad \theta_{t+1}=\theta_t+v_t,\qquad \eta_t=\eta_0\,\delta^{\lfloor t/K\rfloor},
$$

con una tasa de aprendizaje que se divide por 10 cada $K=1000$ épocas ($t$ cuenta épocas). Con un ordenador personal el entrenamiento era inviable; en un servidor externo con GPU tardó unas once horas.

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
