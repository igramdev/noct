import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'node:path';

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
      '@contracts': path.resolve(__dirname, './src/contracts'),
      '@core': path.resolve(__dirname, './src/core'),
      '@audio': path.resolve(__dirname, './src/audio'),
      '@shaders': path.resolve(__dirname, './src/shaders'),
      '@decks': path.resolve(__dirname, './src/decks'),
      '@ai': path.resolve(__dirname, './src/ai'),
      '@scenes': path.resolve(__dirname, './src/scenes'),
      '@output': path.resolve(__dirname, './src/output'),
      '@controls': path.resolve(__dirname, './src/controls'),
      '@ui': path.resolve(__dirname, './src/ui'),
      '@hooks': path.resolve(__dirname, './src/hooks'),
      '@store': path.resolve(__dirname, './src/store'),
    },
  },
  // GLSL files are imported as raw strings via `?raw` query
  // e.g. `import tunnelSrc from './tunnel.glsl?raw'`
  assetsInclude: ['**/*.glsl', '**/*.frag', '**/*.vert'],
  server: {
    port: 5173,
    open: true,
  },
});
