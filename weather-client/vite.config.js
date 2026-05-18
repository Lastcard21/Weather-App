import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react'; // if you use standard react plugin, keep it. If you use @vitejs/react-swc, use that instead.

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  build: {
    minify: 'esbuild', // This bypasses lightningcss entirely
    cssMinify: 'esbuild' // Forces the CSS to bundle with esbuild as well
  }
});