import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

export default defineConfig({
  site: 'https://coinainews.com',
  outDir: './build',
  trailingSlash: 'always',
  integrations: [
    sitemap({
      filter: (page) => !page.includes('/search/'),
    }),
  ],
  build: {
    format: 'directory',
  },
});
