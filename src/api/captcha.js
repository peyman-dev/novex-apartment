import { resolveMediaUrl } from './config.js';
import { toEnglishDigits } from '../utils/format.js';

/**
 * پاسخ کپچا در بک‌اندهای مختلف شکل‌های متفاوتی دارد:
 *   { success, token, image_url, captcha_data: { question, ... } }
 *   { success, data: { token, image_url, captcha_data: { ... } } }
 *   { token, image: 'data:image/png;base64,...', question }
 * این تابع همهٔ آن‌ها را به یک شکل یکسان تبدیل می‌کند.
 */
export function parseCaptchaResponse(res) {
  const candidates = [];
  const push = (value) => { if (value && typeof value === 'object' && !Array.isArray(value)) candidates.push(value); };
  push(res?.data);
  push(res?.raw);
  push(res?.data?.data);
  push(res?.raw?.data);
  push(res?.data?.captcha_data);
  push(res?.raw?.captcha_data);

  for (const item of candidates) {
    const inner = (item.captcha_data && typeof item.captcha_data === 'object') ? item.captcha_data : {};
    const token = item.token || item.captcha_token || inner.token || item.id || '';
    const image = item.image_url || item.image || item.captcha_image || inner.image_url || inner.image || '';
    const question = item.question || inner.question || item.text || item.captcha_question || '';
    if (token || image || question) {
      return { token, image: image ? resolveMediaUrl(image) : '', question, purpose: inner.purpose || '' };
    }
  }
  return { token: '', image: '', question: '' };
}

/**
 * پاک‌سازی پاسخ کپچا.
 * کپچای تصویری می‌تواند حروف و اعداد باشد (مثل «7UQ3B»)، پس فقط حروف لاتین و اعداد
 * نمایش داده می‌شوند؛ ارقام فارسی/عربی به لاتین تبدیل و حروف به حروف بزرگ یکسان می‌شوند.
 * برای کپچای متنی (حاصل جمع) فقط ارقام مجاز است.
 */
export function normalizeCaptchaAnswer(value = '', { letters = false } = {}) {
  const english = toEnglishDigits(String(value ?? ''));
  if (!letters) return english.replace(/[^0-9]/g, '');
  return english
    .replace(/[^a-zA-Z0-9]/g, '')
    .toUpperCase();
}
