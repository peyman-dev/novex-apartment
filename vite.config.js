import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

/**
 * پیکربندی Vite — آدرس بک‌اند از همان BASE_URL برنامه خوانده می‌شود.
 *
 * متغیرهای پشتیبانی‌شده (بخش «Development» فایل .env.example):
 *   VITE_BASE_URL               → BASE_URL برنامه (دامنه یا مسیر نسبی)
 *   VITE_API_PREFIX             → پیشوند API، پیش‌فرض /api/v1
 *   VITE_BACKEND_PROXY_TARGET   → مقصد پراکسی توسعه، پیش‌فرض http://localhost
 *   PORT                        → پورت سرور توسعه
 */
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');

  const proxyTarget = env.VITE_BACKEND_PROXY_TARGET || env.VITE_API_PROXY_TARGET || env.BACKEND_ORIGIN || 'http://localhost';
  const apiPrefix = (env.VITE_API_PREFIX || '/api/v1').replace(/\/+$/, '') || '/api/v1';
  const wsTarget = proxyTarget.replace(/^http/, 'ws');

  const httpProxy = (timeout = 15000) => ({
    target: proxyTarget,
    changeOrigin: true,
    timeout,
    proxyTimeout: timeout,
  });

  const proxy = {
    '/api': httpProxy(),
    '/ws': { target: wsTarget, ws: true, changeOrigin: true },
    '/media': { target: proxyTarget, changeOrigin: true },
    '/landing': { target: proxyTarget, changeOrigin: true },
    ...Object.fromEntries(['/healthz', '/readyz', '/go-healthz', '/gateway-stage'].map((p) => [p, httpProxy(5000)])),
  };

  // اگر BASE_URL نسبی با مسیر سفارشی باشد (مثل /backend/api/v1)، همان ریشه هم پراکسی می‌شود.
  const baseUrl = String(env.VITE_BASE_URL || env.VITE_API_BASE_URL || '').trim().replace(/\/+$/, '');
  if (baseUrl.startsWith('/')) {
    const root = baseUrl.replace(/\/api(\/v\d+)?$/i, '');
    const proxyRoot = root && root !== '/' ? root : (baseUrl !== apiPrefix ? baseUrl : '');
    if (proxyRoot && !proxy[proxyRoot]) proxy[proxyRoot] = httpProxy();
  }

  return {
    plugins: [react()],
    server: {
      host: '0.0.0.0',
      port: Number(env.PORT || process.env.PORT) || 5173,
      allowedHosts: true,
      proxy,
    },
    preview: {
      host: '0.0.0.0',
      port: Number(env.PREVIEW_PORT || process.env.PREVIEW_PORT) || 4173,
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
  };
});
