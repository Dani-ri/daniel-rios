---
layout: ../../../../layouts/ProjectLayout.astro
slug: grafos-dijkstra-prim
resumen: GAMS is a language for writing optimization models, not algorithms. Even so, I programmed Dijkstra's and Prim's algorithms in it, in a general way, separate from the data and with a trace of every iteration, and applied them to two problems from the course's problem set.
datos: problem 4 (Fuenfría park, 6 nodes) and problem 8 (telephone network, 5 cities)
---

<div class="resultados">

Results

- Shortest paths from the park entrance: A at distance 2, B at 4, C at 4, D at 7 and E at 8.
- Minimum network connecting the park's six stations: **9 km**, with edges O-A, A-B, B-C, C-D and D-E.
- Minimum telephone network between the five cities: length **30**, with lines 1-2, 1-3, 3-5 and 4-5.

</div>

## The problem

Two classic problems on weighted graphs:

- **Shortest paths from a source.** In a directed network with distances $d_{ij}\ge0$, find the shortest path from a node $s$ to every other node. In problem 4a, the one-way roads of a park, from the entrance O to five points of interest.
- **Minimum spanning tree.** In a connected undirected graph, choose edges that join every node with the smallest total weight. In problem 4b it is used to lay lines along the roads connecting the park's six stations, and in problem 8, to connect five cities at a cost proportional to the length laid.

## Mathematics

### Dijkstra

It keeps a label $u_j$ (the best known distance from $s$ to $j$), a predecessor $\mathrm{pred}(j)$, the set $P$ of permanent nodes and the set $T$ of temporary ones:

1. $u_s=0$, $u_j=d_{sj}$ ($\infty$ if there is no arc), $P=\{s\}$, $T=V\setminus\{s\}$.
2. Choose $k\in T$ with the smallest $u_k$ and make it permanent. If $T=\emptyset$, stop.
3. For each $j\in T$: if $u_k+d_{kj}<u_j$, set $u_j=u_k+d_{kj}$ and $\mathrm{pred}(j)=k$. Go back to step 2.

<div class="caja teorema">

**Why it works.** With non-negative distances, when $k$ has the smallest label in $T$ no other path can reach it more cheaply: any alternative path has to leave $P$ through some node of $T$ whose label is already at least $u_k$, and the rest of the path cannot subtract anything. Its label is final. The complexity is $O(n^2)$.

</div>

### Prim

It grows a tree from a starting node. With $C$ the nodes already connected and $\bar C$ the remaining ones, at each step the lightest edge between $C$ and $\bar C$ is added, until there are $n-1$ edges.

<div class="caja teorema">

**Cut property.** For any partition $(C,\bar C)$ of the nodes, the cheapest edge crossing it belongs to some minimum spanning tree. If an optimal tree did not contain it, adding it would create a cycle that crosses the cut through another edge that is at least as expensive. Swapping one for the other gives a tree that is no worse. Applied at every step of Prim's algorithm, it proves that the final tree is optimal.

</div>

It is the same algorithm that draws the background of this website: every frame computes the minimum spanning tree of the points with Prim's algorithm.

## Implementation

GAMS has no lists or priority queues. It works with indexed **sets** and **parameters**, and its natural operations are sums, minima and loops over sets. The dynamic sets `conect(i)` and `noconect(i)` play the roles of $C$ and $\bar C$, and the minimum over the edges crossing the cut is a single `smin` expression:

<div class="code-file">prim.gms (main loop without the trace, comments translated)</div>

```text
While(card(noconect) > 0,

* STEP 2. Lightest edge between a node of C and a node of C-bar
   wmin = smin((i,j)$(conect(i) and noconect(j) and arista(i,j)), w(i,j));
   abort$(wmin = inf) 'The graph is not connected';
   nueva(i,j) = no;
   encontrada = 0;
   loop((i,j)$(conect(i) and noconect(j) and arista(i,j)),
      if(encontrada = 0 and w(i,j) = wmin,
         nueva(i,j) = yes;
         encontrada = 1;
      );
   );
   loop((i,j)$nueva(i,j),
      arbol(i,j) = yes;
      conect(j) = yes;
      noconect(j) = no;
      total = total + w(i,j);
   );
);
```

Each algorithm lives in its own file and contains no problem data. Each exercise is a short file that defines the nodes and distances and includes the algorithm:

<div class="code-file">prim_p4b.gms (without the header, descriptions translated)</div>

```text
$setGlobal inicio O
$setGlobal traza traza_p4b.txt

Set i 'stations' / O, A, B, C, D, E /;
Alias (i, j);

Parameter dist(i,j) 'length of the road between i and j'
   / O.A 2, O.B 5, O.C 4, C.B 1, A.B 2
     A.D 8, B.D 4, C.D 3, E.D 1, C.E 4 /;

$include prim.gms
```

The programs check their assumptions (non-negative distances for Dijkstra, a connected graph for Prim), symmetrize the weights when the graph is undirected, and write a trace with the state at every iteration. At the end, Dijkstra rebuilds each path backwards from the predecessors and writes it in order together with its cost.

## Results

### Problem 4a: shortest paths from the entrance

| Iteration | $k$ | A | B | C | D | E |
|---|---|---|---|---|---|---|
| 0 | | 2/O | 5/O | 4/O | $\infty$ | $\infty$ |
| 1 | A | **2/O** | 4/A | 4/O | 10/A | $\infty$ |
| 2 | B | **2/O** | **4/A** | 4/O | 8/B | $\infty$ |
| 3 | C | **2/O** | **4/A** | **4/O** | 7/C | 8/C |
| 4 | D | **2/O** | **4/A** | **4/O** | **7/C** | 8/C |
| 5 | E | **2/O** | **4/A** | **4/O** | **7/C** | **8/C** |

Each cell is $u_j/\mathrm{pred}(j)$ at the end of the iteration. Permanent nodes are highlighted. In iteration 2 there is a tie between B and C and B is chosen, although choosing C would give the same distances.

<figure class="figura estrecha">
<img src="/img/grafos-dijkstra-prim/fig_p4a.png" alt="Shortest-path tree of the park from the entrance O" loading="lazy">
<figcaption>Shortest-path tree from O. In brackets, the final distance of each node.</figcaption>
</figure>

### Problem 4b: minimum network for the park

| Step | Candidate edges | Chosen |
|---|---|---|
| 2 | O-A 2, O-B 5, O-C 4 | O-A (2) |
| 3 | O-B 5, O-C 4, A-B 2, A-D 8 | A-B (2) |
| 4 | O-C 4, A-D 8, B-C 1, B-D 4 | B-C (1) |
| 5 | A-D 8, B-D 4, C-D 3, C-E 4 | C-D (3) |
| 6 | C-E 4, D-E 1 | D-E (1) |

Total length: $2+2+1+3+1 = 9$ km.

<figure class="figura estrecha">
<img src="/img/grafos-dijkstra-prim/fig_p4b.png" alt="Minimum spanning tree of the park" loading="lazy">
<figcaption>Minimum spanning tree of the park, 9 km long.</figcaption>
</figure>

### Problem 8: telephone network

Running Prim from city 1 on the complete graph of five cities picks 1-2 (5), 1-3 (10), 3-5 (5) and 5-4 (10), for a total length of 30.

<figure class="figura estrecha">
<img src="/img/grafos-dijkstra-prim/fig_p8.png" alt="Minimum spanning tree of the telephone network" loading="lazy">
<figcaption>Minimum-length telephone network between the five cities.</figcaption>
</figure>

## Conclusions

Writing these algorithms in GAMS forces you to think of them in terms of sets: Prim's cut is literally a pair of dynamic sets and the greedy step is a minimum over a filtered domain. Separating the algorithm from the data with `$include` makes it possible to reuse the same file for any graph, and the trace lets you check every iteration against the solution by hand.
