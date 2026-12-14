// Datos de la web: asignaturas y trabajos.
// La portada, las páginas de asignatura y la navegación de cada trabajo se generan a partir de aquí.
// Para añadir un trabajo: crea src/pages/proyectos/<slug>.md y añade su entrada en `projects`.

export interface Course {
  slug: string;
  name: string;
  short: string; // una frase para el índice
  color: string; // color de tiza de la asignatura
}

export interface Project {
  slug: string;
  course: string; // slug de la asignatura
  kind: string; // "Práctica 1", "Trabajo final"...
  date?: string;
  title: string;
  short: string;
  result: { value: string; label: string }; // la cifra que resume el trabajo
  tools: string[];
}

export const site = {
  name: 'Daniel Ríos Palencia',
  email: 'driospalencia@gmail.com',
  github: 'https://github.com/Dani-ri',
};

export const courses: Course[] = [
  {
    slug: 'tao',
    name: 'Técnicas Avanzadas de Optimización',
    short:
      'Heurísticas, metaheurísticas y programación lineal para problemas combinatorios y geométricos.',
    color: '#f2d06b',
  },
  {
    slug: 'mdl',
    name: 'Modelos Deterministas en Logística',
    short: 'Grafos, localización y rutas: programación entera escrita y resuelta en GAMS.',
    color: '#8ec5e8',
  },
  {
    slug: 'mna',
    name: 'Métodos Numéricos Avanzados',
    short:
      'Ecuaciones diferenciales: volúmenes finitos, elementos finitos y el método del disparo en MATLAB.',
    color: '#f1a7a0',
  },
  {
    slug: 'eamd',
    name: 'Estadística Aplicada y Minería de Datos',
    short: 'Series temporales con la metodología Box-Jenkins y análisis crítico de datos.',
    color: '#a7dbb1',
  },
];

export const projects: Project[] = [
  // ---------------- Técnicas Avanzadas de Optimización ----------------
  {
    slug: 'scp-heuristicos',
    course: 'tao',
    kind: 'Práctica 1',
    date: 'noviembre de 2026',
    title: 'Heurísticos voraces para el problema de cubrimiento',
    short:
      'Ocho algoritmos voraces programados en C sobre una instancia de 500 filas y 10 000 columnas, con la garantía de Chvátal y la eliminación de redundantes.',
    result: { value: '7.37 %', label: 'sobre el óptimo' },
    tools: ['C', 'matrices dispersas', 'HiGHS como referencia'],
  },
  {
    slug: 'centro-chebyshev',
    course: 'tao',
    kind: 'Práctica 2',
    date: 'diciembre de 2026',
    title: 'Centro de Chebyshev de un polígono',
    short:
      'La mayor bola dentro de un poliedro como un problema lineal en tres variables, con certificado dual y una comprobación sin resolvedor.',
    result: { value: 'error < 2·10⁻¹⁵', label: 'frente a la solución exacta' },
    tools: ['Python', 'SciPy (HiGHS)', 'SymPy'],
  },
  {
    slug: 'seguridad-tabla',
    course: 'tao',
    kind: 'Práctica 3',
    date: 'diciembre de 2026',
    title: 'Seguridad de una tabla estadística',
    short:
      '42 problemas lineales para saber qué celdas ocultas puede averiguar un intruso, explicados con los ciclos y puentes de un grafo bipartito.',
    result: { value: '3 celdas', label: 'desprotegidas' },
    tools: ['Python', 'SciPy (HiGHS)', 'flujo máximo'],
  },
  {
    slug: 'scp-metaheuristicas',
    course: 'tao',
    kind: 'Trabajo en grupo',
    date: 'diciembre de 2026',
    title: 'Metaheurísticas para el problema de cubrimiento',
    short:
      'Búsqueda tabú con soluciones infactibles penalizadas, VNS y GRASP, calibradas y comparadas con el mismo tiempo de CPU en seis instancias.',
    result: { value: '0.55 %', label: 'sobre el óptimo' },
    tools: ['C', 'Python', 'bash'],
  },

  // ---------------- Modelos Deterministas en Logística ----------------
  {
    slug: 'grafos-dijkstra-prim',
    course: 'mdl',
    kind: 'Entrega de grafos',
    date: 'noviembre de 2026',
    title: 'Dijkstra y Prim programados en GAMS',
    short:
      'Caminos mínimos y árboles generadores mínimos escritos como algoritmos generales en un lenguaje pensado para modelos, no para bucles.',
    result: { value: '9 km', label: 'red mínima del parque' },
    tools: ['GAMS'],
  },
  {
    slug: 'localizacion-almacenes',
    course: 'mdl',
    kind: 'Ejercicio',
    title: 'Localización de almacenes con costes fijos',
    short:
      'Un modelo entero mixto de localización con capacidades, resuelto con Solver de Excel y con GAMS, y la interpretación de por qué sale lo que sale.',
    result: { value: '30 500', label: 'u.m. al mes' },
    tools: ['GAMS', 'Solver de Excel'],
  },
  {
    slug: 'rutas-vrp',
    course: 'mdl',
    kind: 'Ejercicio VRP 2026',
    date: 'diciembre de 2026',
    title: 'Rutas con entregas, recogidas y ventanas de tiempo',
    short:
      'Un problema de rutas con flota heterogénea formulado como programa entero, con restricciones de Miller-Tucker-Zemlin, y resuelto de forma exacta.',
    result: { value: '3 000 €', label: 'coste óptimo' },
    tools: ['GAMS', 'LaTeX/TikZ'],
  },

  // ---------------- Métodos Numéricos Avanzados ----------------
  {
    slug: 'poblacion-nutriente',
    course: 'mna',
    kind: 'Trabajo final',
    date: 'diciembre de 2026',
    title: 'Población y nutriente: volúmenes y elementos finitos acoplados',
    short:
      'Un sistema no lineal de quimiotaxis resuelto alternando un transporte upwind y una ecuación parabólica con elementos P1 y Crank-Nicolson.',
    result: { value: 'orden 2.00', label: 'medido en FEM + CN' },
    tools: ['MATLAB', 'live script'],
  },
  {
    slug: 'metodo-disparo',
    course: 'mna',
    kind: 'Ejercicios',
    title: 'El método del disparo para problemas de contorno',
    short:
      'Problemas de contorno de segundo orden convertidos en problemas de valor inicial: superposición en el caso lineal y bisección en el no lineal.',
    result: { value: '5·10⁻¹⁰', label: 'error con ode45' },
    tools: ['MATLAB', 'ode45'],
  },

  // ---------------- Estadística Aplicada y Minería de Datos ----------------
  {
    slug: 'nacimientos-box-jenkins',
    course: 'eamd',
    kind: 'Trabajo de series temporales',
    date: 'diciembre de 2026',
    title: 'Nacimientos en España con la metodología Box-Jenkins',
    short:
      'Un modelo de líneas aéreas con calendario e intervenciones para 2009-2025 que mide el efecto del cheque-bebé y del confinamiento y predice 2026.',
    result: { value: '2.21 %', label: 'MAPE medio a un año' },
    tools: ['SAS', 'Python'],
  },
  {
    slug: 'paradojas-estadisticas',
    course: 'eamd',
    kind: 'Laboratorio',
    title: 'Paradojas estadísticas: Anscombe, Simpson y datos contaminados',
    short:
      'Tres conjuntos de datos que engañan a los resúmenes: una relación curva, una confusión por estratos y errores de registro que hunden una regresión.',
    result: { value: 'R² 0.06 → 0.72', label: 'al aislar 3 errores' },
    tools: ['Python', 'R', 'mice'],
  },
];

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
  if (!p) throw new Error(`Trabajo desconocido: ${slug}`);
  return p;
}
