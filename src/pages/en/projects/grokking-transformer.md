---
layout: ../../../layouts/ProjectLayout.astro
slug: grokking-transformer
resumen: I train a small transformer from scratch to add modulo 113 and then open it up to read the algorithm it has learned. I reproduce grokking, a two-stage kind of learning in which the network memorises the data at once and only generalises thousands of epochs later, and I show with the discrete Fourier transform that the network adds by rotating numbers on circles and picking the answer with a sum of cosines. I confirm it with ablations and with progress measures that anticipate generalisation.
datos: The 12,769 pairs (a, b) with a and b between 0 and 112, 30% for training and 70% for testing. My own code in PyTorch. The experimental design follows Nanda et al. (2023).
---

<div class="resultados">

Results

- **Grokking**: the model gets 100% of the training pairs right at epoch 150, when it only gets 1.6% of the test pairs right, and it does not pass 99% on test until epoch 6,700. Without weight decay it never generalises.
- **The algorithm**: the network uses only 3 of the 56 possible frequencies ($k = 1, 8, 21$) and its logits are $\sum_k \alpha_k\cos\big(\tfrac{2\pi k}{113}(a+b-c)\big)$, a formula that explains **98.8%** of their variance. That formula alone, without the network, gets **100%** of the pairs right.
- **Ablations**: with the embedding reduced to 7 of its 113 Fourier directions (the key frequencies) the model still gets **100%** right. Without them it falls to **0.9%**.

</div>

## The problem

Language models are black boxes: we can measure what they do, but not how they do it. **Mechanistic interpretability** tries to read the algorithm directly off the weights, the way one reverse-engineers a compiled program. In a large network it is almost impossible to get to the end, but there are small problems where the answer can be found and checked exactly. Modular addition is the best known.

In 2022, Power et al. noticed something odd when training small transformers on modular arithmetic: the network memorises the training examples in a few epochs, spends thousands of epochs getting almost nothing else right and then, suddenly, generalises. They called it **grokking**. A year later, Nanda et al. opened one of these networks and found that it adds with Fourier transforms and trigonometric identities. This project reproduces that study with my own implementation, writes out the full mathematics and checks everything with experiments.

| Item | Value |
|---|---|
| Task | given "a b =", predict $a+b \bmod 113$ |
| Data | all $113^2 =$ 12,769 pairs, 3,831 (30%) for training and 8,938 for testing |
| Model | one transformer block without LayerNorm: 4 attention heads, 512 ReLU neurons, 226,688 parameters |
| Training | full-batch AdamW, learning rate $10^{-3}$, weight decay $\lambda = 1$, 15,000 epochs on a CPU |

<figure class="figura ancha">
<img src="/img/grokking-transformer/en/fig01_grokking.png" alt="Train and test accuracy and loss over 15,000 epochs" loading="lazy">
<figcaption>Grokking. On the training set the network gets everything right at epoch 150. On the test set the loss rises while it memorises and the accuracy does not pass 99% until epoch 6,700.</figcaption>
</figure>

## Mathematics

### Fourier on the cyclic group

The numbers modulo $p = 113$ form a cyclic group, $\mathbb Z_p$, and the natural coordinates for functions on it are Fourier coordinates. With $w_k = 2\pi k/p$, the functions

$$
f_0(x)=\tfrac{1}{\sqrt p},\qquad c_k(x)=\sqrt{\tfrac{2}{p}}\cos(w_k x),\qquad s_k(x)=\sqrt{\tfrac{2}{p}}\sin(w_k x),\qquad k=1,\dots,56,
$$

form an orthonormal basis of $\mathbb R^{113}$. Any function of the numbers, for instance the vector the network assigns to each number (its *embedding*), can be written in this basis, and the **norm at frequency** $k$ measures how much that frequency weighs. For functions of two numbers, $g(a,b)$, one uses the products $u(a)\,v(b)$ of basis functions.

The key is the angle-addition formula:

$$
\cos\big(w_k(a+b)\big)=\cos(w_k a)\cos(w_k b)-\sin(w_k a)\sin(w_k b).
$$

A function of $a+b$ at frequency $k$ is a combination of **products** of functions of $a$ and of $b$ at that same frequency. A linear layer cannot multiply. For that the network needs its non-linearity, the ReLU neurons.

### The algorithm: rotate, multiply and read out

The algorithm I found in the network has three steps. Let $\mathcal K$ be the set of key frequencies.

**1. Embed on circles.** The embedding of a number is, up to a constant, a sum of rotations: $W_E[a]\approx e_0+\sum_{k\in\mathcal K}\big(u_k\cos(w_k a)+v_k\sin(w_k a)\big)$. In the plane of each frequency the 113 numbers lie on a circle, with $a$ at angle $w_k a$: a clock.

**2. Multiply with the neurons.** The attention mixes the representations of $a$ and $b$, so the input of a neuron of frequency $k$ is approximately $P\cos(w_k a+\varphi)+Q\cos(w_k b+\psi)$. A ReLU is not a product, but its quadratic part does contain the cross term, and

$$
2\cos(w_k a+\varphi)\cos(w_k b+\psi)=\cos\big(w_k(a+b)+\varphi+\psi\big)+\cos\big(w_k(a-b)+\varphi-\psi\big).
$$

Each neuron therefore carries a component $\cos(w_k(a+b)+\theta)$, with a phase of its own.

**3. Read out with cosines.** The last layer combines the phases of each group of neurons and produces

$$
\operatorname{logit}(c\mid a,b)\approx\sum_{k\in\mathcal K}\alpha_k\cos\big(w_k(a+b-c)\big).
$$

### Why it is always right, and why it uses several frequencies

**Proposition.** If $p$ is prime and all $\alpha_k>0$, the logits above are maximal exactly at $c=a+b \bmod p$.

*Proof.* With $t=a+b-c$ and $S(t)=\sum_k\alpha_k\cos(w_k t)$, we have $S(0)-S(t)=2\sum_k\alpha_k\sin^2(\pi k t/p)$. Each term vanishes only if $p$ divides $kt$, and since $p$ is prime and $0<k<p$, only if $p$ divides $t$. $\square$

A single frequency would be enough to be right, but not to be right with a **margin**, which is what lowers the loss. With one frequency, the right answer beats the next one by only $2\alpha\sin^2(\pi/p)$, 0.15% of the scale $\alpha$. Each cosine is "almost fooled" by different wrong answers (the $t$ with $kt\equiv\pm1,\pm2,\dots$), so when several frequencies are added their mistakes do not coincide and the margin grows: with the network's 3 frequencies and coefficients $\alpha_k$, the margin is 23.5% of $\sum_k\alpha_k$. Since weight decay penalises large weights, the network is better off spreading its output over several frequencies.

It shows in the trained network. With the fitted $\alpha_k$ and only the strongest frequency, the formula still gets every pair right, but with a minimum margin of 0.06 and a loss of 2.02. Each frequency added multiplies the margin:

| Frequencies | Accuracy | Minimum margin | Loss |
|---|---:|---:|---:|
| 1 | 100% | 0.06 | 2.02 |
| 1 and 21 | 100% | 4.15 | 0.032 |
| 1, 21 and 8 | 100% | 18.48 | $4.4\times10^{-8}$ |

### Progress measures

Knowing the algorithm makes it possible to measure how much of it the network has built at any moment, even when the test accuracy does not show it yet. With the key frequencies of the final model:

- **Restricted loss**: the loss on all pairs when the neurons keep only their mean and their $\cos(w_k(a+b))$ and $\sin(w_k(a+b))$ components. It is low when the Fourier circuit solves the problem on its own.
- **Excluded loss**: the training loss when those same components are removed from the logits. It rises when the network stops relying on memory and starts depending on the circuit.
- **Concentration**: the Gini coefficient of the 56 Fourier norms of the embedding and of the matrix that maps the neurons to the logits.

## Implementation

All the code is mine, in PyTorch, with the operations written as tensor contractions so that any activation can be read and replaced. Since there is a single layer and the answer is read at the last position, the queries, the attention and the MLP at the first two positions need not be computed: the result is identical (a test compares it with a textbook transformer) and training is three times faster.

<div class="code-file">src/grokking/model.py (excerpt)</div>

```python
q = torch.einsum("bd,hde->bhe", x[:, -1], self.W_Q)  # query of the "=" token only
k = torch.einsum("bpd,hde->bhpe", x, self.W_K)
v = torch.einsum("bpd,hde->bhpe", x, self.W_V)
scores = torch.einsum("bhe,bhke->bhk", q, k) / math.sqrt(cfg.d_head)
pattern = tap("attn_pattern", torch.softmax(scores, dim=-1))  # attention from "="
z = torch.einsum("bhk,bhke->bhe", pattern, v)
head_out = tap("head_out", torch.einsum("bhe,hed->bhd", z, self.W_O))
x = tap("resid_mid", x[:, -1] + head_out.sum(dim=1))

pre = tap("mlp_pre", x @ self.W_in + self.b_in)
post = tap("mlp_post", torch.relu(pre))  # the 512 neurons
x = tap("resid_post", x + post @ self.W_out + self.b_out)
return tap("logits", x @ self.W_U)
```

Each `tap` stores the activation and lets it be replaced, which is how the ablations are done. The analysis always works on the 12,769 pairs at once. For example, the fit of the logits is a projection, because the functions $\cos(w_k(a+b-c))$ are orthogonal to each other:

<div class="code-file">src/grokking/interp.py (excerpt)</div>

```python
def fit_logits(logits, freqs):
    p = logits.shape[1]
    L = logits.double()
    L = L - L.mean(dim=1, keepdim=True)  # the softmax ignores a constant per row
    total = float((L**2).sum())
    alpha, fve = [], []
    for k in freqs:
        v = cos_abc(p, k)  # cos(w_k (a + b - c)) on the whole grid
        a_k = float((L * v).sum() / (v**2).sum())
        alpha.append(a_k)
        fve.append(a_k**2 * float((v**2).sum()) / total)
    return LogitFit(freqs, alpha, float(sum(fve)), fve)
```

Two details matter. The cross-entropy is computed in double precision: once the training loss drops below $10^{-7}$, single-precision `log_softmax` rounds many losses to zero and spurious spikes appear. And the test suite checks every analysis tool on Fourier structures planted by hand, with a known answer, before it is used on the network.

## Results

### The embedding: few frequencies and numbers on circles

At the start, all 56 frequencies weigh the same in the embedding. At the end, 3 of them hold 94.3% of its squared norm: the network has found by itself that it is enough to represent each number by a few angles.

<figure class="figura ancha">
<img src="/img/grokking-transformer/en/fig03_spectrum.png" alt="Norm of the embedding at each of the 56 frequencies, at the end and during training" loading="lazy">
<figcaption>Norm of the embedding at each frequency, at the end of training and throughout it. The key frequencies appear long before the network generalises.</figcaption>
</figure>

<figure class="figura ancha">
<img src="/img/grokking-transformer/en/fig04_circles.png" alt="The 113 numbers projected on the plane of each key frequency form circles" loading="lazy">
<figcaption>The embeddings of 0 to 112 projected on the plane of each key frequency. Going from one number to the next is a turn of k/113 of a revolution.</figcaption>
</figure>

### Neurons and attention

Of the 512 neurons, 411 group by frequency: more than 85% of the variation of each one is explained by terms of a single key frequency. Their activation pattern over the 12,769 pairs makes it visible.

<figure class="figura ancha">
<img src="/img/grokking-transformer/en/fig05_neurons.png" alt="Activation of four neurons over all pairs and size of each frequency group" loading="lazy">
<figcaption>Activation of one neuron of each group over all inputs (a, b), and number of neurons of each frequency.</figcaption>
</figure>

The attention can be read too. The query always comes from the same token, “=”, so the score a head gives to a position depends only on the number in it (plus a constant per position). That score is almost a cosine of a key frequency: $k = 1$ in heads 0 and 2 and $k = 8$ in heads 1 and 3, which explains between 75% and 92% of its variance. On average each head splits its attention evenly between $a$ and $b$ and almost ignores “=” (0.2%), so what it passes on is a mixture of the two numbers weighted by a cosine of each: the material the neurons then multiply. All four heads are needed: without any one of them the model drops to between 44% and 61% accuracy.

<figure class="figura ancha">
<img src="/img/grokking-transformer/en/fig06_attention.png" alt="Attention score of each head for each number, ordered by the angle of its frequency" loading="lazy">
<figcaption>Score that each head gives, from “=”, to each number, with the numbers ordered by their angle at the head’s frequency, and the best-fitting cosine.</figcaption>
</figure>

### The logits: a sum of cosines

| $k$ | Neurons | $\alpha_k$ | Variance of the logits explained |
|---:|---:|---:|---:|
| 1 | 91 | 36.37 | 56.2% |
| 8 | 156 | 14.08 | 8.4% |
| 21 | 164 | 28.33 | 34.1% |

Together, the 3 frequencies explain 98.8% of the variance of the logits, and a fit with all 56 frequencies explains the same: the network uses no other. The formula alone, with those 3 numbers and no network, gets 100% of the pairs right.

<figure class="figura ancha">
<img src="/img/grokking-transformer/en/fig07_logits.png" alt="Logits of the network for one pair against the cosine formula, and the contribution of each frequency" loading="lazy">
<figcaption>Logits of the network for a = 37 and b = 91 against the formula, and the contribution of each frequency: all of them peak at the right answer, 15, and elsewhere they disagree and cancel out.</figcaption>
</figure>

### Ablations

If the explanation is right, removing the key frequencies should destroy the model, and keeping only them should not hurt it. That is what happens:

<figure class="figura ancha">
<img src="/img/grokking-transformer/en/fig08_ablations.png" alt="Accuracy and loss of the model after each ablation" loading="lazy">
<figcaption>Ablations of the final model, evaluated on the 12,769 pairs. In blue, the interventions that keep the key frequencies, and in orange, those that remove them.</figcaption>
</figure>

With the embedding reduced to the constant and the 3 key frequencies (7 of its 113 directions) the model still gets 100% of the pairs right. Without them it gets 0.9%, the same as chance (1 in 113). The output behaves the same way: if the neurons keep only their mean and their $\cos/\sin(w_k(a+b))$ part at the key frequencies, the model stays at 100%, and if that part is removed from the logits it falls to 3.3%. The 101 neurons with no frequency can be switched off without losing accuracy. Switching off one frequency group leaves between 71% and 93%, because the frequencies share the work.

### What happens during grokking

The progress measures split training into three phases:

1. **Memorisation** (up to epoch 1,200): the network gets the whole training set right from epoch 150 and its loss keeps falling, the test loss rises and the excluded loss falls with the training loss. The network learns the data without the circuit.
2. **Circuit formation** (up to epoch 6,600): the test accuracy barely moves, but the restricted loss falls, the excluded loss rises and the spectrum concentrates. The general algorithm is built next to the memorised table.
3. **Clean-up** (up to epoch 7,600): weight decay removes the memory, which only added noise on the test set. The test loss falls by several orders of magnitude and the sum of squared weights drops from 3,629 to 876.

<figure class="figura ancha">
<img src="/img/grokking-transformer/en/fig09_progress.png" alt="Restricted and excluded losses, concentration of the spectrum and weight norm during training" loading="lazy">
<figcaption>Progress measures during training. The grey bands mark memorisation and clean-up.</figcaption>
</figure>

The jump in test accuracy is therefore the visible end of a gradual process.

### Weight decay, amount of data and seeds

Without weight decay ($\lambda = 0$) the model memorises just as fast but does not generalise: in 10,000 epochs it does not pass 3.1% on test. With $\lambda = 0.3$ it is still at 11.9% after 15,000 epochs. With $\lambda = 1$ it reaches 99.5% at epoch 6,800 and with $\lambda = 3$, at epoch 1,400. This is what the explanation predicts: weight decay is what makes the memorised solution, which needs larger weights, stop paying off. Data work the other way round: with 20% of the pairs the network does not generalise in 15,000 epochs, with 30% it takes 6,800, and from 40% on the plateau almost disappears (1,150 epochs with 40% and 650 with 70%), because memorising more examples costs more than learning the algorithm.

<figure class="figura ancha">
<img src="/img/grokking-transformer/en/fig02_sweeps.png" alt="Test accuracy with several weight decays and epochs to generalise against the fraction of data" loading="lazy">
<figcaption>Left: test accuracy with several weight decays (each run stops when it reaches 99.5%). Right: epochs to 99.5% test accuracy against the fraction of pairs used for training.</figcaption>
</figure>

With two other seeds (another initialisation and another split of the data) the network reaches the same algorithm with other frequencies: 1, 30, 32, 41 and 47 in one, and 3, 27, 52 and 53 in the other. The cosine formula explains 92% and 91% of their logits (these runs stop as soon as they get the whole test set right, before clean-up). Which frequencies it picks is arbitrary: multiplying by $k$ is a symmetry of $\mathbb Z_{113}$ and no frequency is better than another. When it generalises also changes: at epoch 4,400 with one seed and at epoch 10,500 with the other.

<figure class="figura ancha">
<img src="/img/grokking-transformer/en/fig10_seeds.png" alt="Spectrum of the embedding with three different seeds" loading="lazy">
<figcaption>Norm of the embedding at each frequency with three seeds. The frequencies change, the algorithm does not.</figcaption>
</figure>

## Conclusions

On a problem small enough to check everything, mechanistic interpretability delivers what it promises: an algorithm read off the weights, ablations that confirm it causally, and measures that track its formation before it shows in the usual metrics. It also explains grokking in this case: the network first finds the solution that is easiest to reach, a memorised table, and weight decay then pushes it towards the one that achieves the same margin with smaller weights, which is the general algorithm. The limit is just as clear: this is a toy problem with a known answer, and it is not obvious how to scale the method to networks whose algorithms we cannot guess. Not even the algorithm is universal: other variants of the architecture learn a different one ("pizza" instead of "clock", Zhong et al., 2023).
