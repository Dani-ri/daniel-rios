// @ts-check
import { defineConfig } from 'astro/config';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';

export default defineConfig({
  // Pon aquí la dirección pública de la web (por ejemplo 'https://daniel-rios.vercel.app')
  // para que los buscadores sepan qué páginas son la misma en español y en inglés.
  // site: 'https://...',

  // Direcciones antiguas que ahora viven en otro sitio (los enlaces viejos siguen funcionando).
  redirects: {
    // Notas que ya no están en la web (diciembre de 2026): llevan a la portada
    '/courses/stochastic-processes': '/',
    '/norwegian/norwegian': '/',
    '/proyectos/newton-raphson': '/',
    '/notas/noruego': '/',
    '/notas/procesos-estocasticos': '/',
    '/notas/newton-raphson': '/',
    '/en/notes/norwegian': '/en/',
    '/en/notes/stochastic-processes': '/en/',
    '/en/notes/newton-raphson': '/en/',
    '/tfg': '/proyectos/tfg-srgan/',
    '/en/thesis': '/en/projects/tfg-srgan/',
    '/en/cv': '/cv/Daniel_Rios_cv_en.pdf',
    '/cv': '/cv/Daniel_Rios_cv_es.pdf',

    // Entregas de asignatura que antes estaban en /proyectos/ (diciembre de 2026)
    '/proyectos/scp-heuristicos': '/asignaturas/tao/scp-heuristicos/',
    '/en/projects/scp-heuristicos': '/en/courses/tao/scp-heuristicos/',
    '/proyectos/centro-chebyshev': '/asignaturas/tao/centro-chebyshev/',
    '/en/projects/centro-chebyshev': '/en/courses/tao/centro-chebyshev/',
    '/proyectos/seguridad-tabla': '/asignaturas/tao/seguridad-tabla/',
    '/en/projects/seguridad-tabla': '/en/courses/tao/seguridad-tabla/',
    '/proyectos/grafos-dijkstra-prim': '/asignaturas/mdl/grafos-dijkstra-prim/',
    '/en/projects/grafos-dijkstra-prim': '/en/courses/mdl/grafos-dijkstra-prim/',
    '/proyectos/localizacion-almacenes': '/asignaturas/mdl/localizacion-almacenes/',
    '/en/projects/localizacion-almacenes': '/en/courses/mdl/localizacion-almacenes/',
    '/proyectos/rutas-vrp': '/asignaturas/mdl/rutas-vrp/',
    '/en/projects/rutas-vrp': '/en/courses/mdl/rutas-vrp/',
    '/proyectos/poblacion-nutriente': '/asignaturas/mna/poblacion-nutriente/',
    '/en/projects/poblacion-nutriente': '/en/courses/mna/poblacion-nutriente/',
    '/proyectos/metodo-disparo': '/asignaturas/mna/metodo-disparo/',
    '/en/projects/metodo-disparo': '/en/courses/mna/metodo-disparo/',
    '/proyectos/paradojas-estadisticas': '/asignaturas/eamd/paradojas-estadisticas/',
    '/en/projects/paradojas-estadisticas': '/en/courses/eamd/paradojas-estadisticas/',
  },

  markdown: {
    remarkPlugins: [remarkMath],
    rehypePlugins: [rehypeKatex],
    shikiConfig: {
      theme: 'vitesse-dark',
      wrap: false,
    },
  },
});
