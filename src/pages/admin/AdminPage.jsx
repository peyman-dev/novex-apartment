import React, { useState } from 'react';
import { ShieldAlert, ShieldCheck, Users, Building2, UserCheck, UserX, Sparkles, Lock } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext.jsx';
import { useList, useQuery, useData } from '../../contexts/DataContext.jsx';
import { useToast } from '../../design-system/toast.jsx';
import { useConfirm } from '../../design-system/overlays.jsx';
import { PageHeader, SectionCard, StatCard, Button, Badge, Avatar, Alert, DetailGrid } from '../../design-system/primitives.jsx';
import { DataTable } from '../../design-system/data.jsx';
import { Input } from '../../design-system/form.jsx';
import { toPersianDigits } from '../../utils/format.js';
import { roleLabel } from '../../utils/labels.js';

export default function AdminPage() {
  const { effectiveRole, switchContext, switchContextByIndex, contexts } = useAuth();
  const isAdmin = effectiveRole === 'super_admin';

  return (
    <div className="stack-lg">
      <PageHeader
        title="مدیریت کلی سامانه"
        subtitle="پنل مدیریت پلتفرم پارتمان برای مدیران ارشد سامانه — نظارت روی ساختمان‌ها، کاربران و دسترسی‌های مدیر کل"
        icon={ShieldAlert}
      />
      {isAdmin ? <AdminContent /> : <AdminGate />}
    </div>
  );
}

function AdminGate() {
  const { switchContext } = useAuth();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const toast = useToast();

  const enterAsAdmin = async () => {
    setBusy(true); setError('');
    try {
      // Switch context to super_admin via official POST /accounts/context/switch/ — server enforces RBAC.
      await switchContext('super_admin');
      toast.success('تغییر نقش به مدیر کل انجام شد.');
    } catch (e) {
      setError(e?.message || 'تغییر نقش به مدیر کل انجام نشد. لطفاً دوباره تلاش کنید.');
    } finally { setBusy(false); }
  };

  return (
    <SectionCard>
      <div className="stack" style={{ alignItems: 'center', textAlign: 'center', padding: '28px 12px' }}>
        <span className="mode-option-icon" style={{ width: 68, height: 68, borderRadius: 22 }}><Lock size={32} /></span>
        <h3 className="fw-800 fs-18">این بخش مخصوص مدیر کل سامانه است</h3>
        <p className="muted small" style={{ maxWidth: 540, lineHeight: 1.95 }}>
          اگر حساب شما دسترسی مدیر کل دارد، روی دکمه زیر بزنید تا زمینه فعال شما به مدیر کل تغییر کند.
        </p>
        {error && <Alert tone="danger">{error}</Alert>}
        <Button variant="primary" size="lg" icon={ShieldCheck} loading={busy} onClick={enterAsAdmin}>تغییر زمینه فعال به مدیر کل</Button>
      </div>
    </SectionCard>
  );
}

function AdminContent() {
  const overviewQ = useQuery('getadmin_overview');
  const data = useData();
  const toast = useToast();
  const confirm = useConfirm();
  const { user } = useAuth();

  const [q, setQ] = useState('');
  const [aptQ, setAptQ] = useState('');
  const usersQ = useList('getadmin_users', { params: { q: q || undefined, limit: 50 } });
  const aptsQ = useList('getadmin_apartments', { params: { q: aptQ || undefined } });
  const [section, setSection] = useState('users');
  const [userDetail, setUserDetail] = useState(null);

  const ov = overviewQ.data || {};

  const grantSuperAdmin = async (u) => {
    const ok = await confirm({ title: 'اعطای دسترسی مدیر کل', message: `به کاربر «${u.first_name} ${u.last_name}» دسترسی مدیر کل اعطا شود؟`, tone: 'warning' });
    if (!ok) return;
    try {
      await data.mutate('postadmin_users_id_super_admin', { pathParams: { id: u.id }, body: {} });
      setUserDetail(null);
    } catch (e) { toast.error(e?.message || 'اعطای دسترسی انجام نشد.'); }
  };

  const revokeSuperAdmin = async (u) => {
    const ok = await confirm({ title: 'لغو دسترسی مدیر کل', message: `دسترسی مدیر کل از «${u.first_name} ${u.last_name}» گرفته شود؟`, tone: 'danger' });
    if (!ok) return;
    try {
      await data.mutate('deleteadmin_users_id_super_admin', { pathParams: { id: u.id } });
      setUserDetail(null);
    } catch (e) { toast.error(e?.message || 'لغو دسترسی انجام نشد.'); }
  };

  return (
    <>
      <div className="grid-4 gap-16">
        <StatCard icon={Users} label="کل کاربران پلتفرم" value={toPersianDigits(ov.total_users || 0)} meta={`${toPersianDigits(ov.new_this_month || 0)} کاربر جدید این ماه`} tone="blue" />
        <StatCard icon={UserCheck} label="کاربران فعال" value={toPersianDigits(ov.active_users || 0)} tone="mint" />
        <StatCard icon={Building2} label="کل ساختمان‌های ثبت‌شده" value={toPersianDigits(ov.total_apartments || 0)} meta={`${toPersianDigits(ov.total_units || 0)} واحد ثبت‌شده`} tone="purple" />
        <StatCard icon={ShieldCheck} label="مدیران فعال ساختمان" value={toPersianDigits(ov.active_managers || 0)} tone="amber" />
      </div>

      <div className="row gap-10 wrap">
        <Button variant={section === 'users' ? 'dark' : 'soft'} icon={Users} onClick={() => setSection('users')}>مدیریت کاربران و دسترسی مدیر کل</Button>
        <Button variant={section === 'apartments' ? 'dark' : 'soft'} icon={Building2} onClick={() => setSection('apartments')}>فهرست کل ساختمان‌های سامانه</Button>
      </div>

      {section === 'users' ? (
        <SectionCard
          title="کاربران پلتفرم"
          subtitle="جست‌وجوی نام یا شماره همراه و مدیریت نقش مدیر کل"
          icon={Users}
        >
          <div className="mb-16">
            <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="جست‌وجو بر اساس نام یا شماره همراه کاربر..." ltr={/^\d/.test(q)} />
          </div>
          <DataTable
            loading={usersQ.loading}
            rows={usersQ.items}
            onRowClick={(u) => setUserDetail(u)}
            columns={[
              { key: 'full_name', label: 'کاربر', render: (u) => <div className="row gap-10"><Avatar name={`${u.first_name} ${u.last_name}`} size="sm" /><span className="fw-700">{u.first_name} {u.last_name}</span></div> },
              { key: 'phone_number', label: 'شماره همراه', render: (u) => <span className="ltr">{u.phone_number}</span> },
              { key: 'role', label: 'نقش فعلی', render: (u) => <Badge tone={u.role === 'super_admin' ? 'dark' : 'blue'}>{u.role === 'super_admin' ? 'مدیر کل' : roleLabel(u.role)}</Badge> },
              { key: 'actions', label: 'مدیریت نقش مدیر کل', render: (u) => (
                <div className="row gap-6" onClick={(e) => e.stopPropagation()}>
                  {u.role !== 'super_admin'
                    ? <Button size="xs" variant="soft" icon={ShieldCheck} onClick={() => grantSuperAdmin(u)}>اعطای دسترسی مدیر کل</Button>
                    : <Button size="xs" variant="danger-soft" icon={UserX} onClick={() => revokeSuperAdmin(u)}>لغو دسترسی مدیر کل</Button>}
                </div>
              ) },
            ]}
          />
        </SectionCard>
      ) : (
        <SectionCard title="ساختمان‌های سامانه" subtitle="جست‌وجوی ساختمان‌ها با نام">
          <div className="mb-16"><Input value={aptQ} onChange={(e) => setAptQ(e.target.value)} placeholder="نام ساختمان..." /></div>
          <DataTable
            loading={aptsQ.loading}
            rows={aptsQ.items}
            columns={[
              { key: 'title', label: 'عنوان ساختمان', render: (a) => <b>{a.title}</b> },
              { key: 'status', label: 'وضعیت', render: (a) => <Badge tone="mint">{a.status || 'active'}</Badge> },
              { key: 'id', label: 'شناسه ساختمان', render: (a) => <span className="ltr small muted">{a.id}</span> },
            ]}
          />
        </SectionCard>
      )}

      {userDetail && (
        <SectionCard title={`پرونده کاربر: ${userDetail.first_name} ${userDetail.last_name}`} icon={ShieldCheck} actions={<Button size="xs" variant="soft" onClick={() => setUserDetail(null)}>بستن</Button>}>
          <DetailGrid data={userDetail} />
        </SectionCard>
      )}
    </>
  );
}
