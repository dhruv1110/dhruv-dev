import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://dhruv.dev',
  devToolbar: { enabled: false },
  output: 'static',
  trailingSlash: 'always',
});
