// =========================================================================
// Idiomas de la web: textos de la interfaz y rutas en español e inglés.
//
// - El español es el idioma por defecto y vive en la raíz: /, /proyectos/...
// - El inglés vive bajo /en/: /en/, /en/projects/...
// - Cualquier texto que aparezca en dos idiomas se escribe como { es: '...', en: '...' }
//   (el tipo L de abajo) y se elige con t(texto, lang).
// =========================================================================

export type Lang = 'es' | 'en';
export const langs: Lang[] = ['es', 'en'];

/** Un texto en los dos idiomas. */
export type L<T = string> = { es: T; en: T };

/** Elige la versión de un texto bilingüe. */
export function t<T>(texto: L<T>, lang: Lang): T {
  return texto[lang];
}

/** Idioma de una página a partir de su URL: todo lo que cuelga de /en/ es inglés. */
export function langFromUrl(url: URL): Lang {
  return url.pathname === '/en' || url.pathname.startsWith('/en/') ? 'en' : 'es';
}

/** Formatea una fecha 'AAAA-MM' como "noviembre de 2026" o "November 2026". */
export function formatMonth(fecha: string, lang: Lang): string {
  const [y, m] = fecha.split('-').map(Number);
  const d = new Date(Date.UTC(y, (m || 1) - 1, 15));
  return new Intl.DateTimeFormat(lang === 'es' ? 'es-ES' : 'en-GB', {
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(d);
}

// -------------------------------------------------------------------------
// Rutas. Si cambias el nombre de una carpeta de src/pages, cámbialo aquí.
// -------------------------------------------------------------------------

export const rutas = {
  inicio: { es: '/', en: '/en/' },
  proyectos: { es: '/proyectos/', en: '/en/projects/' },
  asignatura: (slug: string): L => ({ es: `/asignaturas/${slug}/`, en: `/en/courses/${slug}/` }),
  cv: { es: '/cv/Daniel_Rios_cv_es.pdf', en: '/cv/Daniel_Rios_cv_en.pdf' },
};

// -------------------------------------------------------------------------
// Textos sueltos de la interfaz (menús, botones, etiquetas).
// Los textos largos de la portada están en src/data/perfil.ts.
// -------------------------------------------------------------------------

export const ui = {
  // Cabecera y pie
  saltar: { es: 'Saltar al contenido', en: 'Skip to content' },
  navPrincipal: { es: 'Principal', en: 'Main' },
  navProyectos: { es: 'Proyectos', en: 'Projects' },
  navSobreMi: { es: 'Sobre mí', en: 'About' },
  navExperiencia: { es: 'Experiencia', en: 'Experience' },
  navCV: { es: 'CV', en: 'CV' },
  idioma: { es: 'Idioma', en: 'Language' },
  cambiarIdioma: { es: 'Read this page in English', en: 'Leer esta página en español' },
  pie: { es: 'Hecho con Astro y KaTeX.', en: 'Built with Astro and KaTeX.' },
  firma: { es: 'demostrado a mano', en: 'proved by hand' },

  // Notas escritas a mano junto a los dibujos de la portada
  notaFourier: { es: 'sumar también es girar', en: 'adding is also turning' },
  notaCampana: { es: 'el ruido también tiene forma', en: 'noise has a shape too' },
  notaGrafo: { es: 'de la pizarra a la empresa', en: 'from the blackboard to the office' },
  notaOndas: { es: 'toda conversación empieza en un punto', en: 'every conversation starts at a point' },
  muestrario: { es: 'lo que dibujo en los márgenes', en: 'what I doodle in the margins' },
  tituloSitio: {
    es: 'Daniel Ríos Palencia, ingeniería matemática',
    en: 'Daniel Ríos Palencia, mathematical engineering',
  },
  descripcionSitio: {
    es: 'Daniel Ríos Palencia: matemático. Optimización, métodos numéricos, estadística e inteligencia artificial, con el código y los resultados de cada proyecto.',
    en: 'Daniel Ríos Palencia: mathematician. Optimization, numerical methods, statistics and artificial intelligence, with the code and results of every project.',
  },

  // Portada
  verProyectos: { es: 'Ver proyectos', en: 'See projects' },
  descargarCV: { es: 'Descargar CV', en: 'Download CV' },
  cvOtroIdioma: { es: 'CV en inglés', en: 'CV in Spanish' },
  escribirme: { es: 'Escribirme', en: 'Get in touch' },
  leyendaFondo: {
    es: 'El fondo es el árbol generador mínimo de estos puntos, recalculado en cada fotograma con el algoritmo de Prim. Longitud ahora:',
    en: 'The background is the minimum spanning tree of these points, recomputed every frame with Prim’s algorithm. Current length:',
  },
  principalesTitulo: { es: 'Proyectos principales', en: 'Main projects' },
  principalesIntro: {
    es: 'Los trabajos en los que más he profundizado, explicados de principio a fin: el problema, la matemática, el código y los resultados.',
    en: 'The projects I have gone deepest into, explained from start to finish: the problem, the mathematics, the code and the results.',
  },
  verProyecto: { es: 'Ver el proyecto', en: 'See the project' },
  porAsignatura: { es: 'Trabajos del máster, por asignatura', en: 'Master’s coursework, by course' },
  porAsignaturaIntro: {
    es: 'Las entregas de cada asignatura del Máster en Ingeniería Matemática, en orden. A la derecha de cada una, la cifra que mejor la resume.',
    en: 'The assignments for each course of the Master’s in Mathematical Engineering, in order. On the right of each one, the figure that best sums it up.',
  },
  verAsignatura: { es: 'Ver la asignatura', en: 'See the course' },
  nEntregas: { es: '{n} entregas', en: '{n} assignments' },
  trayectoria: { es: 'Trayectoria', en: 'Background' },
  formacion: { es: 'Formación', en: 'Education' },
  experiencia: { es: 'Experiencia', en: 'Experience' },
  herramientas: { es: 'Herramientas', en: 'Tools' },
  idiomas: { es: 'Idiomas', en: 'Languages' },
  contactoTitulo: { es: '¿Hablamos?', en: 'Let’s talk' },

  // Catálogo de proyectos
  catalogoTitulo: { es: 'Proyectos', en: 'Projects' },
  catalogoIntro: {
    es: 'Primero, los proyectos principales, explicados a fondo. Debajo, todas las entregas del máster, ordenadas por asignatura.',
    en: 'First, the main projects, explained in depth. Below, all the coursework from my master’s degree, ordered by course.',
  },

  // Páginas de proyecto
  herramientasFicha: { es: 'Herramientas', en: 'Tools' },
  datosFicha: { es: 'Datos', en: 'Data' },
  autoriaFicha: { es: 'Autoría', en: 'Authorship' },
  tutoresFicha: { es: 'Dirección', en: 'Supervisors' },
  proyectoPrincipal: { es: 'Proyecto principal', en: 'Main project' },
  entregas: { es: 'Entregas', en: 'Assignments' },
  otrosPrincipales: { es: 'Otros proyectos principales', en: 'Other main projects' },
  enEstaPagina: { es: 'En esta página', en: 'On this page' },
  anterior: { es: 'Anterior', en: 'Previous' },
  siguiente: { es: 'Siguiente', en: 'Next' },
  todosLosDe: { es: 'Todos los trabajos de {x}', en: 'All projects in {x}' },
  otrosTrabajos: { es: 'Otros trabajos de la asignatura', en: 'Other projects in this course' },
  trabajosDelMaster: { es: 'Trabajos del máster', en: 'Master’s projects' },
  trabajos: { es: 'Trabajos', en: 'Projects' },
  volverProyectos: { es: 'Volver a todos los proyectos', en: 'Back to all projects' },
  figurasEnEspanol: {
    es: '',
    en: 'The figures were generated with the original Spanish code, so their labels are in Spanish.',
  },

  // 404
  noEncontrada: { es: 'Esta página no existe', en: 'This page does not exist' },
  noEncontradaTexto: {
    es: 'Puede que el enlace esté mal escrito o que la página se haya movido.',
    en: 'The link may be mistyped, or the page may have moved.',
  },
  volverInicio: { es: 'Volver al inicio', en: 'Back to the home page' },
} satisfies Record<string, L>;

/** Sustituye {n}, {x}... en un texto de la interfaz. */
export function fmt(texto: string, vars: Record<string, string | number>): string {
  return texto.replace(/\{(\w+)\}/g, (_, k) => String(vars[k] ?? ''));
}
