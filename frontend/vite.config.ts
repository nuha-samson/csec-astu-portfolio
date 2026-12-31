import { fileURLToPath } from 'node:url';
import { reactRouter } from '@react-router/dev/vite';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'vite';

const api = 'http://127.0.0.1:8787';

export default defineConfig({
  plugins: [tailwindcss(), reactRouter()],
  resolve: { alias: { '@': fileURLToPath(new URL('./src', import.meta.url)), '@shared': fileURLToPath(new URL('../shared', import.meta.url)) } },
  // Prepared when the dev server starts, so the first page does not reload while it is opening.
  optimizeDeps: { include: ['motion/react', 'radix-ui', 'react-icons/lu', 'react-icons/fa6', 'react-icons/fc', 'zod', 'lenis'] },
  // One .env file for both halves, in the top folder.
  envDir: '..',
  define: { __BUILD_DATE__: JSON.stringify(new Date().toISOString().slice(0, 10)) },
  server: {
    proxy: { '/api': api },
    // Publishing rewrites the saved copy. The open page already has the new content, so it must not reload.
    watch: { ignored: ['**/src/data/content.json', '**/.local/**', '**/public/photos/**'] },
  },
});
