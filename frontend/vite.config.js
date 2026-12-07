import { defineConfig } from 'vite';
import { resolve } from 'path';

export default defineConfig({
  root: '.',
  build: {
    outDir: 'dist',
    rollupOptions: {
      input: {
        main: resolve(__dirname, 'index.html'),
        user: resolve(__dirname, 'src/pages/User/index.html'),
        admin: resolve(__dirname, 'src/pages/Admin/admin.html'),
        nexcart: resolve(__dirname, 'src/pages/NexCart/index.html')
      }
    }
  },
  server: {
    host: '0.0.0.0',
    port: 3000,
    open: true
  },
  preview: {
    host: '0.0.0.0',
    port: 3000
  }
});
