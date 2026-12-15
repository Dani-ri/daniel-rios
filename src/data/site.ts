// =========================================================================
// Datos de la web: asignaturas, áreas, proyectos y notas, en español e inglés.
//
// La portada, el catálogo de /proyectos, las páginas de asignatura y la
// navegación de cada proyecto se generan a partir de aquí.
//
// Para añadir un proyecto:
//   1. crea src/pages/proyectos/<slug>.md      (versión en español)
//   2. crea src/pages/en/projects/<slug>.md    (versión en inglés, mismo slug)
//   3. añade su entrada en `projects`, más abajo.
// Todo texto visible va como { es: '...', en: '...' }.
// =========================================================================

import type { L, Lang } from '../i18n/ui';

export const site = {
  name: 'Daniel Ríos Palencia',
  email: 'driospalencia@gmail.com',
  github: 'https://github.com/Dani-ri',
};

// -------------------------------------------------------------------------
// Áreas: sirven para filtrar el catálogo de proyectos.
// -------------------------------------------------------------------------

export interface Area {
  slug: string;
  name: L;
  color: string;
}

export const areas: Area[] = [
  { slug: 'optimizacion', name: { es: 'Optimización', en: 'Optimization' }, color: '#f2d06b' },
  { slug: 'logistica', name: { es: 'Logística y grafos', en: 'Logistics and graphs' }, color: '#8ec5e8' },
  { slug: 'numerico', name: { es: 'Métodos numéricos', en: 'Numerical methods' }, color: '#f1a7a0' },
  { slug: 'estadistica', name: { es: 'Estadística y datos', en: 'Statistics and data' }, color: '#a7dbb1' },
  { slug: 'ia', name: { es: 'Inteligencia artificial', en: 'Artificial intelligence' }, color: '#c9b6f2' },
];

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

export interface Project {
  slug: string;
  /** slug de la asignatura del máster; si no tiene (el TFG), se usa `context` */
  course?: string;
  /** de dónde sale el proyecto cuando no es de una asignatura del máster */
  context?: L;
  /** color propio cuando no hay asignatura */
  color?: string;
  areas: string[]; // slugs de `areas`
  featured?: boolean; // aparece en "Proyectos destacados" de la portada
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
    context: {
      es: 'Trabajo de fin de grado, Universidad Autónoma de Madrid',
      en: 'Bachelor’s thesis, Universidad Autónoma de Madrid',
    },
    color: '#c9b6f2',
    areas: ['ia'],
    featured: true,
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
      es: ['Python', 'TensorLayerX', 'TensorFlow', 'GPU remota', 'LaTeX'],
      en: ['Python', 'TensorLayerX', 'TensorFlow', 'remote GPU', 'LaTeX'],
    },
  },

  // ---------------- Técnicas Avanzadas de Optimización ----------------
  {
    slug: 'scp-heuristicos',
    course: 'tao',
    areas: ['optimizacion'],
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
    result: { value: { es: '7.37 %', en: '7.37%' }, label: { es: 'sobre el óptimo', en: 'above the optimum' } },
    tools: {
      es: ['C', 'matrices dispersas', 'HiGHS como referencia'],
      en: ['C', 'sparse matrices', 'HiGHS as reference'],
    },
  },
  {
    slug: 'centro-chebyshev',
    course: 'tao',
    areas: ['optimizacion'],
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
    areas: ['optimizacion', 'estadistica'],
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
    course: 'tao',
    areas: ['optimizacion'],
    featured: true,
    kind: { es: 'Trabajo en grupo', en: 'Team project' },
    date: '2026-12',
    title: {
      es: 'Metaheurísticas para el problema de cubrimiento',
      en: 'Metaheuristics for the set covering problem',
    },
    short: {
      es: 'Búsqueda tabú con soluciones infactibles penalizadas, VNS y GRASP, calibradas y comparadas con el mismo tiempo de CPU en seis instancias.',
      en: 'Tabu search with penalized infeasible solutions, VNS and GRASP, tuned and compared under the same CPU time on six instances.',
    },
    result: { value: { es: '0.55 %', en: '0.55%' }, label: { es: 'sobre el óptimo', en: 'above the optimum' } },
    tools: { es: ['C', 'Python', 'bash'], en: ['C', 'Python', 'bash'] },
  },

  // ---------------- Modelos Deterministas en Logística ----------------
  {
    slug: 'grafos-dijkstra-prim',
    course: 'mdl',
    areas: ['logistica'],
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
    areas: ['logistica', 'optimizacion'],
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
    areas: ['logistica', 'optimizacion'],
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
    areas: ['numerico'],
    featured: true,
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
    areas: ['numerico'],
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
    course: 'eamd',
    areas: ['estadistica'],
    featured: true,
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
    result: { value: { es: '2.21 %', en: '2.21%' }, label: { es: 'MAPE medio a un año', en: 'mean one-year MAPE' } },
    tools: { es: ['SAS', 'Python'], en: ['SAS', 'Python'] },
  },
  {
    slug: 'paradojas-estadisticas',
    course: 'eamd',
    areas: ['estadistica'],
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

export function getArea(slug: string): Area {
  const a = areas.find((a) => a.slug === slug);
  if (!a) throw new Error(`Área desconocida: ${slug}`);
  return a;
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
  return p.course ? getCourse(p.course).color : (p.color ?? getArea(p.areas[0]).color);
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
