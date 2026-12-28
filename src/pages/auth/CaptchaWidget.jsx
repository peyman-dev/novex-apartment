import React, { useCallback, useEffect, useRef, useState } from 'react';
import { RefreshCw, ShieldCheck } from 'lucide-react';
import { Input, FormField } from '../../design-system/form.jsx';
import { Button, IconButton, Badge } from '../../design-system/primitives.jsx';
import { exec, operationMap, apiUrl } from '../../api/client.js';
import { parseCaptchaResponse, normalizeCaptchaAnswer } from '../../api/captcha.js';

export default function CaptchaWidget({ onVerifiedChange, purpose = 'login' }) {
  const [captcha, setCaptcha] = useState(null);
  const [loading, setLoading] = useState(true);
  const [answer, setAnswer] = useState('');
  const [verified, setVerified] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const cbRef = useRef(onVerifiedChange);
  cbRef.current = onVerifiedChange;

  const loadCaptcha = useCallback(async () => {
    setLoading(true); setError(''); setVerified(false); setAnswer('');
    cbRef.current?.(false, null);
    const endpoint = apiUrl(operationMap.getauth_captcha.path);
    try {
      const res = await exec('getauth_captcha');
      const parsed = parseCaptchaResponse(res);
      if (!parsed.token && !parsed.image && !parsed.question) {
        // پاسخ رسید ولی هیچ فیلد شناخته‌شده‌ای نداشت — برای عیب‌یابی شکل خام را نشان می‌دهیم.
        setCaptcha(null);
        setError(`پاسخ کد امنیتی قابل خواندن نبود. (${endpoint})`);
        console.warn('[captcha] پاسخ ناشناخته:', res?.raw ?? res);
        return;
      }
      setCaptcha(parsed);
    } catch (err) {
      const status = err?.status ? ` → ${err.status}` : '';
      setError(`${err?.message || 'دریافت کد امنیتی انجام نشد.'} (${endpoint}${status})`);
    } finally {
      setLoading(false);
    }
  }, [purpose]);

  useEffect(() => { loadCaptcha(); }, [loadCaptcha]);

  const verify = async () => {
    if (!answer.trim()) { setError('لطفاً پاسخ کد امنیتی را وارد کنید.'); return; }
    setBusy(true); setError('');
    try {
      // purpose باید همان مقداری باشد که با خود کپچا صادر شده (پیش‌فرض general در بک‌اند).
      const purposeForValidation = captcha.purpose || purpose;
      await exec('postauth_captcha_validation', { body: { token: captcha.token, answer: normalizeCaptchaAnswer(answer, { letters: Boolean(captcha?.image) }), purpose: purposeForValidation } });
      setVerified(true);
      onVerifiedChange?.(true, captcha.token);
    } catch (err) {
      setError(err?.fieldErrors?.answer?.[0] || err?.message || 'پاسخ کد امنیتی نادرست است.');
      setVerified(false);
      onVerifiedChange?.(false, null);
    } finally {
      setBusy(false);
    }
  };

  const hint = verified
    ? undefined
    : captcha?.image
      ? 'کد داخل تصویر (حروف و اعداد، بدون فاصله) را وارد کنید و دکمهٔ تأیید را بزنید.'
      : 'حاصل جمع اعداد را وارد کنید و دکمهٔ تأیید را بزنید.';

  return (
    <FormField label="کد امنیتی (کپچا)" error={error} hint={hint}>
      <div className="captcha-card">
        <div className="captcha-question">
          {loading ? '...' : verified
            ? <ShieldCheck size={26} color="#14a986" />
            : captcha?.image
              ? <img src={captcha.image} alt="کد امنیتی" onError={() => { setCaptcha((c) => (c ? { ...c, image: '' } : c)); setError('تصویر کد امنیتی بارگذاری نشد. دکمهٔ کد جدید را بزنید.'); }} />
              : (captcha?.question || '—')}
        </div>
        <div className="row gap-8 flex-1">
          <Input
            value={answer}
            onChange={(e) => { setAnswer(normalizeCaptchaAnswer(e.target.value, { letters: Boolean(captcha?.image) })); setVerified(false); }}
            placeholder={captcha?.image ? 'کد تصویر' : 'پاسخ'}
            ltr
            inputMode={captcha?.image ? 'text' : 'numeric'}
            autoComplete="off"
            spellCheck={false}
            autoCapitalize="characters"
            maxLength={12}
            disabled={verified}
            className="flex-1"
            style={{ marginBottom: 0 }}
          />
          <IconButton icon={RefreshCw} variant="soft" label="کد جدید" onClick={loadCaptcha} disabled={loading} />
        </div>
      </div>
      <div className="row between mt-8">
        {verified ? <Badge tone="mint">کد امنیتی تأیید شد</Badge> : <span />}
        {!verified && <Button variant="soft" size="sm" loading={busy} onClick={verify} disabled={loading || !captcha}>تأیید کد امنیتی</Button>}
      </div>
    </FormField>
  );
}
