// @ts-check
import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';

export default defineConfig({
  site: 'https://nissan-dutta.github.io',
  // Only the pull-request preview build sets this (see .github/workflows/preview.yml).
  base: process.env.PREVIEW_BASE || undefined,
  // Pages are built as folders (work/index.html), so every internal link ends in a slash;
  // GitHub Pages would otherwise answer each one with a redirect.
  trailingSlash: 'always',
  // Compression removes line-break whitespace next to inline elements, gluing words to links.
  compressHTML: false,
  integrations: [mdx(), sitemap()],
  // Shiki writes inline styles, which the Content-Security-Policy below would block.
  markdown: { syntaxHighlight: false },
  security: {
    csp: {
      directives: [
        "default-src 'self'",
        "img-src 'self' data:",
        "font-src 'self' data:",
        "connect-src 'self' https://api.open-meteo.com",
        "object-src 'none'",
        "base-uri 'self'",
        "form-action 'none'",
        "frame-src 'none'",
      ],
    },
  },
});
