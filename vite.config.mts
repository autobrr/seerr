import react from '@vitejs/plugin-react';
import path from 'path';
import { defineConfig } from 'vite';
import svgr from 'vite-plugin-svgr';

const apiPort = Number(process.env.PORT) || 5055;
const apiTarget = `http://localhost:${apiPort}`;

export default defineConfig({
  plugins: [
    svgr({
      include: '**/*.svg',
    }),
    react(),
  ],
  resolve: {
    alias: {
      '@app': path.resolve(import.meta.dirname, 'src'),
      '@server': path.resolve(import.meta.dirname, 'server'),
    },
  },
  define: {
    __COMMIT_TAG__: JSON.stringify(process.env.COMMIT_TAG || 'local'),
    __UNSAFE_DO_NOT_USE_DEMO__: JSON.stringify(
      process.env.UNSAFE_DO_NOT_USE_DEMO || ''
    ),
  },
  build: {
    outDir: 'dist/client',
    emptyOutDir: true,
  },
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: apiTarget,
        changeOrigin: true,
      },
      '/api-docs': {
        target: apiTarget,
        changeOrigin: true,
      },
      '/imageproxy': {
        target: apiTarget,
        changeOrigin: true,
      },
      '/avatarproxy': {
        target: apiTarget,
        changeOrigin: true,
      },
    },
  },
});
