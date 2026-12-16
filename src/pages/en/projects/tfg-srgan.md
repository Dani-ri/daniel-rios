---
layout: ../../../layouts/ProjectLayout.astro
slug: tfg-srgan
resumen: In my bachelor's thesis I studied the mathematics behind neural networks and generative adversarial networks (GANs), and used it to train an SRGAN, a network that takes a small photo and returns one with four times the resolution in each direction. That is sixteen times as many pixels, and the goal is for the result to look like a real photograph rather than a blurry enlargement.
datos: DIV2K, 800 high-resolution training images
tutores: Hristo Inouzhe Valdés and José Luis Torrecilla Noguerales
---

<div class="resultados">

Results

- A generator that upscales images **×4 in each dimension (×16 pixels)**, with 16 residual blocks and two sub-pixel layers, trained against an 8-layer convolutional discriminator.
- Two-phase training, 100 epochs with the mean squared error alone and 2000 adversarial epochs, in about **11 hours** on an external server.
- At first sight the reconstructions have realistic textures. Zooming in reveals flaws in the finest textures, explained by a small training set (800 images, against 350,000 in the original paper).

</div>

## The problem

**Super-resolution** means recovering a high-resolution (HR) image from its low-resolution (LR) version. With large factors, from $\times4$ upwards, it is an ill-posed problem: many different HR images produce the same LR image, and the missing detail has to be invented.

Classical methods choose the reconstruction that minimizes the pixel-wise **mean squared error**, or equivalently, the one that maximizes the peak signal-to-noise ratio,

$$
\mathrm{PSNR}(I,I')=10\log_{10}\frac{\mathrm{MAX}_p^2}{\mathrm{MSE}(I,I')},\qquad \mathrm{MAX}_p=2^B-1 .
$$

The problem is that the MSE rewards **averaging** all possible solutions, and the average of many sharp textures is a blurry smudge. The result has a good PSNR but does not look like a photo. The idea behind SRGAN (Ledig et al., 2017) is to change the criterion: instead of asking every pixel to match the original, ask the image to be **indistinguishable from a real photo** to another network trained to tell them apart.

## Mathematics

The thesis builds the theory from scratch: what learning means, what a neural network is, how it is trained and why a GAN should work. It has three chapters and three appendices:

| Part | Content |
|---|---|
| Chapter 1, neural networks | supervised learning as empirical risk minimization, the multilayer perceptron, activation functions, stochastic gradient descent, the universal approximation theorem and convolutional networks |
| Chapter 2, GANs | the minimax game, the training algorithm, the optimal discriminator and its uniqueness, the Kullback-Leibler and Jensen-Shannon divergences and the global optimum theorem |
| Chapter 3, experiment | the SRGAN architecture, loss functions, training and results |
| Appendices | the backpropagation algorithm, the proofs of the propositions in chapter 2 and further results |

### Why a neural network can learn almost anything

A network with one hidden layer of $k$ neurons computes functions of the form $f(x)=\sum_{j=1}^k\alpha_j\,\sigma(w_j\cdot x+b_j)$.

<div class="caja teorema">

**Universal approximation theorem (Leshno et al., 1993).** Let $\sigma$ be locally bounded, with a set of discontinuities whose closure has measure zero. Then the set

$$
\Sigma_n=\operatorname{span}\{\sigma(w\cdot x+b):\ w\in\mathbb R^n,\ b\in\mathbb R\}
$$

is dense in $\mathcal C(\mathbb R^n)$, under uniform convergence on compact sets, **if and only if $\sigma$ is not a polynomial**.

</div>

It guarantees that networks able to represent both the generator and the discriminator exist. Finding them is the job of training.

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

### How a GAN is trained

The data distribution $P$ is unknown, so the expectations in $V(D,G)$ are approximated by averages over mini-batches. Training then alternates steps of the two players:

<div class="caja">

**Algorithm 1 (Goodfellow et al., 2014).** At each training iteration:

1. For $k$ steps, draw $m$ noise samples $z^{(i)}\sim\gamma$ and $m$ real data points $x^{(i)}$, and update the discriminator by **ascending** its stochastic gradient
   $$
   \nabla_{\theta_D}\frac1m\sum_{i=1}^m\Big[\log D\big(x^{(i)}\big)+\log\Big(1-D\big(G(z^{(i)})\big)\Big)\Big].
   $$
2. Draw another $m$ noise samples and update the generator by **descending**
   $$
   \nabla_{\theta_G}\frac1m\sum_{i=1}^m\log\Big(1-D\big(G(z^{(i)})\big)\Big).
   $$

</div>

In other words, the discriminator is trained with the generator held fixed, and then the generator moves against that discriminator. There is one important practical detail. Early on, the discriminator easily rejects the generated samples and the term $\log(1-D(G(z)))$ **saturates**: its gradient is almost zero and the generator does not learn. That is why, in practice, the generator maximizes $\mathbb E_{Z\sim\gamma}[\log D(G(Z))]$ instead of minimizing $\mathbb E_{Z\sim\gamma}[\log(1-D(G(Z)))]$. It does not change the theoretical results, but it gives useful gradients from the start, and it is the form of the SRGAN's adversarial loss.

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

The VGG term compares what a classification network "sees" (edges, textures, shapes) instead of pixels, and the adversarial term pushes the images toward the manifold of real photos. If $\phi_{k,l}$ is the feature map of layer $l$ in block $k$ of the VGG19, with $c_{k,l}$ channels of size $W_{k,l}\times H_{k,l}$,

$$
L_{\phi_{k,l}}(I^{SR},I^{HR})=\frac{1}{c_{k,l}\,N\,W_{k,l}H_{k,l}}\sum_{i=1}^{N}\sum_{j=1}^{c_{k,l}}\sum_{y=1}^{H_{k,l}}\sum_{x=1}^{W_{k,l}}\Big(\phi_{k,l}(I^{SR}_i)^{(j)}_{x,y}-\phi_{k,l}(I^{HR}_i)^{(j)}_{x,y}\Big)^2 .
$$

The discriminator, on the other hand, is trained with the usual binary cross-entropy: recognize the high-resolution photos as real and the generated ones as fake,

$$
L_D=-\mathbb E_{I^{HR}}\big[\log D(I^{HR})\big]-\mathbb E_{I^{LR}}\Big[\log\Big(1-D\big(G(I^{LR})\big)\Big)\Big].
$$

## Implementation

There is no repository of my own for the thesis. The experiment's code starts from the public [tensorlayer/SRGAN](https://github.com/tensorlayer/SRGAN) repository, a **Python** implementation of SRGAN, which I took and adapted to train on DIV2K on an external server. The excerpts in this section come from that repository, where the full code can be found. I have only added comments that link each line to the formulas above.

### The process, end to end

1. **Data.** The 800 high-resolution DIV2K images. For each batch, patches are taken from the original images ($I^{HR}$), shrunk to a quarter of their size in each dimension to get the input ($I^{LR}$), and both are rescaled to the interval $[-1,1]$.
2. **Networks.** The generator, the discriminator and the pretrained VGG19 are built. The VGG19 is only used to extract features and is not trained.
3. **Pretraining.** The generator learns for 100 epochs with the mean squared error alone.
4. **Adversarial learning.** For 2000 epochs, each batch gets one step on the generator and one on the discriminator.
5. **Saving and evaluation.** The weights are saved every ten epochs. For evaluation, an image the network has never seen is shrunk, enlarged with the generator and compared with the original and with bicubic interpolation.

### The generator in code

The generator's forward pass is the architecture in the table above, line by line:

<div class="code-file">tensorlayer/SRGAN · srgan.py (generator)</div>

```python
class ResidualBlock(Module):
    def forward(self, x):          # x = F_in
        z = self.conv1(x)          # 3x3 convolution with 64 filters
        z = self.bn1(z)            # batch normalization and activation: H_1
        z = self.conv2(z)
        z = self.bn2(z)            # H_2
        x = x + z                  # skip connection: F_out = F_in + H_2
        return x

class SRGAN_g(Module):
    def forward(self, x):          # x = I^LR
        x = self.conv1(x)
        temp = x
        x = self.residual_block(x) # the 16 residual blocks, one after another
        x = self.conv2(x)
        x = self.bn1(x)
        x = x + temp               # long skip over all the blocks
        x = self.conv3(x)          # 256 = 64 * 2^2 channels
        x = self.subpiexlconv1(x)  # sub-pixel: resolution x2
        x = self.conv4(x)
        x = self.subpiexlconv2(x)  # sub-pixel: x2 again, x4 in total
        x = self.conv5(x)          # 3 channels (RGB) with tanh, values in [-1, 1]
        return x                   # I^SR = G(I^LR)
```

The **sub-pixel** layer is the one that increases the resolution. Instead of interpolating, a convolution produces $r^2$ times more channels than needed and the layer rearranges them into an image $r$ times larger in each dimension, $H\times W\times r^2C\ \longrightarrow\ rH\times rW\times C$. With $r=2$ and 64 channels, the preceding convolution must output $64\cdot 2^2=256$. This way the network learns how to fill in the new pixels, and almost all the computation happens at the small resolution, which is cheaper.

### The losses in code

The generator loss is a direct translation of $L_G$:

<div class="code-file">tensorlayer/SRGAN · train.py (generator loss)</div>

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

The adversarial term compares the discriminator's output with the "real" label (`ones_like`): it is the non-saturating form $-\log D(G(I^{LR}))$. The $(x+1)/2$ maps the images from $[-1,1]$ back to $[0,1]$, the scale the VGG19 expects. The discriminator loss is $L_D$, with real photos labeled 1 and generated ones 0:

<div class="code-file">tensorlayer/SRGAN · train.py (discriminator loss)</div>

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

### The training loop

Each `trainfor…` wraps a loss and its optimizer: it computes the gradient with respect to the weights of a single network and takes one descent step. The two phases look like this:

<div class="code-file">tensorlayer/SRGAN · train.py (training loop, without the logging)</div>

```python
# Phase 1: generator pretraining, MSE only
for epoch in range(n_epoch_init):                    # 100 epochs
    for step, (lr_patch, hr_patch) in enumerate(train_ds):
        loss = trainforinit(lr_patch, hr_patch)       # one step on theta_G

# Phase 2: adversarial learning
for epoch in range(n_epoch):                         # 2000 epochs
    for step, (lr_patch, hr_patch) in enumerate(train_ds):
        loss_g = trainforG(lr_patch, hr_patch)        # theta_G: minimizes L_G
        loss_d = trainforD(lr_patch, hr_patch)        # theta_D: minimizes L_D
    lr_v.step()                                      # end of epoch: update the learning rate
    if (epoch != 0) and (epoch % 10 == 0):           # save the weights every 10 epochs
        G.save_weights(os.path.join(checkpoint_dir, 'g.npz'), format='npz_dict')
        D.save_weights(os.path.join(checkpoint_dir, 'd.npz'), format='npz_dict')
```

This is Algorithm 1 with $k=1$, with one difference in order: here the generator is updated first and then the discriminator, on each batch of 8 pairs $(I^{LR},I^{HR})$.

The optimizer is stochastic gradient descent with momentum, with a step-decay learning rate:

$$
v_t=\mu\,v_{t-1}-\eta_t\,g_t,\qquad \theta_{t+1}=\theta_t+v_t,
$$

$$
\eta_t=\eta_0\,\delta^{\lfloor t/K\rfloor},\qquad \eta_0=0.005,\quad \delta=0.1,\quad K=1000\ \text{steps},
$$

that is, every thousand steps the learning rate is divided by ten. Training on a standard computer would not have been feasible. On an external server it took about eleven hours.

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
