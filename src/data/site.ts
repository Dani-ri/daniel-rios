// =========================================================================
// Datos de la web: asignaturas, áreas, proyectos y notas, en español e inglés.
//
// La portada, la página /proyectos, las páginas de asignatura y la
// navegación de cada proyecto se generan a partir de aquí.
//
// Hay dos tipos de proyecto:
//   - Principales (tienen `principal`): salen grandes en la portada y viven en
//       src/pages/proyectos/<slug>.md  y  src/pages/en/projects/<slug>.md
//   - Entregas de una asignatura (sin `principal`): viven dentro de su asignatura,
//       src/pages/asignaturas/<asignatura>/<slug>.md  y  src/pages/en/courses/<asignatura>/<slug>.md
// La dirección de cada uno la calcula projectUrl(), más abajo.
// Todo texto visible va como { es: '...', en: '...' }.
// =========================================================================

import type { L, Lang } from '../i18n/ui';

export const site = {
  name: 'Daniel Ríos Palencia',
  email: 'driospalencia@gmail.com',
  github: 'https://github.com/Dani-ri',
};

// -------------------------------------------------------------------------
// Asignaturas del máster. Cada una tiene su página en
// src/pages/asignaturas/<slug>.md y src/pages/en/courses/<slug>.md
// -------------------------------------------------------------------------

export interface Course {
  slug: string;
  name: L;
  short: L; // una frase para el índice
  color: string; // color de tiza de la asignatura
}

export const courses: Course[] = [
  {
    slug: 'tao',
    name: { es: 'Técnicas Avanzadas de Optimización', en: 'Advanced Optimization Techniques' },
    short: {
      es: 'Heurísticas, metaheurísticas y programación lineal para problemas combinatorios y geométricos.',
      en: 'Heuristics, metaheuristics and linear programming for combinatorial and geometric problems.',
    },
    color: '#f2d06b',
  },
  {
    slug: 'mdl',
    name: { es: 'Modelos Deterministas en Logística', en: 'Deterministic Models in Logistics' },
    short: {
      es: 'Grafos, localización y rutas: programación entera escrita y resuelta en GAMS.',
      en: 'Graphs, facility location and routing: integer programming written and solved in GAMS.',
    },
    color: '#8ec5e8',
  },
  {
    slug: 'mna',
    name: { es: 'Métodos Numéricos Avanzados', en: 'Advanced Numerical Methods' },
    short: {
      es: 'Ecuaciones diferenciales: volúmenes finitos, elementos finitos y el método del disparo en MATLAB.',
      en: 'Differential equations: finite volumes, finite elements and the shooting method in MATLAB.',
    },
    color: '#f1a7a0',
  },
  {
    slug: 'eamd',
    name: { es: 'Estadística Aplicada y Minería de Datos', en: 'Applied Statistics and Data Mining' },
    short: {
      es: 'Series temporales con la metodología Box-Jenkins y análisis crítico de datos.',
      en: 'Time series with the Box-Jenkins methodology and critical data analysis.',
    },
    color: '#a7dbb1',
  },
];

// -------------------------------------------------------------------------
// Proyectos
// -------------------------------------------------------------------------

export interface Principal {
  orden: number; // posición entre los principales (1 = el primero)
  pitch: L; // dos o tres frases que venden el proyecto en la portada
  cifras: { value: L; label: L }[]; // tres o cuatro números clave
  imagen: string | L; // imagen de la portada, en public/ (una para los dos idiomas o una por idioma)
  imagenAlt: L;
  imagenFoto?: boolean; // true si es una foto (sin fondo de papel)
  descargas?: { label: L; href: string }[]; // PDF de la memoria, presentación...
}

export interface Project {
  slug: string;
  /** slug de la asignatura del máster; si no tiene (el TFG), se usa `context` */
  course?: string;
  /** de dónde sale el proyecto cuando no es de una asignatura del máster */
  context?: L;
  /** color propio cuando no hay asignatura */
  color?: string;
  /** si lo tiene, es un proyecto principal: sale grande en la portada y en /proyectos */
  principal?: Principal;
  kind: L; // "Práctica 1", "Trabajo final"...
  date?: string; // 'AAAA-MM'
  title: L;
  short: L;
  result: { value: L; label: L }; // la cifra que resume el trabajo
  tools: L<string[]>;
}

export const projects: Project[] = [
  // ---------------- Trabajo de fin de grado ----------------
  {
    slug: 'tfg-srgan',
    principal: {
      orden: 1,
      pitch: {
        es: 'Mi trabajo de fin de grado, de la teoría a una red que funciona. Demuestro por qué el juego entre el generador y el discriminador de una GAN tiene como óptimo exactamente la distribución de los datos, y entreno una SRGAN que recibe una foto pequeña y devuelve otra con cuatro veces más resolución por lado y texturas realistas.',
        en: 'My bachelor’s thesis, from theory to a working network. I prove why the game between the generator and the discriminator of a GAN has the data distribution as its exact optimum, and I train an SRGAN that takes a small photo and returns one with four times the resolution per side and realistic textures.',
      },
      cifras: [
        { value: { es: '×16', en: '×16' }, label: { es: 'píxeles por imagen', en: 'pixels per image' } },
        { value: { es: '800', en: '800' }, label: { es: 'imágenes de entrenamiento (DIV2K)', en: 'training images (DIV2K)' } },
        { value: { es: '2 100', en: '2,100' }, label: { es: 'épocas de entrenamiento', en: 'training epochs' } },
        { value: { es: '≈11 h', en: '≈11 h' }, label: { es: 'en un servidor externo', en: 'on an external server' } },
      ],
      imagen: '/img/tfg-srgan/escaparate_sr.jpg',
      imagenAlt: {
        es: 'Foto ampliada ×4 por la SRGAN: un coche antiguo delante de un escaparate',
        en: 'Photo upscaled ×4 by the SRGAN: a vintage car in front of a shop window',
      },
      imagenFoto: true,
      descargas: [
        { label: { es: 'Memoria (PDF)', en: 'Thesis (PDF, in Spanish)' }, href: '/docs/TFG_Daniel_Rios_Palencia.pdf' },
      ],
    },
    context: {
      es: 'Trabajo de fin de grado, Universidad Autónoma de Madrid',
      en: 'Bachelor’s thesis, Universidad Autónoma de Madrid',
    },
    color: '#c9b6f2',
    kind: { es: 'Grado en Matemáticas, curso 2024-2025', en: 'BSc in Mathematics, 2024-2025' },
    title: {
      es: 'GANs para superresolución fotorrealista',
      en: 'GANs for photorealistic super-resolution',
    },
    short: {
      es: 'La teoría de las redes neuronales y de las redes generativas antagónicas, y una SRGAN entrenada para multiplicar por 16 los píxeles de una foto.',
      en: 'The theory behind neural networks and generative adversarial networks, and an SRGAN trained to multiply the pixels of a photo by 16.',
    },
    result: { value: { es: '×16', en: '×16' }, label: { es: 'píxeles por imagen', en: 'pixels per image' } },
    tools: {
      es: ['Python', 'tensorlayer/SRGAN', 'Servidor externo', 'LaTeX'],
      en: ['Python', 'tensorlayer/SRGAN', 'External server', 'LaTeX'],
    },
  },

  // ---------------- Proyecto personal: finanzas cuantitativas ----------------
  {
    slug: 'autocallable-heston',
    principal: {
      orden: 4,
      pitch: {
        es: 'Valoro una nota autocancelable Phoenix a tres años, el producto estructurado más vendido en Europa, bajo el modelo de volatilidad estocástica de Heston. Calibro el modelo con un gradiente analítico y valoro la nota con Monte Carlo y con una ecuación en derivadas parciales, que coinciden dentro de un céntimo. Muestro que Black-Scholes se equivoca en 2.1 puntos y simulo la cobertura del banco emisor.',
        en: 'I price a three-year Phoenix autocallable note, the most widely sold structured product in Europe, under the Heston stochastic-volatility model. I calibrate the model with an analytic gradient and price the note with Monte Carlo and with a partial differential equation, which agree to within one cent. I show that Black-Scholes is off by 2.1 points and simulate the issuing bank’s hedge.',
      },
      cifras: [
        { value: { es: '1.60 %', en: '1.60%' }, label: { es: 'cupón justo trimestral', en: 'fair quarterly coupon' } },
        { value: { es: '±0.01', en: '±0.01' }, label: { es: 'Monte Carlo frente a EDP, sobre 100', en: 'Monte Carlo vs PDE, per 100' } },
        { value: { es: '2.1', en: '2.1' }, label: { es: 'puntos de error de Black-Scholes', en: 'points of Black-Scholes error' } },
        { value: { es: '−69 %', en: '−69%' }, label: { es: 'error de cobertura con delta-vega frente a delta', en: 'hedging error with delta-vega vs delta' } },
      ],
      imagen: { es: '/img/autocallable-heston/es/fig09_greeks.png', en: '/img/autocallable-heston/en/fig09_greeks.png' },
      imagenAlt: {
        es: 'Valor, delta, gamma y sensibilidad a la varianza de la nota en función del índice',
        en: 'Value, delta, gamma and variance sensitivity of the note as functions of the index',
      },
      descargas: [
        {
          label: { es: 'Documento técnico (PDF, en inglés)', en: 'Technical note (PDF)' },
          href: '/docs/Daniel_Rios_autocallable_heston.pdf',
        },
        { label: { es: 'Código en GitHub', en: 'Code on GitHub' }, href: 'https://github.com/Dani-ri/heston-autocallable' },
      ],
    },
    context: {
      es: 'Proyecto personal de finanzas cuantitativas',
      en: 'Personal quantitative-finance project',
    },
    color: '#8fd3c8',
    kind: { es: 'Valoración de derivados', en: 'Derivatives pricing' },
    date: '2026-12',
    title: {
      es: 'Una nota autocancelable bajo el modelo de Heston',
      en: 'An autocallable note under the Heston model',
    },
    short: {
      es: 'Calibración con gradiente analítico, Monte Carlo y una EDP en dos dimensiones que coinciden al céntimo, griegas, riesgo de modelo y cobertura de una Phoenix con memoria.',
      en: 'Calibration with an analytic gradient, Monte Carlo and a 2D PDE that agree to the cent, Greeks, model risk and hedging of a Phoenix note with memory.',
    },
    result: { value: { es: '±0.01', en: '±0.01' }, label: { es: 'Monte Carlo frente a EDP', en: 'Monte Carlo vs PDE' } },
    tools: {
      es: ['Python', 'NumPy', 'SciPy', 'pytest', 'LaTeX'],
      en: ['Python', 'NumPy', 'SciPy', 'pytest', 'LaTeX'],
    },
  },

  // ---------------- Proyecto personal: inteligencia artificial ----------------
  {
    slug: 'grokking-transformer',
    principal: {
      orden: 5,
      pitch: {
        es: 'Entreno desde cero un transformer que aprende a sumar módulo 113 y después lo abro para leer el algoritmo que ha encontrado. La red memoriza los datos en 150 épocas y no generaliza hasta la 6 700 (grokking). Con la transformada de Fourier discreta demuestro que suma girando los números sobre círculos y elige la respuesta con una suma de tres cosenos, y lo confirmo con ablaciones y con medidas de progreso que anticipan la generalización.',
        en: 'I train a transformer from scratch to add modulo 113 and then open it up to read the algorithm it found. The network memorises the data in 150 epochs and does not generalise until epoch 6,700 (grokking). With the discrete Fourier transform I show that it adds by rotating the numbers on circles and picks the answer with a sum of three cosines, and I confirm it with ablations and with progress measures that anticipate generalisation.',
      },
      cifras: [
        { value: { es: '3 de 56', en: '3 of 56' }, label: { es: 'frecuencias de Fourier que usa la red', en: 'Fourier frequencies the network uses' } },
        { value: { es: '98.8 %', en: '98.8%' }, label: { es: 'de la varianza de los logits explicada por 3 cosenos', en: 'of the logit variance explained by 3 cosines' } },
        { value: { es: '6 700', en: '6,700' }, label: { es: 'épocas hasta generalizar (memoriza en 150)', en: 'epochs to generalise (memorised by 150)' } },
        { value: { es: '7 de 113', en: '7 of 113' }, label: { es: 'direcciones del embedding que bastan para acertar el 100 %', en: 'embedding directions that suffice for 100% accuracy' } },
      ],
      imagen: '/img/grokking-transformer/portada.png',
      imagenAlt: {
        es: 'Los 113 números en el círculo de una frecuencia de Fourier y la activación de una neurona sobre todos los pares (a, b)',
        en: 'The 113 numbers on the circle of one Fourier frequency and the activation of one neuron over all pairs (a, b)',
      },
      descargas: [
        {
          label: { es: 'Nota técnica (PDF, en inglés)', en: 'Technical note (PDF)' },
          href: '/docs/Daniel_Rios_grokking_transformer.pdf',
        },
        // Cuando exista el repositorio, añade aquí:
        // { label: { es: 'Código en GitHub', en: 'Code on GitHub' }, href: 'https://github.com/Dani-ri/grokking-modular-addition' },
      ],
    },
    context: {
      es: 'Proyecto personal de inteligencia artificial',
      en: 'Personal artificial-intelligence project',
    },
    color: '#f5b97a',
    kind: { es: 'Interpretabilidad mecanicista', en: 'Mechanistic interpretability' },
    date: '2026-12',
    title: {
      es: 'Abrir la caja negra de un transformer',
      en: 'Opening the black box of a transformer',
    },
    short: {
      es: 'Un transformer que aprende a sumar módulo 113 con grokking, y el algoritmo de Fourier que esconde, leído de los pesos y confirmado con ablaciones.',
      en: 'A transformer that learns modular addition by grokking, and the Fourier algorithm it hides, read off its weights and confirmed with ablations.',
    },
    result: { value: { es: '98.8 %', en: '98.8%' }, label: { es: 'de los logits explicado por 3 cosenos', en: 'of the logits explained by 3 cosines' } },
    tools: {
      es: ['Python', 'PyTorch', 'NumPy', 'pytest', 'LaTeX'],
      en: ['Python', 'PyTorch', 'NumPy', 'pytest', 'LaTeX'],
    },
  },

  // ---------------- Técnicas Avanzadas de Optimización ----------------
  {
    slug: 'scp-heuristicos',
    course: 'tao',
    kind: { es: 'Práctica 1', en: 'Assignment 1' },
    date: '2026-11',
    title: {
      es: 'Heurísticos voraces para el problema de cubrimiento',
      en: 'Greedy heuristics for the set covering problem',
    },
    short: {
      es: 'Ocho algoritmos voraces programados en C sobre una instancia de 500 filas y 10 000 columnas, con la garantía de Chvátal y la eliminación de redundantes.',
      en: 'Eight greedy algorithms written in C on an instance with 500 rows and 10,000 columns, with Chvátal’s guarantee and redundancy elimination.',
    },
    result: { value: { es: '7.37 %', en: '7.37%' }, label: { es: 'sobre el óptimo', en: 'above the optimum' } },
    tools: {
      es: ['C', 'matrices dispersas', 'HiGHS como referencia'],
      en: ['C', 'sparse matrices', 'HiGHS as reference'],
    },
  },
  {
    slug: 'centro-chebyshev',
    course: 'tao',
    kind: { es: 'Práctica 2', en: 'Assignment 2' },
    date: '2026-12',
    title: { es: 'Centro de Chebyshev de un polígono', en: 'The Chebyshev center of a polygon' },
    short: {
      es: 'La mayor bola dentro de un poliedro como un problema lineal en tres variables, con certificado dual y una comprobación sin resolvedor.',
      en: 'The largest ball inside a polyhedron as a linear program in three variables, with a dual certificate and a check that needs no solver.',
    },
    result: {
      value: { es: 'error < 2·10⁻¹⁵', en: 'error < 2·10⁻¹⁵' },
      label: { es: 'frente a la solución exacta', en: 'against the exact solution' },
    },
    tools: { es: ['Python', 'SciPy (HiGHS)', 'SymPy'], en: ['Python', 'SciPy (HiGHS)', 'SymPy'] },
  },
  {
    slug: 'seguridad-tabla',
    course: 'tao',
    kind: { es: 'Práctica 3', en: 'Assignment 3' },
    date: '2026-12',
    title: { es: 'Seguridad de una tabla estadística', en: 'Auditing a statistical table' },
    short: {
      es: '42 problemas lineales para saber qué celdas ocultas puede averiguar un intruso, explicados con los ciclos y puentes de un grafo bipartito.',
      en: '42 linear programs to find out which hidden cells an intruder can recover, explained with the cycles and bridges of a bipartite graph.',
    },
    result: { value: { es: '3 celdas', en: '3 cells' }, label: { es: 'desprotegidas', en: 'left unprotected' } },
    tools: {
      es: ['Python', 'SciPy (HiGHS)', 'flujo máximo'],
      en: ['Python', 'SciPy (HiGHS)', 'maximum flow'],
    },
  },
  {
    slug: 'scp-metaheuristicas',
    principal: {
      orden: 3,
      pitch: {
        es: 'Un problema NP-duro con 10 000 variables binarias y tres metaheurísticas programadas en C, en pareja: GRASP, búsqueda tabú y búsqueda en entorno variable, calibradas y comparadas con el mismo tiempo de CPU. La búsqueda tabú que cruza la frontera de la factibilidad se queda a un 0.55 % del óptimo, y el trabajo explica por qué: es la única que llega a soluciones con la estructura del óptimo.',
        en: 'An NP-hard problem with 10,000 binary variables and three metaheuristics written in C as a pair project: GRASP, tabu search and variable neighbourhood search, tuned and compared with the same CPU time. The tabu search that crosses the feasibility boundary gets within 0.55% of the optimum, and the project explains why: it is the only one that reaches solutions with the structure of the optimum.',
      },
      cifras: [
        { value: { es: '0.55 %', en: '0.55%' }, label: { es: 'del óptimo con la búsqueda tabú', en: 'from the optimum with tabu search' } },
        { value: { es: '1.51 %', en: '1.51%' }, label: { es: 'de media en seis instancias', en: 'on average over six instances' } },
        { value: { es: '10 000', en: '10,000' }, label: { es: 'variables binarias, 500 restricciones', en: 'binary variables, 500 constraints' } },
        { value: { es: '≈1.4 M', en: '≈1.4 M' }, label: { es: 'iteraciones en 60 s de CPU', en: 'iterations in 60 s of CPU time' } },
      ],
      imagen: '/img/scp-metaheuristicas/estructura_soluciones.png',
      imagenAlt: {
        es: 'Coste de las soluciones frente al número medio de filas que cubre cada columna',
        en: 'Cost of the solutions against the mean number of rows covered by each column',
      },
      descargas: [
        { label: { es: 'Informe (PDF)', en: 'Report (PDF, in Spanish)' }, href: '/docs/scp-metaheuristicas-informe.pdf' },
        { label: { es: 'Presentación (PDF)', en: 'Slides (PDF, in Spanish)' }, href: '/docs/scp-metaheuristicas-presentacion.pdf' },
      ],
    },
    course: 'tao',
    kind: { es: 'Trabajo en pareja', en: 'Pair project' },
    date: '2026-12',
    title: {
      es: 'Metaheurísticas para el problema de cubrimiento',
      en: 'Metaheuristics for the set covering problem',
    },
    short: {
      es: 'Búsqueda tabú con soluciones infactibles penalizadas, VNS y GRASP, calibradas y comparadas con el mismo tiempo de CPU en seis instancias.',
      en: 'Tabu search with penalized infeasible solutions, VNS and GRASP, tuned and compared under the same CPU time on six instances.',
    },
    result: { value: { es: '0.55 %', en: '0.55%' }, label: { es: 'sobre el óptimo', en: 'above the optimum' } },
    tools: { es: ['C', 'Python', 'bash'], en: ['C', 'Python', 'bash'] },
  },

  // ---------------- Modelos Deterministas en Logística ----------------
  {
    slug: 'grafos-dijkstra-prim',
    course: 'mdl',
    kind: { es: 'Entrega de grafos', en: 'Graphs assignment' },
    date: '2026-11',
    title: { es: 'Dijkstra y Prim programados en GAMS', en: 'Dijkstra and Prim programmed in GAMS' },
    short: {
      es: 'Caminos mínimos y árboles generadores mínimos escritos como algoritmos generales en un lenguaje pensado para modelos, no para bucles.',
      en: 'Shortest paths and minimum spanning trees written as general algorithms in a language designed for models, not loops.',
    },
    result: { value: { es: '9 km', en: '9 km' }, label: { es: 'red mínima del parque', en: 'minimum park network' } },
    tools: { es: ['GAMS'], en: ['GAMS'] },
  },
  {
    slug: 'localizacion-almacenes',
    course: 'mdl',
    kind: { es: 'Ejercicio', en: 'Exercise' },
    title: {
      es: 'Localización de almacenes con costes fijos',
      en: 'Warehouse location with fixed costs',
    },
    short: {
      es: 'Un modelo entero mixto de localización con capacidades, resuelto con Solver de Excel y con GAMS, y la interpretación de por qué sale lo que sale.',
      en: 'A capacitated mixed-integer location model, solved with Excel Solver and with GAMS, and an explanation of why the answer is what it is.',
    },
    result: { value: { es: '30 500', en: '30,500' }, label: { es: 'u.m. al mes', en: 'm.u. per month' } },
    tools: { es: ['GAMS', 'Solver de Excel'], en: ['GAMS', 'Excel Solver'] },
  },
  {
    slug: 'rutas-vrp',
    course: 'mdl',
    kind: { es: 'Ejercicio VRP 2026', en: 'VRP exercise 2026' },
    date: '2026-12',
    title: {
      es: 'Rutas con entregas, recogidas y ventanas de tiempo',
      en: 'Routing with deliveries, pickups and time windows',
    },
    short: {
      es: 'Un problema de rutas con flota heterogénea formulado como programa entero, con restricciones de Miller-Tucker-Zemlin, y resuelto de forma exacta.',
      en: 'A routing problem with a heterogeneous fleet formulated as an integer program, with Miller-Tucker-Zemlin constraints, and solved exactly.',
    },
    result: { value: { es: '3 000 €', en: '€3,000' }, label: { es: 'coste óptimo', en: 'optimal cost' } },
    tools: { es: ['GAMS', 'LaTeX/TikZ'], en: ['GAMS', 'LaTeX/TikZ'] },
  },

  // ---------------- Métodos Numéricos Avanzados ----------------
  {
    slug: 'poblacion-nutriente',
    course: 'mna',
    kind: { es: 'Trabajo final', en: 'Final project' },
    date: '2026-12',
    title: {
      es: 'Población y nutriente: volúmenes y elementos finitos acoplados',
      en: 'Population and nutrient: coupled finite volumes and finite elements',
    },
    short: {
      es: 'Un sistema no lineal de quimiotaxis resuelto alternando un transporte upwind y una ecuación parabólica con elementos P1 y Crank-Nicolson.',
      en: 'A nonlinear chemotaxis system solved by alternating an upwind transport step and a parabolic equation with P1 elements and Crank-Nicolson.',
    },
    result: { value: { es: 'orden 2.00', en: 'order 2.00' }, label: { es: 'medido en FEM + CN', en: 'measured for FEM + CN' } },
    tools: { es: ['MATLAB', 'live script'], en: ['MATLAB', 'live script'] },
  },
  {
    slug: 'metodo-disparo',
    course: 'mna',
    kind: { es: 'Ejercicios', en: 'Exercises' },
    title: {
      es: 'El método del disparo para problemas de contorno',
      en: 'The shooting method for boundary value problems',
    },
    short: {
      es: 'Problemas de contorno de segundo orden convertidos en problemas de valor inicial: superposición en el caso lineal y bisección en el no lineal.',
      en: 'Second-order boundary value problems turned into initial value problems: superposition in the linear case and bisection in the nonlinear one.',
    },
    result: { value: { es: '5·10⁻¹⁰', en: '5·10⁻¹⁰' }, label: { es: 'error con ode45', en: 'error with ode45' } },
    tools: { es: ['MATLAB', 'ode45'], en: ['MATLAB', 'ode45'] },
  },

  // ---------------- Estadística Aplicada y Minería de Datos ----------------
  {
    slug: 'nacimientos-box-jenkins',
    principal: {
      orden: 2,
      pitch: {
        es: 'Un trabajo completo de series temporales con datos reales del INE: diecisiete años de nacimientos mensuales en España, una caída del 36 % y dos experimentos naturales. Con la metodología Box-Jenkins y el análisis de intervención mido el efecto del fin del cheque-bebé y del confinamiento, y predigo los nacimientos de 2026 y 2027.',
        en: 'A complete time series project with real data from Spain’s statistics office: seventeen years of monthly births, a 36% drop and two natural experiments. With the Box-Jenkins methodology and intervention analysis I measure the effect of the end of the baby bonus and of the lockdown, and I forecast births for 2026 and 2027.',
      },
      cifras: [
        { value: { es: '2.21 %', en: '2.21%' }, label: { es: 'de error medio al predecir un año', en: 'mean error forecasting one year ahead' } },
        { value: { es: '−18.1 %', en: '−18.1%' }, label: { es: 'nacimientos nueve meses tras el confinamiento', en: 'births nine months after the lockdown' } },
        { value: { es: '2 292', en: '2,292' }, label: { es: 'partos adelantados por el fin del cheque-bebé', en: 'births brought forward by the end of the baby bonus' } },
        { value: { es: '204', en: '204' }, label: { es: 'meses de datos (2009-2025)', en: 'months of data (2009-2025)' } },
      ],
      imagen: '/img/nacimientos-box-jenkins/fig11_prediccion_2026_2027.png',
      imagenAlt: {
        es: 'Predicción de los nacimientos para 2026 y 2027 con sus intervalos',
        en: 'Forecast of births for 2026 and 2027 with prediction intervals',
      },
    },
    course: 'eamd',
    kind: { es: 'Trabajo de series temporales', en: 'Time series project' },
    date: '2026-12',
    title: {
      es: 'Nacimientos en España con la metodología Box-Jenkins',
      en: 'Births in Spain with the Box-Jenkins methodology',
    },
    short: {
      es: 'Un modelo de líneas aéreas con calendario e intervenciones para 2009-2025 que mide el efecto del cheque-bebé y del confinamiento y predice 2026.',
      en: 'An airline model with calendar effects and interventions for 2009-2025 that measures the effect of the baby bonus and the lockdown and forecasts 2026.',
    },
    result: { value: { es: '2.21 %', en: '2.21%' }, label: { es: 'MAPE medio a un año', en: 'mean one-year MAPE' } },
    tools: { es: ['SAS', 'Python'], en: ['SAS', 'Python'] },
  },
  {
    slug: 'paradojas-estadisticas',
    course: 'eamd',
    kind: { es: 'Laboratorio', en: 'Lab session' },
    title: {
      es: 'Paradojas estadísticas: Anscombe, Simpson y datos contaminados',
      en: 'Statistical paradoxes: Anscombe, Simpson and contaminated data',
    },
    short: {
      es: 'Tres conjuntos de datos que engañan a los resúmenes: una relación curva, una confusión por estratos y errores de registro que hunden una regresión.',
      en: 'Three datasets that fool summary statistics: a curved relationship, confounding across strata and recording errors that sink a regression.',
    },
    result: { value: { es: 'R² 0.06 → 0.72', en: 'R² 0.06 → 0.72' }, label: { es: 'al aislar 3 errores', en: 'after isolating 3 errors' } },
    tools: { es: ['Python', 'R', 'mice'], en: ['Python', 'R', 'mice'] },
  },
];

// -------------------------------------------------------------------------
// Notas fuera del aula (src/pages/notas/ y src/pages/en/notes/)
// -------------------------------------------------------------------------

export interface Note {
  slug: L; // la URL cambia con el idioma
  title: L;
  short: L;
}

export const notes: Note[] = [
  {
    slug: { es: 'noruego', en: 'norwegian' },
    title: { es: 'Aprendiendo noruego', en: 'Learning Norwegian' },
    short: {
      es: 'Mis apuntes de gramática y 96 frases de vocabulario en contexto, traducidas al español y al inglés.',
      en: 'My grammar notes and 96 vocabulary sentences in context, translated into English and Spanish.',
    },
  },
  {
    slug: { es: 'procesos-estocasticos', en: 'stochastic-processes' },
    title: { es: 'Procesos estocásticos', en: 'Stochastic processes' },
    short: {
      es: 'Notas sobre el movimiento browniano y las ecuaciones diferenciales estocásticas.',
      en: 'Notes on Brownian motion and stochastic differential equations.',
    },
  },
  {
    slug: { es: 'newton-raphson', en: 'newton-raphson' },
    title: { es: 'Newton-Raphson multivariable', en: 'Multivariate Newton-Raphson' },
    short: {
      es: 'Sistemas no lineales con la matriz jacobiana, en Python.',
      en: 'Nonlinear systems with the Jacobian matrix, in Python.',
    },
  },
];

// -------------------------------------------------------------------------
// Funciones de ayuda
// -------------------------------------------------------------------------

export function getCourse(slug: string): Course {
  const c = courses.find((c) => c.slug === slug);
  if (!c) throw new Error(`Asignatura desconocida: ${slug}`);
  return c;
}

export function projectsOf(courseSlug: string): Project[] {
  return projects.filter((p) => p.course === courseSlug);
}

export function getProject(slug: string): Project {
  const p = projects.find((p) => p.slug === slug);
  if (!p) throw new Error(`Proyecto desconocido: ${slug}`);
  return p;
}

/** Color de un proyecto: el de su asignatura o, si no tiene, el suyo propio. */
export function projectColor(p: Project): string {
  return p.course ? getCourse(p.course).color : (p.color ?? '#f2d06b');
}

/** Los proyectos principales, en su orden. */
export function principales(): Project[] {
  return projects.filter((p) => p.principal).sort((a, b) => a.principal!.orden - b.principal!.orden);
}

/**
 * Dirección de la página de un proyecto.
 * Principales: /proyectos/<slug>/ y /en/projects/<slug>/
 * Entregas:    /asignaturas/<asignatura>/<slug>/ y /en/courses/<asignatura>/<slug>/
 */
export function projectUrl(p: Project, lang: Lang): string {
  if (p.principal || !p.course) return lang === 'es' ? `/proyectos/${p.slug}/` : `/en/projects/${p.slug}/`;
  return lang === 'es' ? `/asignaturas/${p.course}/${p.slug}/` : `/en/courses/${p.course}/${p.slug}/`;
}

/** De dónde sale un proyecto: el nombre de su asignatura o su contexto. */
export function projectContext(p: Project, lang: Lang): string {
  if (p.course) return getCourse(p.course).name[lang];
  return p.context?.[lang] ?? '';
}

export function getNote(slugEs: string): Note {
  const n = notes.find((n) => n.slug.es === slugEs);
  if (!n) throw new Error(`Nota desconocida: ${slugEs}`);
  return n;
}
