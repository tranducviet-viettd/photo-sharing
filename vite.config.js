import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    host: '0.0.0.0',
    port: 5173,
    proxy: {
      '/admin': {
        target: 'http://localhost:8081',
        changeOrigin: true,
      },
      '/user': {
        target: 'http://localhost:8081',
        changeOrigin: true,
      },
      '/photosOfUser': {
        target: 'http://localhost:8081',
        changeOrigin: true,
      },
      '/images': {
        target: 'http://localhost:8081',
        changeOrigin: true,
      },
      '/commentsOfPhoto': {
        target: 'http://localhost:8081',
        changeOrigin: true,
      },
      '/photos/new': {
        target: 'http://localhost:8081',
        changeOrigin: true,
      },
    },
  },
});