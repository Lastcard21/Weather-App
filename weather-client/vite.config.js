import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  base: './', // ◄— ADD THIS LINE to force relative asset paths
  build: {
    minify: 'esbuild',
    cssMinify: 'esbuild'
  }
});