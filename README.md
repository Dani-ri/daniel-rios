# daniel-rios

Web personal de Daniel Ríos Palencia, en español e inglés: el trabajo de fin de grado (GANs para superresolución) y los trabajos del Máster en Ingeniería Matemática (UCM), cada uno con el problema, la matemática, la implementación y los resultados. Hecha con [Astro](https://astro.build) y [KaTeX](https://katex.org).

## Idiomas

El español vive en la raíz (`/`, `/proyectos/...`) y el inglés bajo `/en/` (`/en/`, `/en/projects/...`). Cada página tiene su gemela en el otro idioma, y el selector ES/EN de la cabecera lleva de una a otra y recuerda la elección.

## Estructura

```text
src/
├── i18n/ui.ts              textos de la interfaz (menús, botones) y rutas en los dos idiomas
├── data/
│   ├── site.ts             asignaturas, proyectos, áreas y notas (títulos, cifras, herramientas)
│   ├── perfil.ts           textos de la portada: presentación, sobre mí, experiencia, formación
│   └── noruego.ts          apuntes de noruego (gramática y vocabulario)
├── layouts/
│   ├── Base.astro          <head>, cabecera con selector de idioma, fondo animado y pie
│   ├── ProjectLayout.astro plantilla común de los proyectos
│   ├── CourseLayout.astro  plantilla de las asignaturas
│   └── NoteLayout.astro    plantilla de las notas
├── components/
│   ├── Home.astro          portada (la usan / y /en/)
│   ├── Catalogo.astro      lista de proyectos con filtros por área
│   ├── ProjectCard.astro   tarjeta de un proyecto
│   ├── Noruego.astro       página de los apuntes de noruego
│   └── ChalkBoard.astro    fondo: árbol generador mínimo (Prim) de puntos en movimiento
├── styles/global.css       estilo común (pizarra, Computer Modern, colores)
└── pages/
    ├── index.astro, proyectos/, asignaturas/, notas/      español
    ├── en/index.astro, en/projects/, en/courses/, en/notes/   inglés
    └── 404.astro
public/
├── img/<proyecto>/         figuras de cada proyecto
├── cv/                     CV en PDF (español e inglés)
├── docs/                   memoria del TFG en PDF
└── fonts/                  CMU Serif e IBM Plex (licencia OFL)
```

## Añadir un proyecto

1. Añade su entrada en `projects` dentro de `src/data/site.ts`, con los textos en `{ es, en }`.
2. Crea `src/pages/proyectos/<slug>.md` (layout `../../layouts/ProjectLayout.astro`) y `src/pages/en/projects/<slug>.md` (layout `../../../layouts/ProjectLayout.astro`), con el mismo `slug` y su `resumen` en cada idioma.
3. Las figuras van en `public/img/<slug>/`. Las fórmulas se escriben en LaTeX entre `$...$` o `$$...$$`.

La portada, el catálogo, la página de la asignatura y la navegación se actualizan solos.

## Comandos

| Comando           | Acción                                      |
| :---------------- | :------------------------------------------ |
| `npm install`     | Instala las dependencias                    |
| `npm run dev`     | Servidor local en `localhost:4321`          |
| `npm run build`   | Genera la web estática en `./dist/`         |
| `npm run preview` | Sirve la versión generada                   |
