import React, { useState } from 'react';
import { Bell, BellRing, CheckCheck, SlidersHorizontal, MessageSquarePlus, Smartphone, Globe, Send } from 'lucide-react';
import { PageHeader, SectionCard, Button, Badge, DetailGrid, EmptyState, Alert } from '../../design-system/primitives.jsx';
import { Tabs, FilterToolbar } from '../../design-system/data.jsx';
import { DataTable } from '../../design-system/data.jsx';
import { Modal } from '../../design-system/overlays.jsx';
import { useList, useQuery, useData } from '../../contexts/DataContext.jsx';
import { useToast } from '../../design-system/toast.jsx';
import { FormModal } from '../../components/common.jsx';
import { dateCell } from '../../components/common.jsx';
import { PREFERENCE_ITEMS } from '../../utils/labels.js';
import { toPersianDigits } from '../../utils/format.js';

export default function NotificationsPage() {
  const [tab, setTab] = useState('all');
  return (
    <div className="stack-lg">
      <PageHeader
        title="اعلان‌ها و اطلاع‌رسانی ساختمان"
        subtitle="مشاهده اعلان‌های ساکنین و مدیران، سفارشی‌سازی تنظیمات دریافت پیامک و اعلان و ارسال پیام به واحدها"
        icon={Bell}
      />
      <Tabs value={tab} onChange={setTab} items={[
        { id: 'all', label: 'اعلان‌های من', icon: Bell },
        { id: 'manager', label: 'اعلان‌های مدیریتی', icon: BellRing },
        { id: 'preferences', label: 'تنظیمات دریافت اعلان', icon: SlidersHorizontal },
      ]} />
      {tab === 'all' && <NotificationsList />}
      {tab === 'manager' && <ManagerNotificationsList />}
      {tab === 'preferences' && <PreferencesPanel />}
    </div>
  );
}

function NotificationsList() {
  const data = useData();
  const [filterUnread, setFilterUnread] = useState(false);
  const q = useList('getnotifications');
  const [sendOpen, setSendOpen] = useState(false);

  const items = filterUnread ? q.items.filter((n) => !n.is_read) : q.items;
  const unreadCount = q.items.filter((n) => !n.is_read).length;

  return (
    <SectionCard
      title={`صندوق اعلان‌ها (${toPersianDigits(unreadCount)} خوانده‌نشده)`}
      subtitle="سرویس‌های GET /notifications/ و POST /notifications/{id}/read/"
      icon={Bell}
      actions={<>
        <Button size="sm" variant="soft" onClick={() => setFilterUnread((x) => !x)}>{filterUnread ? 'نمایش همه' : 'فقط خوانده‌نشده‌ها'}</Button>
        <Button size="sm" variant="primary" icon={MessageSquarePlus} onClick={() => setSendOpen(true)}>ارسال اعلان به واحدها</Button>
      </>}
    >
      {items.length === 0 ? <EmptyState icon={Bell} title="اعلان جدیدی وجود ندارد" /> : (
        <div className="stack">
          {items.map((n) => (
            <div key={n.id} className="row between wrap card card-padded" style={{ background: n.is_read ? 'var(--white)' : 'var(--surface-soft)', borderColor: n.is_read ? 'var(--border)' : 'var(--primary-soft)' }}>
              <div className="stack" style={{ gap: 4, maxWidth: 720 }}>
                <div className="row gap-8 wrap">
                  <span className="fw-800 fs-14">{n.title}</span>
                  {n.is_read ? <Badge tone="gray">خوانده شده</Badge> : <Badge tone="blue">جدید</Badge>}
                </div>
                <p className="muted small">{n.description}</p>
                <span className="muted small" style={{ fontSize: 11 }}>{dateCell(n.created_at, true)}</span>
              </div>
              {!n.is_read && (
                <Button
                  size="sm" variant="outline" icon={CheckCheck}
                  onClick={() => data.mutate('postnotifications_id_read', { pathParams: { id: n.id }, body: {} }, { toast: false })}
                >علامت خوانده‌شده</Button>
              )}
            </div>
          ))}
        </div>
      )}

      <FormModal
        open={sendOpen} onClose={() => setSendOpen(false)}
        title="ارسال اعلان اختصاصی به واحدها"
        description="سرویس رسمی POST /units/notifications/"
        operation="postunits_notifications"
        fields={[
          { name: 'title', label: 'عنوان اعلان', required: true, full: true },
          { name: 'description', label: 'متن پیام برای ساکنین', type: 'textarea', rows: 3, required: true, full: true },
          { name: 'unit_ids', type: 'entityMulti', entity: 'units', label: 'انتخاب واحدهای گیرنده (خالی = همه واحدها)', full: true },
        ]}
        onSuccess={() => setSendOpen(false)}
      />
    </SectionCard>
  );
}

function ManagerNotificationsList() {
  const q = useList('getmanager_notifications', { params: { page: 1, page_size: 50 } });
  return (
    <SectionCard title="اعلان‌های مخصوص مدیر ساختمان" subtitle="سرویس GET /manager/notifications/">
      <DataTable
        loading={q.loading}
        rows={q.items}
        columns={[
          { key: 'title', label: 'عنوان', render: (n) => <span className="fw-700">{n.title}</span> },
          { key: 'description', label: 'متن اعلان' },
          { key: 'created_at', label: 'زمان دریافت', render: (n) => dateCell(n.created_at, true) },
          { key: 'is_read', label: 'وضعیت', render: (n) => <Badge tone={n.is_read ? 'gray' : 'blue'}>{n.is_read ? 'خوانده شده' : 'جدید'}</Badge> },
        ]}
      />
    </SectionCard>
  );
}

function PreferencesPanel() {
  const q = useQuery('getnotifications_preferences');
  const data = useData();
  const toast = useToast();
  const [draft, setDraft] = useState(null);
  const [busy, setBusy] = useState(false);

  const source = q.data || {};
  const current = draft || Object.fromEntries(PREFERENCE_ITEMS.map((it) => {
    const cur = source[it.key] || {};
    return [it.key, { in_app: Boolean(cur.in_app), sms: Boolean(cur.sms) }];
  }));

  const update = (key, field, val) => {
    setDraft({ ...current, [key]: { ...(current[key] || {}), [field]: val } });
  };

  const save = async () => {
    setBusy(true);
    try {
      // Only the exact 7 preference keys defined in contract mapKeys — never extra keys.
      const payload = {};
      for (const item of PREFERENCE_ITEMS) payload[item.key] = { in_app: Boolean(current[item.key]?.in_app), sms: Boolean(current[item.key]?.sms) };
      await data.mutate('putnotifications_preferences', { body: payload }, { invalidate: ['Notifications'] });
      setDraft(null);
      q.refetch();
    } catch (e) { toast.error(e?.message || 'ذخیره تنظیمات انجام نشد.'); }
    finally { setBusy(false); }
  };

  return (
    <SectionCard
      title="ترجیحات اعلان برای ۷ رویداد کلیدی"
      subtitle="سرویس GET و PUT /notifications/preferences/ — هر رویداد را به‌طور مستقل برای پیام داخل سامانه یا پیامک تنظیم کنید."
      icon={SlidersHorizontal}
    >
      {q.loading ? <p className="muted small">در حال دریافت تنظیمات...</p> : (
        <div className="stack">
          <div className="row justify-between muted small fw-700" style={{ padding: '0 4px' }}>
            <span>رویداد</span>
            <div className="row gap-24">
              <span className="row gap-4"><Smartphone size={14} /> پیامک (SMS)</span>
              <span className="row gap-4"><Globe size={14} /> داخل سامانه</span>
            </div>
          </div>
          {PREFERENCE_ITEMS.map((it) => (
            <div key={it.key} className="between wrap card card-padded" style={{ background: 'var(--surface-soft)' }}>
              <div>
                <div className="fw-700 fs-13">{it.label}</div>
                <div className="muted small mt-4">{it.description}</div>
              </div>
              <div className="row gap-24">
                <label className="switch-inline" style={{ cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                  <input type="checkbox" checked={Boolean(current[it.key]?.sms)} onChange={(e) => update(it.key, 'sms', e.target.checked)} />
                  <span className="small">پیامک</span>
                </label>
                <label className="switch-inline" style={{ cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                  <input type="checkbox" checked={Boolean(current[it.key]?.in_app)} onChange={(e) => update(it.key, 'in_app', e.target.checked)} />
                  <span className="small">اپ</span>
                </label>
              </div>
            </div>
          ))}
          <div className="row justify-end">
            <Button variant="primary" loading={busy} onClick={save} icon={Send}>ذخیره ترجیحات اعلان</Button>
          </div>
        </div>
      )}
    </SectionCard>
  );
}
