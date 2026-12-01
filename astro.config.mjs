// @ts-check
import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://junaidahmrana.github.io',
  prefetch: { prefetchAll: true, defaultStrategy: 'hover' },
  devToolbar: { enabled: false },
});
