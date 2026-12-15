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
    '/courses/stochastic-processes': '/notas/procesos-estocasticos/',
    '/norwegian/norwegian': '/notas/noruego/',
    '/proyectos/newton-raphson': '/notas/newton-raphson/',
    '/tfg': '/proyectos/tfg-srgan/',
    '/en/thesis': '/en/projects/tfg-srgan/',
    '/en/cv': '/cv/Daniel_Rios_cv_en.pdf',
    '/cv': '/cv/Daniel_Rios_cv_es.pdf',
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
