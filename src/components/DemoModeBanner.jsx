import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FlaskConical, RefreshCw, PlugZap, Server, Settings2 } from 'lucide-react';
import { Button } from '../design-system/primitives.jsx';
import { useToast } from '../design-system/toast.jsx';
import { useAuth } from '../contexts/AuthContext.jsx';

/**
 * نشانگر حالت نمایشی — تا زمانی که داده‌های واقعی از سرور نیامده باشد،
 * در همهٔ صفحات دیده می‌شود تا داده‌های نمونه با داده‌های واقعی اشتباه نشوند.
 */
export default function DemoModeBanner() {
  const { isMock, checkConnectionNow, switchToLive, connection, baseUrl } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const [checking, setChecking] = useState(false);
  const [details, setDetails] = useState(false);

  if (!isMock) return null;

  const check = async () => {
    setChecking(true);
    try {
      const ok = await checkConnectionNow();
      if (ok) {
        toast.success('سرور در دسترس است. برای ادامه با داده‌های واقعی دوباره وارد شوید.');
        await switchToLive(baseUrl || '');
      } else {
        toast.error('سرور در دسترس نیست. آدرس BASE_URL و اجرای بک‌اند را بررسی کنید.');
        setDetails(true);
      }
    } finally {
      setChecking(false);
    }
  };

  return (
    <div className="demo-banner" role="status">
      <div className="demo-banner-main">
        <span className="demo-banner-icon"><FlaskConical size={18} /></span>
        <div className="demo-banner-copy">
          <strong>حالت نمایشی — این اعداد دادهٔ نمونه است، نه اطلاعات واقعی ساختمان شما</strong>
          <span className="small">
            سرور داده‌های واقعی در دسترس نبود؛ برای دیدن اطلاعات خودتان، آدرس سرور را تنظیم کنید و دوباره وارد شوید.
          </span>
        </div>
        <div className="demo-banner-actions">
          <Button size="xs" variant="primary" icon={PlugZap} loading={checking} onClick={check}>اتصال به سرور واقعی</Button>
          <Button size="xs" variant="soft" icon={Settings2} onClick={() => navigate('/settings?tab=connection')}>آدرس سرور</Button>
          <Button size="xs" variant="ghost" icon={RefreshCw} onClick={check} disabled={checking}>بررسی مجدد</Button>
        </div>
      </div>
      {details && (
        <div className="demo-banner-details small">
          <Server size={13} /> آدرس فعلی سرویس‌ها: <b className="ltr">{connection?.apiBaseUrl || '—'}</b> — {connection?.message || 'بدون پاسخ'}
        </div>
      )}
    </div>
  );
}
