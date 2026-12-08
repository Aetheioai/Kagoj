import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import {defineConfig} from 'vite';

export default defineConfig(() => {
  return {
    base: './',
    plugins: [react(), tailwindcss()],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    build: {
      target: 'es2020',
      cssCodeSplit: true,
      // Stable vendor chunk: React/lucide code keeps its hash across app
      // deploys, so returning visitors do not re-download it every release.
      // (The previous copy-src-assets plugin duplicated every image into
      // dist/src/assets/ even though nothing references those URLs.)
      rolldownOptions: {
        output: {
          manualChunks: (moduleId: string) => {
            if (moduleId.includes('node_modules/lucide-react')) return 'icons';
            if (
              moduleId.includes('node_modules/react') ||
              moduleId.includes('node_modules/scheduler')
            ) {
              return 'vendor';
            }
            return undefined;
          },
        },
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
