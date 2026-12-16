# daniel-rios

Web personal de Daniel Ríos Palencia, en español e inglés. Tiene dos niveles: unos pocos **proyectos principales** (el trabajo de fin de grado sobre GANs para superresolución, la modelización de los nacimientos en España, las metaheurísticas para el problema de cubrimiento, la valoración de una nota autocancelable bajo el modelo de Heston y la interpretabilidad de un transformer que aprende a sumar módulo 113), explicados a fondo, y los **trabajos del Máster en Ingeniería Matemática** (UCM), ordenados por asignatura. Cada uno tiene el problema, la matemática, la implementación y los resultados. Hecha con [Astro](https://astro.build) y [KaTeX](https://katex.org).

## Idiomas

El español vive en la raíz (`/`, `/proyectos/...`, `/asignaturas/...`) y el inglés bajo `/en/` (`/en/`, `/en/projects/...`, `/en/courses/...`). Cada página tiene su gemela en el otro idioma, y el selector ES/EN de la cabecera lleva de una a otra y recuerda la elección.

## Estructura

```text
src/
├── i18n/ui.ts              textos de la interfaz (menús, botones) y rutas en los dos idiomas
├── data/
│   ├── site.ts             asignaturas, proyectos (y cuáles son principales) y notas
│   ├── perfil.ts           textos de la portada: presentación, sobre mí, experiencia, formación
│   └── noruego.ts          apuntes de noruego (gramática y vocabulario)
├── layouts/
│   ├── Base.astro          <head>, cabecera con selector de idioma, fondo animado y pie
│   ├── ProjectLayout.astro plantilla común de los proyectos
│   ├── CourseLayout.astro  plantilla de las asignaturas
│   └── NoteLayout.astro    plantilla de las notas
├── components/
│   ├── Home.astro          portada (la usan / y /en/)
│   ├── Catalogo.astro      página de proyectos: principales e índice del máster
│   ├── Principales.astro   filas grandes de los proyectos principales
│   ├── IndiceMaster.astro  trabajos del máster agrupados por asignatura
│   ├── Noruego.astro       página de los apuntes de noruego
│   └── ChalkBoard.astro    fondo: árbol generador mínimo (Prim) de puntos en movimiento
├── styles/global.css       estilo común (pizarra, Computer Modern, colores)
└── pages/
    ├── index.astro, proyectos/, asignaturas/<curso>/, notas/          español
    ├── en/index.astro, en/projects/, en/courses/<curso>/, en/notes/   inglés
    └── 404.astro
public/
├── img/<proyecto>/         figuras de cada proyecto
├── cv/                     CV en PDF (español e inglés)
├── docs/                   memoria del TFG, informe y presentación de metaheurísticas, notas técnicas de Heston y del transformer
└── fonts/                  CMU Serif e IBM Plex (licencia OFL)
```

## Añadir un proyecto

1. Añade su entrada en `projects` dentro de `src/data/site.ts`, con los textos en `{ es, en }`. Si es un trabajo de asignatura, ponle `course`; si debe salir como proyecto principal, añádele un bloque `principal` (orden, frase, cifras, imagen y descargas).
2. Crea sus dos páginas con el mismo `slug`:
   - proyecto principal: `src/pages/proyectos/<slug>.md` y `src/pages/en/projects/<slug>.md`;
   - entrega de asignatura: `src/pages/asignaturas/<curso>/<slug>.md` y `src/pages/en/courses/<curso>/<slug>.md`.

   El `layout:` apunta a `src/layouts/ProjectLayout.astro` con tantos `../` como carpetas haya por medio.
3. Las figuras van en `public/img/<slug>/`. Las fórmulas se escriben en LaTeX entre `$...$` o `$$...$$`.

La portada, la página de proyectos, la de la asignatura y la navegación se actualizan solas (`projectUrl` en `site.ts` calcula la dirección de cada proyecto).

## Comandos

| Comando           | Acción                                      |
| :---------------- | :------------------------------------------ |
| `npm install`     | Instala las dependencias                    |
| `npm run dev`     | Servidor local en `localhost:4321`          |
| `npm run build`   | Genera la web estática en `./dist/`         |
| `npm run preview` | Sirve la versión generada                   |
