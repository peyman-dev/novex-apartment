// اندازهٔ رابط کاربری (مقیاس نمایش) — ذخیره در مرورگر و اعمال روی کل صفحه
const KEY = 'parteman.uiScale.v1';
const MIN = 90;
const MAX = 150;
const DEFAULT = 100;

export function getUiScale() {
  try {
    const v = Number(localStorage.getItem(KEY));
    if (Number.isFinite(v) && v >= MIN && v <= MAX) return v;
  } catch { /* ignore */ }
  return DEFAULT;
}

export function applyUiScale(scale) {
  if (typeof document === 'undefined') return;
  const s = Math.min(MAX, Math.max(MIN, Number(scale) || DEFAULT));
  document.documentElement.style.zoom = String(s / 100);
}

export function setUiScale(scale) {
  const s = Math.min(MAX, Math.max(MIN, Math.round(Number(scale) || DEFAULT)));
  try { localStorage.setItem(KEY, String(s)); } catch { /* ignore */ }
  applyUiScale(s);
  return s;
}

export function resetUiScale() {
  try { localStorage.removeItem(KEY); } catch { /* ignore */ }
  applyUiScale(DEFAULT);
  return DEFAULT;
}
