import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

const proxyTarget = process.env.VITE_BACKEND_PROXY_TARGET || process.env.BACKEND_ORIGIN || 'http://localhost';

export default defineConfig({
  plugins: [react()],
  server: {
    host: '0.0.0.0',
    port: Number(process.env.PORT) || 5173,
    allowedHosts: true,
    proxy: {
      '/api': {
        target: proxyTarget,
        changeOrigin: true,
        timeout: 15000,
        proxyTimeout: 15000,
      },
      '/ws': {
        target: proxyTarget.replace(/^http/, 'ws'),
        ws: true,
        changeOrigin: true,
      },
      '/media': {
        target: proxyTarget,
        changeOrigin: true,
      },
      '/landing': {
        target: proxyTarget,
        changeOrigin: true,
      },
      ...Object.fromEntries(['/healthz', '/readyz', '/go-healthz', '/gateway-stage'].map((p) => [p, {
        target: proxyTarget,
        changeOrigin: true,
        timeout: 5000,
        proxyTimeout: 5000,
      }])),
    },
  },
  preview: {
    host: '0.0.0.0',
    port: 4173,
    allowedHosts: true,
  },
  build: {
    target: 'es2020',
    chunkSizeWarningLimit: 850,
    rollupOptions: {
      output: {
        manualChunks: {
          vendor: ['react', 'react-dom', 'react-router-dom'],
          icons: ['lucide-react'],
          charts: ['recharts'],
        },
      },
    },
  },
});
