---
layout: ../../../layouts/ProjectLayout.astro
slug: tfg-srgan
resumen: In my bachelor's thesis I studied the mathematics behind neural networks and generative adversarial networks (GANs), and used it to train an SRGAN, a network that takes a small photo and returns one with four times the resolution in each direction. That is sixteen times as many pixels, and the goal is for the result to look like a real photograph rather than a blurry enlargement.
datos: DIV2K, 800 high-resolution training images
tutores: Hristo Inouzhe Valdés and José Luis Torrecilla Noguerales
pdf: /docs/TFG_Daniel_Rios_Palencia.pdf
---

<div class="resultados">

Results

- A generator that upscales images **×4 in each dimension (×16 pixels)**, with 16 residual blocks and two sub-pixel layers, trained against a convolutional discriminator.
- Two-phase training, 100 epochs with the mean squared error alone and 2000 adversarial epochs, in about **11 hours** on a GPU server.
- At first sight the reconstructions have realistic textures; zooming in reveals flaws in the finest textures, explained by a small training set (800 images, against 350,000 in the original paper).

</div>

## The problem

**Super-resolution** means recovering a high-resolution (HR) image from its low-resolution (LR) version. With large factors, from $\times4$ upwards, it is an ill-posed problem: many different HR images produce the same LR image, and the missing detail has to be invented.

Classical methods choose the reconstruction that minimizes the pixel-wise **mean squared error**, or equivalently, the one that maximizes the peak signal-to-noise ratio,

$$
\mathrm{PSNR}(I,I')=10\log_{10}\frac{\mathrm{MAX}_p^2}{\mathrm{MSE}(I,I')},\qquad \mathrm{MAX}_p=2^B-1 .
$$

The problem is that the MSE rewards **averaging** all possible solutions, and the average of many sharp textures is a blurry smudge. The result has a good PSNR but does not look like a photo. The idea behind SRGAN (Ledig et al., 2017) is to change the criterion: instead of asking every pixel to match the original, ask the image to be **indistinguishable from a real photo** to another network trained to tell them apart.

## Mathematics

The thesis builds the theory from scratch: what learning means, what a neural network is, how it is trained and why a GAN should work.

### Why a neural network can learn almost anything

A network with one hidden layer of $k$ neurons computes functions of the form $f(x)=\sum_{j=1}^k\alpha_j\,\sigma(w_j\cdot x+b_j)$.

<div class="caja teorema">

**Universal approximation theorem (Leshno et al., 1993).** Let $\sigma$ be locally bounded, with a set of discontinuities whose closure has measure zero. Then the set

$$
\Sigma_n=\operatorname{span}\{\sigma(w\cdot x+b):\ w\in\mathbb R^n,\ b\in\mathbb R\}
$$

is dense in $\mathcal C(\mathbb R^n)$, under uniform convergence on compact sets, **if and only if $\sigma$ is not a polynomial**.

</div>

It guarantees that networks able to represent both the generator and the discriminator exist; finding them is the job of training.

### The GAN game

A **generator** $G$ turns noise $Z\sim\gamma$ into samples with distribution $Q=\gamma\circ G^{-1}$, and a **discriminator** $D:\mathbb R^n\to[0,1]$ estimates the probability that a sample is real. They play a minimax game with the function

$$
\min_G\max_D\ V(D,G)=\mathbb E_{X\sim P}\big[\log D(X)\big]+\mathbb E_{Z\sim\gamma}\big[\log\big(1-D(G(Z))\big)\big].
$$

<div class="caja teorema">

**Optimal discriminator.** For a fixed generator with density $q$, the maximum of $V(\cdot,G)$ is attained at

$$
D^*_G(x)=\frac{p(x)}{p(x)+q(x)},
$$

and it is unique if $q>0$ almost everywhere.

**Optimum of the game (Goodfellow et al., 2014).** Substituting $D^*_G$,

$$
C(G)=\max_D V(D,G)=-\log 4+2\,D_{JS}(P\,\Vert\,Q),
$$

and since the Jensen-Shannon divergence is non-negative and vanishes only when the two distributions coincide, the minimum $-\log4$ is attained **if and only if $Q=P$**. At that equilibrium, $D^*\equiv\tfrac12$: the best discriminator can do no better than flipping a coin.

</div>

### The SRGAN

In super-resolution the generator does not receive noise but the LR image, and it returns $I^{SR}=G(I^{LR})$ with dimensions $rW\times rH\times C$.

| Component | Architecture |
|---|---|
| Generator | an initial convolution, **16 residual blocks** (convolution, batch normalization, PReLU, convolution, normalization and a skip connection $F_{out}=F_{in}+H_2$), and two **sub-pixel** layers that each double the resolution |
| Discriminator | **8 convolutional layers** $3\times3$ with LeakyReLU, seven of them with batch normalization, and two dense layers (1024 neurons and a sigmoid output) |
| Feature network | a pretrained **VGG19**, from which the feature maps $\phi_{k,l}$ are taken |

The key is the generator's **perceptual loss**, which combines three terms:

$$
L_G=\underbrace{L_{\mathrm{MSE}}(I^{SR},I^{HR})}_{\text{content}}+2\cdot10^{-6}\,\underbrace{L_{\phi_{k,l}}(I^{SR},I^{HR})}_{\text{VGG features}}+10^{-3}\,\underbrace{\Big(-\tfrac1N\textstyle\sum_i\log D\big(G(I^{LR}_i)\big)\Big)}_{\text{adversarial}} .
$$

The VGG term compares what a classification network "sees" (edges, textures, shapes) instead of pixels, and the adversarial term pushes the images toward the manifold of real photos.

## Implementation

The code starts from the reference SRGAN implementation in **TensorLayerX** on top of TensorFlow, which I adapted for this experiment. The classes that define the losses are a direct translation of the formulas:

<div class="code-file">train.py (generator loss)</div>

```python
class WithLoss_G(Module):
    def forward(self, lr, hr):
        fake_patchs = self.G_net(lr)                      # I^SR = G(I^LR)
        logits_fake = self.D_net(fake_patchs)
        feature_fake = self.vgg((fake_patchs + 1) / 2.)   # phi(I^SR)
        feature_real = self.vgg((hr + 1) / 2.)            # phi(I^HR)
        g_gan_loss = 1e-3 * self.loss_fn1(logits_fake, tlx.ones_like(logits_fake))
        g_gan_loss = tlx.ops.reduce_mean(g_gan_loss)      # adversarial loss
        mse_loss = self.loss_fn2(fake_patchs, hr)         # content loss
        vgg_loss = 2e-6 * self.loss_fn2(feature_fake, feature_real)
        return mse_loss + vgg_loss + g_gan_loss
```

Training follows Goodfellow's algorithm in two phases:

1. **Generator pretraining** for 100 epochs with the MSE alone, so that the adversarial phase starts from a reasonable generator rather than from noise.
2. **Adversarial learning** for 2000 epochs: on each batch of 8 patches the generator is updated by minimizing $L_G$, and then the discriminator with the binary cross-entropy.

The training patches are random $384\times384$ crops of the HR images, with horizontal flips, and their version downscaled to $96\times96$. The optimizer is stochastic gradient descent with momentum ($\mu=0.9$),

$$
v_t=\mu\,v_{t-1}-\eta_t\,g_t,\qquad \theta_{t+1}=\theta_t+v_t,\qquad \eta_t=\eta_0\,\delta^{\lfloor t/K\rfloor},
$$

with a learning rate divided by 10 every $K=1000$ epochs ($t$ counts epochs). Training on a personal computer was not feasible; on an external GPU server it took about eleven hours.

## Results

Drag the line on each image to compare the input (the small image, enlarged by the browser) with the network's output. These are images from the DIV2K validation set, which the network never saw during training.

<figure class="figura comparador">
<div class="comp" style="--pos: 50%; aspect-ratio: 984 / 725">
<img class="sr" src="/img/tfg-srgan/escaparate_sr.jpg" alt="SRGAN output: a vintage car in front of a shop window, with sharp detail" loading="lazy">
<img class="lr" src="/img/tfg-srgan/escaparate_lr.png" alt="Low-resolution input of the same car, blurry when enlarged" loading="lazy">
<input type="range" min="0" max="100" value="50" aria-label="Position of the comparison between input and output">
</div>
<div class="etiquetas"><span>← Input (low resolution)</span><span>SRGAN output →</span></div>
<figcaption>A 243 × 182 pixel input (left) against the SRGAN’s 984 × 725 output (right). Zooming in reveals flaws in the texture of the radiator grille.</figcaption>
</figure>

<figure class="figura comparador">
<div class="comp" style="--pos: 50%; aspect-ratio: 773 / 571">
<img class="sr" src="/img/tfg-srgan/pin_sr.jpg" alt="SRGAN output: a penguin on a rock" loading="lazy">
<img class="lr" src="/img/tfg-srgan/pin_lr.png" alt="Low-resolution input of the penguin" loading="lazy">
<input type="range" min="0" max="100" value="50" aria-label="Position of the comparison between input and output">
</div>
<div class="etiquetas"><span>← Input (low resolution)</span><span>SRGAN output →</span></div>
<figcaption>A 185 × 141 pixel input against the 773 × 571 output.</figcaption>
</figure>

<figure class="figura comparador">
<div class="comp" style="--pos: 50%; aspect-ratio: 944 / 519">
<img class="sr" src="/img/tfg-srgan/ciudad_sr.jpg" alt="SRGAN output: a city at night seen from above" loading="lazy">
<img class="lr" src="/img/tfg-srgan/ciudad_lr.png" alt="Low-resolution input of the city" loading="lazy">
<input type="range" min="0" max="100" value="50" aria-label="Position of the comparison between input and output">
</div>
<div class="etiquetas"><span>← Input (low resolution)</span><span>SRGAN output →</span></div>
<figcaption>A 236 × 129 pixel input against the 944 × 519 output.</figcaption>
</figure>

At first sight, most reconstructions have realistic textures and pass for photographs. A close-up reveals errors: repetitive textures that do not quite fit, like the car's radiator grille, and fine details in faces.

The limitations of the experiment are clear:

- **Compute.** Eleven hours per training run make it very expensive to try changes to the architecture or the method.
- **Data.** 800 training images, against 350,000 in the original paper.
- **Mode collapse.** A GAN can learn to produce only a handful of patterns that fool the discriminator, and there is no clear signal during training to warn about it.

## Conclusions

The thesis covers the whole path: from the definition of learning and the universal approximation theorem to the optimality results for GANs, and from there to a network that works. The theory explains why the minimax game makes sense (its optimum is exactly the data distribution), and the practice shows what the theory does not guarantee: that training reaches that optimum with limited data and compute. With more computing power, the next step would be to train on a much larger dataset or with more modern architectures.
