# novex-apartment (پارتمان)

پنل مدیریت ساختمان — React + Vite.

## BASE_URL: یک آدرس برای همهٔ درخواست‌ها

تمام درخواست‌های برنامه از اولین قدم ورود/ثبت‌نام تا آخرین سرویس REST،
کانال‌های WebSocket، تصویر کپچا، آواتار کاربر و فایل‌های پیوست، آدرس خود را
از یک منبع واحد می‌گیرند: **`src/api/config.js`**.

هیچ آدرس سروری در صفحات یا سرویس‌ها هارد‌کد نشده است.

### اولویت تعیین BASE_URL

1. مقداری که در زمان اجرا ذخیره شده است (صفحهٔ ورود ← «آدرس سرور»، یا تنظیمات ← «ارتباط و سرور»)
2. `public/runtime-config.js` → `window.__PARTEMAN_CONFIG__.baseUrl` (تغییر بدون بیلد مجدد)
3. متغیر محیطی `VITE_BASE_URL` (یا `VITE_API_BASE_URL` برای سازگاری) در زمان بیلد
4. پیش‌فرض: همان دامنهٔ برنامه + پیشوند `VITE_API_PREFIX` (پیش‌فرض `/api/v1`)

### تغییر بدون بیلد مجدد (استقرار)

فایل `public/runtime-config.js` پیش از اجرای برنامه بارگذاری می‌شود؛ برای هر محیط
(استیجینگ/تولید) کافی است مقدار آن را تغییر دهید:

```js
window.__PARTEMAN_CONFIG__ = { baseUrl: 'https://api.example.com' };
```

### قواعد مقدار‌دهی

| مقدار `VITE_BASE_URL` | آدرس نهایی سرویس‌ها |
| --- | --- |
| خالی | `/api/v1` (همان دامنه، از طریق پراکسی) |
| `https://api.example.com` | `https://api.example.com/api/v1` |
| `https://api.example.com/backend` | `https://api.example.com/backend` (مسیر شما دست‌نخورده) |
| `/backend/api/v1` | `/backend/api/v1` |
| `localhost:8081` / `192.168.1.20:8000` | `http://localhost:8081/api/v1` |

- `healthz`، `readyz`، `go-healthz` و `gateway-stage` در ریشهٔ درگاه سرو می‌شوند:
  بخش `/api/v1` از BASE_URL حذف و همان ریشه استفاده می‌شود.
- آدرس WebSocket از BASE_URL مشتق می‌شود (`http→ws`، `https→wss`، با حفظ ریشهٔ درگاه)
  و در صورت نیاز با `VITE_WS_BASE_URL` جداگانه تنظیم می‌شود.
- آدرس‌های برگشتی سرور (آواتار، کپچا، پیوست‌ها، `/media/...`) با
  `resolveMediaUrl()` مطلق می‌شوند؛ آدرس‌های کامل و `data:`/`blob:` دست‌نخورده می‌مانند.

### تغییر آدرس سرور در زمان اجرا

- **صفحهٔ ورود:** دکمهٔ «آدرس سرور» در بالای فرم → ورود BASE_URL، بررسی ارتباط، ذخیره
- **تنظیمات ← ارتباط و سرور:** همان کنترل، برای تغییر سرور در میانهٔ کار

با ذخیره، نشست فعلی بسته می‌شود و برنامه با سرور جدید به صفحهٔ ورود برمی‌گردد.

### API برنامه

```js
import {
  getBaseUrl, setBaseUrl, resetBaseUrl,      // BASE_URL خام
  getApiBaseUrl, getGatewayBaseUrl,          // BASE_URL + پیشوند / ریشهٔ درگاه
  apiUrl, gatewayUrl, resolveApiPath,        // ساخت آدرس از مسیر قرارداد
  resolveMediaUrl, getWsBaseUrl,             // فایل‌ها و وب‌سوکت
  describeBaseUrl, isValidBaseUrl,           // گزارش و اعتبارسنجی
} from './src/api/config.js';
```

## اجرا

```bash
cp .env.example .env      # در صورت نیاز BASE_URL را تنظیم کنید
npm install
npm run dev               # http://localhost:5173
npm run build             # خروجی تولید
npm test                  # آزمون قرارداد و یکپارچگی (۲۷۷ عملیات)
```

### متغیرهای محیطی

| متغیر | توضیح |
| --- | --- |
| `VITE_BASE_URL` | BASE_URL برنامه (خالی = همان دامنه) |
| `VITE_API_PREFIX` | پیشوند API، پیش‌فرض `/api/v1` |
| `VITE_WS_BASE_URL` | آدرس جداگانهٔ وب‌سوکت (اختیاری) |
| `VITE_API_MODE` | حالت اولیهٔ اتصال: `auto` \| `live` \| `mock` |
| `VITE_BACKEND_PROXY_TARGET` | مقصد پراکسی سرور توسعه (پیش‌فرض `http://localhost`) |
| `PORT` | پورت سرور توسعه |
