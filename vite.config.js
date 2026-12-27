import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

/**
 * پیکربندی Vite — آدرس بک‌اند از همان BASE_URL برنامه خوانده می‌شود.
 *
 * متغیرهای پشتیبانی‌شده:
 *   VITE_BASE_URL               → BASE_URL برنامه (دامنه یا مسیر نسبی)
 *   VITE_API_PREFIX             → پیشوند API، پیش‌فرض /api/v1
 *   VITE_BACKEND_PROXY_TARGET   → مقصد ثابت پراکسی توسعه (اتو‌دیتکت را غیرفعال می‌کند)
 *   VITE_PROXY_CANDIDATES       → فهرست کاندیدهای اتو‌دیتکت، با کاما جدا می‌شود
 *   PORT                        → پورت سرور توسعه
 */

const DEFAULT_CANDIDATES = [
  'http://localhost:8081',
  'http://localhost:8080',
  'http://localhost:8000',
  'http://localhost:80',
  'http://localhost',
];

async function probeTarget(target, timeoutMs = 700) {
  const tryPaths = ['/healthz', '/api/v1/', '/'];
  for (const p of tryPaths) {
    try {
      const res = await fetch(`${target}${p}`, {
        method: 'GET',
        headers: { Accept: '*/*' },
        signal: AbortSignal.timeout(timeoutMs),
      });
      if (res.status < 500) return { ok: true, status: res.status, path: p };
    } catch { /* try next path */ }
  }
  return { ok: false };
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');

  const apiPrefix = (env.VITE_API_PREFIX || '/api/v1').replace(/\/+$/, '') || '/api/v1';
  const baseUrlEnv = String(env.VITE_BASE_URL || env.VITE_API_BASE_URL || '').trim().replace(/\/+$/, '');

  // در توسعه، BASE_URL مطلق به‌جای درخواست مستقیمِ مرورگر (که CORS لازم دارد)
  // از طریق پراکسی Vite سرو می‌شود. برای درخواست مستقیم: VITE_DEV_DIRECT=true
  const wantsDirect = String(env.VITE_DEV_DIRECT || '') === 'true';
  const absoluteBase = /^https?:\/\//i.test(baseUrlEnv) ? baseUrlEnv : '';
  const devProxyRemote = absoluteBase && !wantsDirect ? absoluteBase : '';

  const fixedTarget = (env.VITE_BACKEND_PROXY_TARGET || env.VITE_API_PROXY_TARGET || env.BACKEND_ORIGIN || '').trim()
    || (devProxyRemote ? new URL(devProxyRemote).origin : '');
  const candidates = fixedTarget
    ? [fixedTarget]
    : String(env.VITE_PROXY_CANDIDATES || '').trim()
      ? String(env.VITE_PROXY_CANDIDATES).split(',').map((s) => s.trim()).filter(Boolean)
      : DEFAULT_CANDIDATES;

  // مقصد فعال پراکسی؛ در زمان اجرا با اتو‌دیتکت به‌روزرسانی می‌شود.
  let activeTarget = candidates[0];
  let detected = Boolean(fixedTarget);

  const httpProxy = (timeout = 15000) => ({
    target: activeTarget,
    router: () => activeTarget,
    changeOrigin: true,
    timeout,
    proxyTimeout: timeout,
  });

  const proxy = {
    '/api': httpProxy(),
    '/ws': { target: activeTarget.replace(/^http/, 'ws'), router: () => activeTarget.replace(/^http/, 'ws'), ws: true, changeOrigin: true },
    '/media': { target: activeTarget, router: () => activeTarget, changeOrigin: true },
    '/landing': { target: activeTarget, router: () => activeTarget, changeOrigin: true },
    ...Object.fromEntries(['/healthz', '/readyz', '/go-healthz', '/gateway-stage'].map((p) => [p, httpProxy(8000)])),
  };

  // اگر BASE_URL نسبی با مسیر سفارشی باشد (مثل /backend/api/v1)، همان ریشه هم پراکسی می‌شود.
  const baseUrl = String(env.VITE_BASE_URL || env.VITE_API_BASE_URL || '').trim().replace(/\/+$/, '');
  if (baseUrl.startsWith('/')) {
    const root = baseUrl.replace(/\/api(\/v\d+)?$/i, '');
    const proxyRoot = root && root !== '/' ? root : (baseUrl !== apiPrefix ? baseUrl : '');
    if (proxyRoot && !proxy[proxyRoot]) proxy[proxyRoot] = httpProxy();
  }

  return {
    plugins: [
      react(),
      {
        name: 'parteman-backend-autodetect',
        configureServer(server) {
          if (fixedTarget) {
            server.config.logger.info(`[BASE_URL] پراکسی روی مقصد ثابت: ${activeTarget}${devProxyRemote ? ' (BASE_URL مطلق → از طریق پراکسی، بدون CORS)' : ''}`);
            return;
          }
          (async () => {
            for (const candidate of candidates) {
              const res = await probeTarget(candidate);
              if (res.ok) {
                activeTarget = candidate;
                detected = true;
                server.config.logger.info(`[BASE_URL] بک‌اند پیدا شد: ${candidate} (${res.path} → ${res.status})`);
                return;
              }
            }
            server.config.logger.warn(
              '[BASE_URL] هیچ بک‌اندی در دسترس نیست؛ برنامه با داده‌های نمونه کار می‌کند.\n'
              + `            کاندیدها: ${candidates.join(', ')}\n`
              + '            برای تعیین دستی: VITE_BACKEND_PROXY_TARGET=http://localhost:8081 در .env.local',
            );
          })();
        },
      },
    ],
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
