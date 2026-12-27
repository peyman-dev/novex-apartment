import { resolveMediaUrl } from './config.js';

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
