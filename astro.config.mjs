import { defineConfig } from 'astro/config';
import react from '@astrojs/react';

// No GitHub Pages o site fica em /garage-nihon-site; no domínio próprio, na raiz.
const pages = process.env.DEPLOY_TARGET === 'github-pages';

export default defineConfig({
  site: pages ? 'https://lucbadur01.github.io' : 'https://garagenihon.com.br',
  base: pages ? '/garage-nihon-site' : '/',
  integrations: [react()],
  image: { responsiveStyles: false },
});
