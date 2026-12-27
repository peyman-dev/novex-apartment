import React, { useCallback, useEffect, useRef, useState } from 'react';
import { RefreshCw, ShieldCheck } from 'lucide-react';
import { Input } from '../../design-system/form.jsx';
import { Button, IconButton, Badge } from '../../design-system/primitives.jsx';
import { exec } from '../../api/client.js';
import { toEnglishDigits, toPersianDigits } from '../../utils/format.js';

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
    try {
      const res = await exec('getauth_captcha');
      const data = res.data || res.raw || {};
      const inner = data.captcha_data || {};
      setCaptcha({ token: data.token || inner.token, question: inner.question, image: data.image_url || inner.image_url });
    } catch (err) {
      setError(err?.message || 'دریافت کد امنیتی انجام نشد.');
    } finally {
      setLoading(false);
    }
  }, [purpose]);

  useEffect(() => { loadCaptcha(); }, [loadCaptcha]);

  const verify = async () => {
    if (!answer.trim()) { setError('لطفاً پاسخ کد امنیتی را وارد کنید.'); return; }
    setBusy(true); setError('');
    try {
      await exec('postauth_captcha_validation', { body: { token: captcha.token, answer: toEnglishDigits(answer), purpose } });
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

  return (
    <div className="captcha-field">
      <div className="captcha-card">
        <div className="captcha-question">
          {loading ? '...' : verified ? <ShieldCheck size={26} color="var(--success)" /> : captcha?.image ? <img src={captcha.image} alt="کد امنیتی" /> : (captcha?.question || '—')}
        </div>
        <div className="row gap-8 flex-1">
          <Input
            label="کد امنیتی (کپچا)"
            value={answer}
            onChange={(event) => { setAnswer(toPersianDigits(toEnglishDigits(event.target.value).replace(/[^\d]/g, ''))); setVerified(false); }}
            placeholder="پاسخ"
            ltr
            inputMode="numeric"
            disabled={verified}
            className="flex-1"
            style={{ marginBottom: 0 }}
            error={error}
            hint={verified ? undefined : 'حاصل جمع اعداد را وارد کنید و دکمه تأیید را بزنید.'}
          />
          <IconButton icon={RefreshCw} variant="soft" label="کد جدید" onClick={loadCaptcha} disabled={loading} />
        </div>
      </div>
      <div className="row between mt-8">
        {verified ? <Badge tone="mint">کد امنیتی تأیید شد</Badge> : <span />}
        {!verified && <Button variant="soft" size="sm" loading={busy} onClick={verify} disabled={loading || !captcha}>تأیید کد امنیتی</Button>}
      </div>
    </div>
  );
}
