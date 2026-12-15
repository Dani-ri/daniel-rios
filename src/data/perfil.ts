// =========================================================================
// Información personal de la portada, en español e inglés.
// Cambia aquí la presentación, la experiencia, la formación o las cifras;
// src/components/Home.astro solo las coloca en la página.
// =========================================================================

import type { L } from '../i18n/ui';

export const perfil = {
  // Línea pequeña encima del nombre
  etiqueta: {
    es: 'Matemático · Optimización, cálculo numérico e IA',
    en: 'Mathematician · Optimization, numerical computing and AI',
  },

  // Frase grande de la portada
  lema: {
    es: 'Convierto problemas reales en modelos matemáticos, y los modelos en código que funciona.',
    en: 'I turn real problems into mathematical models, and models into code that works.',
  },

  // Párrafo bajo el lema
  entradilla: {
    es: 'Graduado en Matemáticas por la Universidad Autónoma de Madrid y estudiante del Máster en Ingeniería Matemática de la Complutense. He trabajado como analista de inteligencia artificial en Deloitte y como científico de datos en AlamoConsulting.',
    en: 'Mathematics graduate from Universidad Autónoma de Madrid, now studying the Master’s in Mathematical Engineering at Complutense University of Madrid. I have worked as an artificial intelligence analyst at Deloitte and as a data scientist at AlamoConsulting.',
  },

  // Cifras destacadas. `proyecto` enlaza la cifra con la página de un proyecto.
  cifras: [
    {
      valor: { es: '0.55 %', en: '0.55%' },
      texto: {
        es: 'del óptimo con mi búsqueda tabú, en un problema NP-duro de 10 000 variables',
        en: 'from the optimum with my tabu search, on an NP-hard problem with 10,000 variables',
      },
      proyecto: 'scp-metaheuristicas',
    },
    {
      valor: { es: '×16', en: '×16' },
      texto: {
        es: 'píxeles en cada foto con la red generativa antagónica de mi TFG',
        en: 'pixels in every photo with the generative adversarial network from my thesis',
      },
      proyecto: 'tfg-srgan',
    },
    {
      valor: { es: '2.21 %', en: '2.21%' },
      texto: {
        es: 'de error al predecir a un año los nacimientos en España',
        en: 'error when forecasting births in Spain one year ahead',
      },
      proyecto: 'nacimientos-box-jenkins',
    },
    {
      valor: { es: '2.00', en: '2.00' },
      texto: {
        es: 'orden de convergencia medido en mi simulación de quimiotaxis',
        en: 'order of convergence measured in my chemotaxis simulation',
      },
      proyecto: 'poblacion-nutriente',
    },
  ] as { valor: L; texto: L; proyecto: string }[],

  // "Sobre mí": cada elemento es un párrafo. Se puede usar <strong> y <em>.
  sobreMi: {
    es: [
      'Lo que más me gusta es el momento en que un modelo matemático se convierte en un programa que funciona. Plantear bien el problema, entender por qué el método es correcto, escribir el código que lo resuelve y, al final, <strong>comprobar el resultado por un camino independiente</strong>: con el dual, con una solución exacta o con otro método. Si una cifra aparece en esta web, la he comprobado.',
      'En el trabajo de fin de grado estudié la base matemática de las redes neuronales y de las redes generativas antagónicas, desde el teorema de aproximación universal hasta el equilibrio entre generador y discriminador, y entrené una <strong>SRGAN</strong> que multiplica por 16 los píxeles de una foto.',
      'Después llevé las matemáticas a la empresa. En <strong>Deloitte</strong> diseñé agentes de IA autónomos, asistentes que responden con los documentos de la empresa y sistemas que leen y clasifican expedientes legales y de seguros. En <strong>AlamoConsulting</strong> construí las validaciones que garantizan la calidad de los datos de los reportes que los bancos envían al supervisor.',
      'Ahora curso el Máster en Ingeniería Matemática: optimización, métodos numéricos, logística y estadística. Esta web reúne lo que voy haciendo, con el mismo formato en cada proyecto (el problema, la matemática, la implementación y los resultados) para que se puedan comparar.',
    ],
    en: [
      'What I enjoy most is the moment when a mathematical model becomes a program that works. Formulating the problem properly, understanding why the method is correct, writing the code that solves it and, finally, <strong>checking the result by an independent route</strong>: with the dual, with an exact solution or with another method. If a number appears on this website, I have checked it.',
      'In my bachelor’s thesis I studied the mathematics behind neural networks and generative adversarial networks, from the universal approximation theorem to the equilibrium between generator and discriminator, and trained an <strong>SRGAN</strong> that multiplies the pixels of a photo by 16.',
      'Then I took mathematics into industry. At <strong>Deloitte</strong> I designed autonomous AI agents, assistants that answer from a company’s own documents, and systems that read and classify legal and insurance files. At <strong>AlamoConsulting</strong> I built the validations that guarantee the quality of the data in the reports banks send to their supervisor.',
      'I am now studying the Master’s in Mathematical Engineering: optimization, numerical methods, logistics and statistics. This website collects what I do, with the same format for every project (the problem, the mathematics, the implementation and the results) so they can be compared.',
    ],
  } as L<string[]>,

  // Tres áreas en las que trabajo (tarjetas bajo "Sobre mí")
  pilares: [
    {
      titulo: { es: 'Optimización', en: 'Optimization' },
      texto: {
        es: 'Modelos lineales y enteros, heurísticas con garantías y metaheurísticas calibradas: de la formulación al óptimo certificado.',
        en: 'Linear and integer models, heuristics with guarantees and tuned metaheuristics: from the formulation to a certified optimum.',
      },
      herramientas: 'C · GAMS · HiGHS · Python',
      color: '#f2d06b',
    },
    {
      titulo: { es: 'Cálculo numérico y estadística', en: 'Numerical computing and statistics' },
      texto: {
        es: 'Ecuaciones diferenciales con volúmenes y elementos finitos, series temporales y análisis crítico de datos reales.',
        en: 'Differential equations with finite volumes and finite elements, time series and critical analysis of real data.',
      },
      herramientas: 'MATLAB · SAS · R · Python',
      color: '#a7dbb1',
    },
    {
      titulo: { es: 'Inteligencia artificial', en: 'Artificial intelligence' },
      texto: {
        es: 'Redes neuronales y GANs, agentes autónomos, RAG y procesamiento inteligente de documentos en entornos de empresa.',
        en: 'Neural networks and GANs, autonomous agents, RAG and intelligent document processing in enterprise settings.',
      },
      herramientas: 'PyTorch · TensorFlow · LangChain · Azure OpenAI',
      color: '#c9b6f2',
    },
  ] as { titulo: L; texto: L; herramientas: string; color: string }[],

  // Experiencia profesional, de la más reciente a la más antigua
  experiencia: [
    {
      empresa: 'Deloitte',
      puesto: { es: 'Analista de inteligencia artificial', en: 'Artificial Intelligence Analyst' },
      lugar: 'Madrid',
      fechas: { es: 'dic. 2025 – ago. 2026', en: 'Dec 2025 – Aug 2026' },
      logros: {
        es: [
          'Agentes de IA autónomos con LangChain y LangGraph para resolver incidencias complejas y optimizar flujos de trabajo.',
          'Asistentes conversacionales RAG sobre Azure OpenAI y bases de datos vectoriales para la gestión del conocimiento de la empresa.',
          'Procesamiento inteligente de documentos con OCR y NLP para el triaje legal y la clasificación de comunicaciones de aseguradoras, automatizando la extracción de datos y la generación de expedientes.',
          'Aplicaciones low-code en UiPath Apps conectadas con flujos de Studio para robots atendidos y desatendidos.',
        ],
        en: [
          'Autonomous AI agents with LangChain and LangGraph to resolve complex incidents and optimize workflows.',
          'Conversational RAG assistants on Azure OpenAI and vector databases for enterprise knowledge management.',
          'Intelligent document processing with OCR and NLP for legal triage and the classification of insurance communications, automating data extraction and case-file generation.',
          'Low-code business applications in UiPath Apps connected to Studio workflows for attended and unattended robots.',
        ],
      },
      etiquetas: ['LangChain', 'LangGraph', 'Azure OpenAI', 'RAG', 'OCR · NLP', 'UiPath'],
    },
    {
      empresa: 'AlamoConsulting',
      puesto: { es: 'Científico de datos (prácticas)', en: 'Data Scientist (internship)' },
      lugar: 'Tres Cantos',
      fechas: { es: 'feb. 2025 – jun. 2026', en: 'Feb 2025 – Jun 2026' },
      logros: {
        es: [
          'Pipelines de validación y reglas de negocio para asegurar la calidad del dato en reportes regulatorios exigidos por las autoridades bancarias.',
          'Análisis estadístico y de volumetría para el plan director de un Virtual Data Room en entidades financieras, preparando los datos antes de su migración.',
          'Diseño del marco de gobierno del dato para el tratamiento, el almacenamiento seguro y el ciclo de vida de la información crítica bancaria.',
        ],
        en: [
          'Validation pipelines and business rules to ensure data quality in regulatory reports required by banking authorities.',
          'Statistical and data-volume analysis for the master plan of a Virtual Data Room at financial institutions, preparing the data before migration.',
          'Design of the data governance framework for the processing, secure storage and life cycle of critical banking information.',
        ],
      },
      etiquetas: ['Python', 'SQL', 'Oracle DB', 'PySpark', 'Data quality'],
    },
  ] as {
    empresa: string;
    puesto: L;
    lugar: string;
    fechas: L;
    logros: L<string[]>;
    etiquetas: string[];
  }[],

  // Formación, de la más reciente a la más antigua
  formacion: [
    {
      titulo: { es: 'Máster en Ingeniería Matemática', en: 'Master’s in Mathematical Engineering' },
      centro: { es: 'Universidad Complutense de Madrid', en: 'Complutense University of Madrid' },
      fechas: '2026 – 2027',
      detalle: {
        es: 'Optimización, métodos numéricos, logística y estadística. Áreas destacadas: valoración financiera, cálculo geodésico e inteligencia artificial.',
        en: 'Optimization, numerical methods, logistics and statistics. Highlights: financial valuation, geodetic computation and artificial intelligence.',
      },
    },
    {
      titulo: { es: 'Grado en Matemáticas', en: 'Bachelor’s degree in Mathematics' },
      centro: { es: 'Universidad Autónoma de Madrid', en: 'Universidad Autónoma de Madrid' },
      fechas: '2021 – 2025',
      detalle: {
        es: 'Trabajo de fin de grado: GANs para superresolución fotorrealista. Asignaturas destacadas: análisis matemático, estadística, probabilidad, ecuaciones diferenciales y criptografía.',
        en: 'Thesis: GANs for photorealistic super-resolution. Highlights: mathematical analysis, statistics, probability, differential equations and cryptography.',
      },
    },
  ] as { titulo: L; centro: L; fechas: string; detalle: L }[],

  // Herramientas, agrupadas
  herramientas: [
    {
      grupo: { es: 'Lenguajes', en: 'Languages' },
      items: ['Python', 'R', 'SQL', 'SAS', 'MATLAB', 'C', 'GAMS'],
    },
    {
      grupo: { es: 'IA y datos', en: 'AI and data' },
      items: ['PyTorch', 'TensorFlow', 'scikit-learn', 'pandas', 'NumPy', 'PySpark', 'LangChain', 'LangGraph', 'Azure OpenAI'],
    },
    {
      grupo: { es: 'Otras', en: 'Other' },
      items: ['Git y GitHub', 'Oracle DB', 'MySQL', 'UiPath', 'Excel', 'LaTeX'],
    },
  ] as { grupo: L; items: string[] }[],

  idiomas: [
    { idioma: { es: 'Español', en: 'Spanish' }, nivel: { es: 'nativo', en: 'native' } },
    { idioma: { es: 'Inglés', en: 'English' }, nivel: { es: 'C1', en: 'C1' } },
    { idioma: { es: 'Noruego', en: 'Norwegian' }, nivel: { es: 'aprendiendo', en: 'learning' } },
  ] as { idioma: L; nivel: L }[],

  // Llamada final a escribir
  contacto: {
    es: '¿Buscas a alguien que plantee el modelo y además lo programe? Escríbeme y lo hablamos.',
    en: 'Looking for someone who can formulate the model and also write the code? Write to me and let’s talk.',
  },
};
