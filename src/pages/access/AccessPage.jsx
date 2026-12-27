import React, { useState } from 'react';
import { ShieldCheck, KeyRound, DoorOpen, Lock, History, RefreshCw, MapPin, LockKeyhole } from 'lucide-react';
import { PageHeader, SectionCard, Badge, StatusBadge, Button, Alert } from '../../design-system/primitives.jsx';
import { Tabs } from '../../design-system/data.jsx';
import { useData } from '../../contexts/DataContext.jsx';
import { CrudSection } from '../../components/CrudSection.jsx';
import { ActionButton, moneyCell, dateCell } from '../../components/common.jsx';
import { CREDENTIAL_TYPE_OPTS, POINT_TYPE_OPTS, valueLabel } from '../../utils/options.js';
import { useEntityOptions } from '../../components/EntitySelect.jsx';

export default function AccessPage() {
  const [tab, setTab] = useState('points');
  const data = useData();
  const points = useEntityOptions('accessPoints');
  const units = useEntityOptions('units');
  const pointLabel = (id) => points.options.find((option) => option.value === String(id))?.label || 'نقطه تردد';
  const unitLabel = (id) => units.options.find((option) => option.value === String(id))?.label || 'واحد';

  return (
    <div className="stack-lg">
      <PageHeader
        title="کنترل تردد، کارت‌های دسترسی و قفل‌های هوشمند"
        subtitle="مدیریت نقاط تردد ساختمان، کارت‌ها و کدهای ساکنین، سوابق ورود و خروج و سخت‌افزار قفل واحدها"
        icon={ShieldCheck}
        actions={
          <ActionButton
            op="postaccess_locks_sync" body={{}} label="همگام‌سازی و قفل واحدهای بدهکار" icon={RefreshCw}
            variant="dark" confirmMessage="عملیات همگام‌سازی قفل‌ها بر اساس بدهی شارژ روی واحدها اجرا شود؟"
            onSuccess={() => data.invalidate(['Access'])} invalidate={['Access']}
          />
        }
      />

      <Tabs value={tab} onChange={setTab} items={[
        { id: 'points', label: 'نقاط تردد (درب‌ها و پارکینگ)', icon: DoorOpen },
        { id: 'credentials', label: 'کارت‌ها و اعتبارنامه‌ها', icon: KeyRound },
        { id: 'locks', label: 'قفل‌های هوشمند واحدها', icon: Lock },
        { id: 'events', label: 'سوابق تردد', icon: History },
      ]} />

      {tab === 'points' && (
        <CrudSection
          title="نقاط تردد مجتمع" subtitle="درب اصلی، درب پارکینگ و ورودی لابی"
          listOp="getaccess_points" params={{ page: 1, limit: 100 }}
          createOp="postaccess_points" createLabel="ثبت نقطه تردد جدید" createFields={pointFields}
          editOp="putaccess_points_id" editFields={pointFields}
          deleteOp={null}
          columns={[
            { key: 'name', label: 'نام نقطه تردد', render: (p) => <div className="row gap-10"><span className="activity-icon" style={{ width: 36, height: 36 }}><DoorOpen size={18} /></span><span className="fw-700">{p.name}</span></div> },
            { key: 'point_type', label: 'نوع', render: (p) => <Badge tone="blue">{valueLabel(p.point_type)}</Badge> },
            { key: 'hardware_ref', label: 'کد سخت‌افزار', render: (p) => <span className="ltr small muted">{p.hardware_ref || '—'}</span> },
            { key: 'is_active', label: 'وضعیت اتصال', render: (p) => <Badge tone={p.is_active !== false ? 'mint' : 'gray'}>{p.is_active !== false ? 'آنلاین / فعال' : 'غیرفعال'}</Badge> },
          ]}
        />
      )}

      {tab === 'credentials' && (
        <CrudSection
          title="اعتبارنامه‌ها و کارت‌های تردد" subtitle="صدور کارت تردد و تغییر وضعیت آن"
          listOp="getaccess_credentials" params={{ page: 1, limit: 100 }}
          createOp="postaccess_credentials" createLabel="صدور کارت / اعتبارنامه جدید" createFields={credentialFields}
          editOp="putaccess_credentials_id" editFields={credentialEditFields}
          editInitialValues={(r) => ({ is_active: r.is_active !== false, credential_type: r.credential_type || 'card', identifier: r.identifier || '', starts_at: r.starts_at || '', ends_at: r.ends_at || '' })}
          deleteOp={null}
          statusOptions={[{ value: 'active', label: 'فعال' }]}
          columns={[
            { key: 'identifier', label: 'شناسه کارت / رمز', render: (c) => <span className="fw-800 ltr">{c.identifier}</span> },
            { key: 'credential_type', label: 'نوع اعتبار', render: (c) => <Badge tone="purple">{valueLabel(c.credential_type)}</Badge> },
            { key: 'access_point_id', label: 'نقطه تردد', render: (c) => pointLabel(c.access_point_id) },
            { key: 'ends_at', label: 'تاریخ انقضا', render: (c) => dateCell(c.ends_at) },
            { key: 'is_active', label: 'وضعیت', render: (c) => <Badge tone={c.is_active !== false ? 'mint' : 'red'}>{c.is_active !== false ? 'فعال' : 'مسدود'}</Badge> },
          ]}
        />
      )}

      {tab === 'locks' && (
        <CrudSection
          title="وضعیت قفل‌های واحدها" subtitle="قفل‌کردن ورودی واحدها به دلایل امنیتی یا بدهی شارژ"
          listOp="getaccess_locks" params={{ page: 1, limit: 100 }}
          createOp="postaccess_locks" createLabel="ثبت دستور قفل / بازقفل"
          createFields={[
            { name: 'unit_id', type: 'entity', entity: 'units', label: 'واحد', required: true, full: true },
            { name: 'is_locked', type: 'switch', label: 'قفل واحد فعال شود', defaultValue: true },
            { name: 'status', type: 'select', label: 'وضعیت قفل', options: [{ value: 'locked', label: 'قفل‌شده' }, { value: 'unlocked', label: 'باز (آزاد)' }], defaultValue: 'locked' },
            { name: 'lock_on_debt', type: 'select', label: 'قفل به دلیل بدهی؟', options: [{ value: 'true', label: 'بله' }, { value: 'false', label: 'خیر' }], defaultValue: 'false' },
            { name: 'reason', label: 'دلیل تغییر وضعیت قفل', full: true },
          ]}
          editOp="postaccess_locks" editLabel="ثبت فرمان جدید برای واحد" editFields={[
            { name: 'unit_id', type: 'entity', entity: 'units', label: 'واحد', required: true },
            { name: 'is_locked', type: 'switch', label: 'قفل باشد', defaultValue: true },
            { name: 'status', type: 'select', label: 'وضعیت', options: [{ value: 'locked', label: 'قفل‌شده' }, { value: 'unlocked', label: 'آزاد' }] },
            { name: 'reason', label: 'دلیل قفل یا بازقفل', full: true },
          ]}
          editInitialValues={(r) => ({ unit_id: r.unit_id, is_locked: !r.is_locked, status: r.is_locked ? 'unlocked' : 'locked', reason: 'تغییر دستی وضعیت قفل' })}
          deleteOp={null}
          columns={[
            { key: 'unit_id', label: 'واحد', render: (l) => <span className="fw-700">{unitLabel(l.unit_id)}</span> },
            { key: 'status', label: 'وضعیت', render: (l) => <Badge tone={l.is_locked || l.status === 'locked' ? 'red' : 'mint'}>{l.is_locked || l.status === 'locked' ? 'قفل‌شده' : 'باز / آزاد'}</Badge> },
            { key: 'reason', label: 'علت', render: (l) => l.reason || '—' },
          ]}
        />
      )}

      {tab === 'events' && (
        <CrudSection
          title="سوابق رویدادهای ورود و خروج" subtitle="دریافت و ثبت رویدادهای ورود و خروج واحدها"
          listOp="getaccess_events" params={{ page: 1, limit: 100 }}
          createOp="postaccess_events" createLabel="ثبت رویداد دستی تردد"
          createFields={[
            { name: 'access_point_id', type: 'entity', entity: 'accessPoints', label: 'نقطه تردد', required: true },
            { name: 'unit_id', type: 'entity', entity: 'units', label: 'واحد مرتبط', required: true },
            { name: 'event_type', type: 'select', label: 'نوع رویداد', options: [{ value: 'entry', label: 'ورود' }, { value: 'exit', label: 'خروج' }, { value: 'denied', label: 'تردد مجاز نبود (رد شد)' }], defaultValue: 'entry' },
            { name: 'note', label: 'توضیحات', full: true },
          ]}
          columns={[
            { key: 'event_type', label: 'نوع تردد', render: (e) => <Badge tone={e.event_type === 'entry' ? 'mint' : e.event_type === 'exit' ? 'blue' : 'red'}>{valueLabel(e.event_type)}</Badge> },
            { key: 'access_point_id', label: 'نقطه تردد', render: (e) => pointLabel(e.access_point_id) },
            { key: 'note', label: 'شرح رویداد', render: (e) => e.note || 'تردد عادی' },
            { key: 'created_at', label: 'زمان رویداد', render: (e) => dateCell(e.created_at, true) },
          ]}
        />
      )}
    </div>
  );
}

const pointFields = [
  { name: 'name', label: 'نام نقطه تردد', required: true, full: true },
  { name: 'point_type', type: 'select', label: 'نوع نقطه', options: POINT_TYPE_OPTS, defaultValue: 'gate' },
  { name: 'hardware_ref', label: 'شناسه دستگاه کنترل تردد', ltr: true },
  { name: 'is_active', type: 'switch', label: 'نقطه تردد فعال باشد', defaultValue: true },
  { name: 'rules', label: 'قوانین دسترسی (ساعت کاری، انواع کارت مجاز...)', type: 'textarea', rows: 2, full: true },
];
const credentialFields = [
  { name: 'access_point_id', type: 'entity', entity: 'accessPoints', label: 'نقطه تردد مجاز', required: true },
  { name: 'unit_id', type: 'entity', entity: 'units', label: 'واحد صاحب کارت', required: true },
  { name: 'credential_type', type: 'select', label: 'نوع اعتبارنامه', options: CREDENTIAL_TYPE_OPTS, defaultValue: 'card' },
  { name: 'identifier', label: 'شناسه یا شماره سریال کارت', required: true, ltr: true },
  { name: 'starts_at', type: 'date', label: 'تاریخ اعتبار شروع' },
  { name: 'ends_at', type: 'date', label: 'تاریخ پایان اعتبار' },
  { name: 'is_active', type: 'switch', label: 'فعال باشد', defaultValue: true },
];
const credentialEditFields = [
  { name: 'is_active', type: 'switch', label: 'کارت فعال باشد (غیرفعال = مسدودسازی)' },
  { name: 'identifier', label: 'شناسه کارت' },
  { name: 'ends_at', type: 'date', label: 'تاریخ پایان اعتبار' },
];
