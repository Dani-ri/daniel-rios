---
layout: ../../../layouts/ProjectLayout.astro
slug: grafos-dijkstra-prim
resumen: GAMS es un lenguaje para escribir modelos de optimización, no algoritmos. Aun así, programé en él los algoritmos de Dijkstra y de Prim de forma general, separados de los datos, con una traza de cada iteración, y los apliqué a dos problemas de la biblioteca de la asignatura.
datos: problema 4 (parque de la Fuenfría, 6 nodos) y problema 8 (red telefónica, 5 ciudades)
---

<div class="resultados">

Resultados

- Caminos mínimos desde la entrada del parque: A a distancia 2, B a 4, C a 4, D a 7 y E a 8.
- Red mínima que une las seis estaciones del parque: **9 km**, con las aristas O-A, A-B, B-C, C-D y D-E.
- Red telefónica mínima entre las cinco ciudades: longitud **30**, con las líneas 1-2, 1-3, 3-5 y 4-5.

</div>

## El problema

Dos problemas clásicos sobre grafos con pesos:

- **Caminos mínimos desde un origen.** En una red dirigida con distancias $d_{ij}\ge0$, hallar el camino más corto desde un nodo $s$ hasta todos los demás. En el problema 4a, las carreteras de un solo sentido de un parque, desde la entrada O hasta cinco lugares de interés.
- **Árbol generador de peso mínimo.** En un grafo no dirigido y conexo, elegir aristas que unan todos los nodos con el menor peso total. En el problema 4b sirve para tender líneas siguiendo las carreteras y conectar las seis estaciones del parque, y en el problema 8, para comunicar cinco ciudades con un coste proporcional a la longitud tendida.

## Matemáticas

### Dijkstra

Mantiene una etiqueta $u_j$ (la mejor distancia conocida de $s$ a $j$), un predecesor $\mathrm{pred}(j)$, el conjunto $P$ de nodos permanentes y el de transitorios $T$:

1. $u_s=0$, $u_j=d_{sj}$ ($\infty$ si no hay arco), $P=\{s\}$, $T=V\setminus\{s\}$.
2. Elegir $k\in T$ con $u_k$ mínima y hacerlo permanente. Si $T=\emptyset$, parar.
3. Para cada $j\in T$: si $u_k+d_{kj}<u_j$, hacer $u_j=u_k+d_{kj}$ y $\mathrm{pred}(j)=k$. Volver al paso 2.

<div class="caja teorema">

**Por qué funciona.** Con distancias no negativas, cuando $k$ tiene la menor etiqueta de $T$ ningún otro camino puede llegar a él más barato: cualquier camino alternativo tiene que salir de $P$ por algún nodo de $T$ cuya etiqueta ya es al menos $u_k$, y el resto del camino no resta. Su etiqueta es definitiva. La complejidad es $O(n^2)$.

</div>

### Prim

Hace crecer un árbol desde un nodo inicial. Con $C$ los nodos ya conectados y $\bar C$ los que faltan, en cada paso se añade la arista de menor peso entre $C$ y $\bar C$, hasta tener $n-1$ aristas.

<div class="caja teorema">

**Propiedad del corte.** Para cualquier partición $(C,\bar C)$ de los nodos, la arista más barata que la cruza pertenece a algún árbol generador mínimo. Si un árbol óptimo no la contuviera, al añadirla se formaría un ciclo que cruza el corte por otra arista al menos igual de cara. Cambiando una por otra se obtiene un árbol que no es peor. Aplicada en cada paso de Prim, demuestra que el árbol final es óptimo.

</div>

Es el mismo algoritmo que dibuja el fondo de esta web: en cada fotograma se calcula el árbol generador mínimo de los puntos con Prim.

## Implementación

GAMS no tiene listas ni colas de prioridad. Trabaja con **conjuntos** y **parámetros** indexados, y las operaciones naturales son sumas, mínimos y bucles sobre conjuntos. Los conjuntos dinámicos `conect(i)` y `noconect(i)` hacen de $C$ y $\bar C$, y el mínimo sobre las aristas que cruzan el corte es una sola expresión `smin`:

<div class="code-file">prim.gms (bucle principal, sin la traza)</div>

```text
While(card(noconect) > 0,

* PASO 2. Arista de menor peso entre un nodo de C y uno de C barra
   wmin = smin((i,j)$(conect(i) and noconect(j) and arista(i,j)), w(i,j));
   abort$(wmin = inf) 'El grafo no es conexo';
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

Cada algoritmo está en su propio fichero y no contiene datos de ningún problema. Cada ejercicio es un fichero corto que define los nodos y las distancias e incluye el algoritmo:

<div class="code-file">prim_p4b.gms (sin la cabecera)</div>

```text
$setGlobal inicio O
$setGlobal traza traza_p4b.txt

Set i 'estaciones' / O, A, B, C, D, E /;
Alias (i, j);

Parameter dist(i,j) 'longitud de la carretera entre i y j'
   / O.A 2, O.B 5, O.C 4, C.B 1, A.B 2
     A.D 8, B.D 4, C.D 3, E.D 1, C.E 4 /;

$include prim.gms
```

Los programas comprueban sus hipótesis (distancias no negativas en Dijkstra, grafo conexo en Prim), simetrizan los pesos cuando el grafo es no dirigido y escriben una traza con el estado de cada iteración. Al final, Dijkstra reconstruye cada camino hacia atrás con los predecesores y lo escribe en orden junto con su coste.

## Resultados

### Problema 4a: caminos mínimos desde la entrada

| Iteración | $k$ | A | B | C | D | E |
|---|---|---|---|---|---|---|
| 0 | | 2/O | 5/O | 4/O | $\infty$ | $\infty$ |
| 1 | A | **2/O** | 4/A | 4/O | 10/A | $\infty$ |
| 2 | B | **2/O** | **4/A** | 4/O | 8/B | $\infty$ |
| 3 | C | **2/O** | **4/A** | **4/O** | 7/C | 8/C |
| 4 | D | **2/O** | **4/A** | **4/O** | **7/C** | 8/C |
| 5 | E | **2/O** | **4/A** | **4/O** | **7/C** | **8/C** |

Cada celda es $u_j/\mathrm{pred}(j)$ al final de la iteración. En color, los nodos permanentes. En la iteración 2 hay empate entre B y C y se elige B, aunque elegir C daría las mismas distancias.

<figure class="figura estrecha">
<img src="/img/grafos-dijkstra-prim/fig_p4a.png" alt="Árbol de caminos mínimos del parque desde la entrada O" loading="lazy">
<figcaption>Árbol de caminos mínimos desde O. Entre corchetes, la distancia final de cada nodo.</figcaption>
</figure>

### Problema 4b: red mínima del parque

| Paso | Aristas candidatas | Elegida |
|---|---|---|
| 2 | O-A 2, O-B 5, O-C 4 | O-A (2) |
| 3 | O-B 5, O-C 4, A-B 2, A-D 8 | A-B (2) |
| 4 | O-C 4, A-D 8, B-C 1, B-D 4 | B-C (1) |
| 5 | A-D 8, B-D 4, C-D 3, C-E 4 | C-D (3) |
| 6 | C-E 4, D-E 1 | D-E (1) |

Longitud total: $2+2+1+3+1 = 9$ km.

<figure class="figura estrecha">
<img src="/img/grafos-dijkstra-prim/fig_p4b.png" alt="Árbol generador mínimo del parque" loading="lazy">
<figcaption>Árbol generador mínimo del parque, de 9 km.</figcaption>
</figure>

### Problema 8: red telefónica

Con Prim desde la ciudad 1 sobre el grafo completo de cinco ciudades se eligen 1-2 (5), 1-3 (10), 3-5 (5) y 5-4 (10), con una longitud total de 30.

<figure class="figura estrecha">
<img src="/img/grafos-dijkstra-prim/fig_p8.png" alt="Árbol generador mínimo de la red telefónica" loading="lazy">
<figcaption>Red telefónica de longitud mínima entre las cinco ciudades.</figcaption>
</figure>

## Conclusiones

Escribir estos algoritmos en GAMS obliga a pensarlos en términos de conjuntos: el corte de Prim es literalmente un par de conjuntos dinámicos y el paso voraz es un mínimo sobre un dominio filtrado. Separar el algoritmo de los datos con `$include` permite reutilizar el mismo fichero para cualquier grafo, y la traza deja comprobar cada iteración contra la resolución a mano.
