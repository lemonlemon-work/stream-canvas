import { defineConfig } from 'vite';

export default defineConfig({
  server: {
    port: 3000,
    open: '/example.html'
  },
  build: {
    rollupOptions: {
      input: {
        main: './example.html'
      }
    }
  }
});
