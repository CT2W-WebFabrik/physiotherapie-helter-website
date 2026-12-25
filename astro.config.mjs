import { defineConfig } from 'astro/config';

export default defineConfig({
  publicDir: './src/public',
  compressHTML: false,
  build: { format: 'file' },
  devToolbar: { enabled: false },
});
