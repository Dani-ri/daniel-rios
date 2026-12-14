# daniel-rios

Web personal de Daniel Ríos Palencia: los trabajos del Máster en Ingeniería Matemática (UCM), cada uno con el problema, la matemática, la implementación y los resultados. Hecha con [Astro](https://astro.build) y [KaTeX](https://katex.org).

## Estructura

```text
src/
├── data/site.ts            asignaturas y trabajos (título, resumen, cifra clave, herramientas)
├── layouts/
│   ├── Base.astro          cabecera, pie y fondo animado
│   ├── ProjectLayout.astro plantilla común de los trabajos
│   ├── CourseLayout.astro  plantilla de las asignaturas
│   └── Layout.astro        notas sueltas
├── components/ChalkBoard.astro   fondo: árbol generador mínimo (Prim) de puntos en movimiento
├── styles/global.css       estilo común (pizarra, Computer Modern, colores por asignatura)
└── pages/
    ├── index.astro         portada
    ├── asignaturas/*.md    una página por asignatura
    └── proyectos/*.md      una página por trabajo
public/
├── img/<trabajo>/          figuras de cada trabajo
└── fonts/                  CMU Serif e IBM Plex (licencia OFL)
```

## Añadir un trabajo

1. Crea `src/pages/proyectos/<slug>.md` con `layout: ../../layouts/ProjectLayout.astro`, `slug` y `resumen` en el frontmatter, y las secciones `## El problema`, `## Matemáticas`, `## Implementación`, `## Resultados` y `## Conclusiones`.
2. Añade su entrada en `projects` dentro de `src/data/site.ts`. La portada, la página de la asignatura y la navegación se actualizan solas.
3. Las figuras van en `public/img/<slug>/`. Las fórmulas se escriben en LaTeX entre `$...$` o `$$...$$`.

## Comandos

| Comando           | Acción                                      |
| :---------------- | :------------------------------------------ |
| `npm install`     | Instala las dependencias                    |
| `npm run dev`     | Servidor local en `localhost:4321`          |
| `npm run build`   | Genera la web estática en `./dist/`         |
| `npm run preview` | Sirve la versión generada                   |
