import { fieldLabel } from '../utils/labels.js';

export class ApiError extends Error {
  constructor(message, { status = 0, code = '', fieldErrors = {}, data = null, cause = null, retryAfter = null, isNetwork = false } = {}) {
    super(message || 'خطایی در انجام درخواست رخ داد.');
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
    this.fieldErrors = fieldErrors || {};
    this.data = data;
    this.cause = cause;
    this.retryAfter = retryAfter;
    this.isNetwork = isNetwork;
  }
}

const STATUS_MESSAGES = {
  0: 'ارتباط با سرور برقرار نشد. لطفاً اتصال اینترنت و نشانی سرویس را بررسی کنید.',
  400: 'اطلاعات واردشده معتبر نیست. لطفاً موارد مشخص‌شده را بررسی کنید.',
  401: 'نشست شما منقضی شده یا اطلاعات ورود نادرست است. لطفاً دوباره وارد شوید.',
  403: 'شما مجوز لازم برای انجام این عملیات یا مشاهده این بخش را ندارید.',
  404: 'رکورد یا سرویس موردنظر پیدا نشد. ممکن است حذف یا منتقل شده باشد.',
  405: 'این روش درخواست برای سرویس انتخاب‌شده مجاز نیست.',
  409: 'این عملیات با یک رکورد موجود تداخل دارد.',
  413: 'حجم فایل ارسالی بیش از حد مجاز سرور است.',
  422: 'اطلاعات فرم قابل پردازش نیست. لطفاً فیلدها را بررسی کنید.',
  429: 'تعداد درخواست‌ها بیش از حد مجاز است. لطفاً کمی بعد دوباره تلاش کنید.',
  500: 'خطای داخلی سرور رخ داد. لطفاً بعداً دوباره تلاش کنید.',
  502: 'درگاه ارتباطی به سرویس اصلی دسترسی ندارد. لطفاً چند لحظه بعد تلاش کنید.',
  503: 'سرویس موقتاً در دسترس نیست. لطفاً کمی بعد دوباره تلاش کنید.',
  504: 'زمان پاسخ‌گویی سرور به پایان رسید. لطفاً دوباره تلاش کنید.',
};

export function extractFieldErrors(body) {
  const raw = body?.data?.errors ?? body?.errors ?? body?.data?.fields_errors ?? null;
  if (!raw || typeof raw !== 'object') return {};
  const result = {};
  for (const [key, value] of Object.entries(raw)) {
    if (Array.isArray(value)) result[key] = value.map(String).join('، ');
    else if (typeof value === 'string') result[key] = value;
    else if (value && typeof value === 'object') result[key] = Object.values(value).flat().join('، ');
  }
  return result;
}

export function normalizeApiError(body, status = 0, extra = {}) {
  const fieldErrors = extra.fieldErrors || extractFieldErrors(body);
  const detail = typeof body?.detail === 'string' ? body.detail : '';
  const serverMsg = typeof body?.message === 'string' ? body.message : (detail || (typeof body?.error === 'string' ? body.error : ''));
  const nonField = Array.isArray(body?.data?.errors) ? body.data.errors.join('، ') : body?.data?.detail;
  const statusMsg = STATUS_MESSAGES[status] || STATUS_MESSAGES[Math.floor(status / 100) * 100] || 'پاسخ نامعتبر از سرور دریافت شد.';
  let message = serverMsg || nonField || statusMsg;
  if (status === 0) message = STATUS_MESSAGES[0];
  return new ApiError(message, {
    status,
    code: body?.code || body?.error_code || '',
    fieldErrors,
    data: body?.data ?? body,
    retryAfter: extra.retryAfter || null,
    isNetwork: Boolean(extra.isNetwork || status === 0),
  });
}

export function describeFieldError(errors = {}) {
  return Object.entries(errors)
    .filter(([, v]) => v)
    .map(([k, v]) => `${fieldLabel(k)}: ${v}`)
    .join('\n');
}
