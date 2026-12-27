import React, { useRef, useState } from 'react';
import { UserRound, Camera, KeyRound, ShieldCheck, Phone, Check } from 'lucide-react';
import { PageHeader, SectionCard, Button, Badge, Avatar, DetailGrid, Alert } from '../../design-system/primitives.jsx';
import { useQuery, useData } from '../../contexts/DataContext.jsx';
import { useAuth } from '../../contexts/AuthContext.jsx';
import { useToast } from '../../design-system/toast.jsx';
import { SmartForm } from '../../components/SmartForm.jsx';
import { fileToDataUrl } from '../../utils/format.js';
import { roleLabel } from '../../utils/labels.js';

export default function ProfilePage() {
  const { user, setUser } = useAuth();
  const profileQ = useQuery('getusers_me_profile');
  const meQ = useQuery('getusers_me');
  const data = useData();
  const toast = useToast();
  const fileRef = useRef(null);
  const [avatarPreview, setAvatarPreview] = useState('');
  const [avatarBusy, setAvatarBusy] = useState(false);

  const p = { ...(user || {}), ...(meQ.data || {}), ...(profileQ.data || {}) };

  const onPickAvatar = async (e) => {
    const f = e.target.files?.[0];
    if (!f) return;
    if (f.size > 2 * 1024 * 1024) { toast.error('حجم تصویر پروفایل باید کمتر از ۲ مگابایت باشد.'); return; }
    setAvatarBusy(true);
    try {
      const dataUrl = await fileToDataUrl(f);
      setAvatarPreview(dataUrl);
      // Send immediate PUT to update avatar alongside current names
      await data.mutate('putusers_me_profile', {
        body: { first_name: p.first_name || 'کاربر', last_name: p.last_name || 'پارتمان', phone_number: p.phone_number || undefined, avatar: dataUrl },
      }, { successMessage: 'عکس پروفایل ذخیره شد.', invalidate: ['Users'] });
      profileQ.refetch(); meQ.refetch();
    } catch (err) { toast.error(err?.message || 'ذخیره تصویر انجام نشد.'); }
    finally { setAvatarBusy(false); e.target.value = ''; }
  };

  return (
    <div className="stack-lg">
      <PageHeader
        title="پروفایل و حساب کاربری من"
        subtitle="ویرایش اطلاعات شخصی، تصویر پروفایل و تغییر رمز عبور حساب"
        icon={UserRound}
      />

      <div className="profile-cover-card" style={{ borderRadius: 28 }}>
        <div className="row wrap gap-18" style={{ alignItems: 'center' }}>
          <div className="profile-avatar-ring" style={{ position: 'relative' }}>
            <Avatar name={`${p.first_name || ''} ${p.last_name || ''}`} size="xl" src={avatarPreview || p.avatar} />
            <button type="button" className="icon-btn" style={{ position: 'absolute', bottom: 0, insetInlineEnd: -4, background: 'var(--primary)', color: 'var(--white)', width: 32, height: 32 }} onClick={() => fileRef.current?.click()} title="تغییر عکس پروفایل">
              <Camera size={16} />
            </button>
            <input ref={fileRef} type="file" accept="image/*" hidden onChange={onPickAvatar} disabled={avatarBusy} />
          </div>
          <div style={{ flex: 1, minWidth: 200 }}>
            <h3 className="profile-person-name">{p.first_name || ''} {p.last_name || ''}</h3>
            <p className="profile-unit-sub ltr" style={{ direction: 'ltr', textAlign: 'right', display: 'inline-block', marginTop: 6 }}>{p.phone_number || '—'}</p>
            <div className="row gap-8 mt-8 wrap">
              {p.role && <Badge tone="blue">نقش: {roleLabel(p.role)}</Badge>}
              {avatarBusy && <Badge tone="amber">در حال آپلود تصویر...</Badge>}
            </div>
          </div>
          <Button variant="soft" icon={Camera} loading={avatarBusy} onClick={() => fileRef.current?.click()}>بارگذاری عکس جدید</Button>
        </div>
      </div>

      <div className="layout-1-1">
        <SectionCard
          title="مشخصات فردی"
          subtitle="دریافت از /users/me/ و /users/me/profile/ — ذخیره با PUT /users/me/profile/"
          icon={UserRound}
        >
          <SmartForm
            key={JSON.stringify({ fn: p.first_name, ln: p.last_name })}
            initialValues={{ first_name: p.first_name || '', last_name: p.last_name || '', phone_number: p.phone_number || '' }}
            fields={[
              { name: 'first_name', label: 'نام', required: true },
              { name: 'last_name', label: 'نام خانوادگی', required: true },
              { name: 'phone_number', type: 'phone', label: 'شماره همراه (تغییر شماره در حساب فعلی)', required: true, full: true },
            ]}
            onSubmit={async (vals) => {
              const body = { first_name: vals.first_name, last_name: vals.last_name, phone_number: vals.phone_number };
              if (avatarPreview) body.avatar = avatarPreview;
              return await data.mutate('putusers_me_profile', { body }, { toast: false, successMessage: 'اطلاعات پروفایل شما با موفقیت به‌روزرسانی شد.' });
            }}
            onSuccess={() => { profileQ.refetch(); meQ.refetch(); }}
            submitText="ذخیره تغییرات پروفایل"
          />
        </SectionCard>

        <SectionCard
          title="امنیت و تغییر رمز عبور"
          subtitle="سرویس PUT /users/me/password/ — رمز جدید حداقل ۶ کاراکتر"
          icon={KeyRound}
        >
          <Alert tone="info" className="mb-16">پس از تغییر رمز عبور، در ورودهای بعدی از رمز جدید خود استفاده کنید.</Alert>
          <SmartForm
            operation="putusers_me_password"
            initialValues={{ password: '' }}
            fields={[{ name: 'password', label: 'رمز عبور جدید', type: 'password', minLength: 6, required: true, full: true, placeholder: 'حداقل ۶ کاراکتر' }]}
            submitText="تغییر رمز عبور حساب"
          />
        </SectionCard>
      </div>
    </div>
  );
}
