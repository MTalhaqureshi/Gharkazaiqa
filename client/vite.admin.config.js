import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  root: './admin',
  envDir: '../',
  server: {
    port: 5174,
    strictPort: true,
  },
});
