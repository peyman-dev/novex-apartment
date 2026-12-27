import React, { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import SettingsDialog from '../../components/SettingsDialog.jsx';

// صفحهٔ تنظیمات = میزبان دیالوگ تنظیمات (به سبک تلگرام).
// مسیر /settings → دیالوگ با فهرست اصلی؛ مسیر /profile → دیالوگ با تب «حساب کاربری».
export default function SettingsPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const [open, setOpen] = useState(true);
  const initialTab = location.pathname.startsWith('/profile') ? 'account' : null;

  const handleClose = () => {
    setOpen(false);
    const idx = window.history.state?.idx;
    setTimeout(() => {
      if (Number.isFinite(idx) && idx > 0) navigate(-1);
      else navigate('/dashboard', { replace: true });
    }, 0);
  };

  return <SettingsDialog open={open} onClose={handleClose} initialTab={initialTab} />;
}
