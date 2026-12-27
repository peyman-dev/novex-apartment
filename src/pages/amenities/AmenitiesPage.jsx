import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Sparkles, CalendarCheck, Clock, Users, MapPin, CheckCircle2, XCircle } from 'lucide-react';
import { PageHeader, SectionCard, Badge, StatusBadge, Button, Alert } from '../../design-system/primitives.jsx';
import { Tabs } from '../../design-system/data.jsx';
import { useData } from '../../contexts/DataContext.jsx';
import { CrudSection } from '../../components/CrudSection.jsx';
import { ActionButton, moneyCell, dateCell } from '../../components/common.jsx';
import { toPersianDigits, formatDateTime, compareMoney, isoToLocalDateTime } from '../../utils/format.js';
import { statusLabel } from '../../utils/labels.js';

const amenityFields = [
  { name: 'name', label: 'نام امکان (سالن، زمین، سالن اجتماعات...)', required: true, full: true, placeholder: 'مثلاً سالن اجتماعات یاس' },
  { name: 'fee_amount', type: 'money', label: 'هزینه رزرو برای ساکنین (ریال)', required: true },
  { name: 'cost', type: 'money', label: 'هزینه نگهداری و استهلاک (ریال)' },
  { name: 'is_active', type: 'switch', label: 'قابل رزرو باشد', defaultValue: true },
  { name: 'rules', type: 'textarea', label: 'قوانین استفاده و شیفت‌های مجاز', rows: 3, full: true, placeholder: 'مثلاً رزرو به مدت حداکثر ۴ ساعت، بازه مجاز ۹ صبح تا ۱۱ شب...' },
  { name: 'description', type: 'textarea', label: 'توضیحات امکانات', rows: 2, full: true },
];

export default function AmenitiesPage() {
  const [params, setParams] = useSearchParams();
  const initialTab = params.get('tab') === 'bookings' ? 'bookings' : 'amenities';
  const [tab, setTab] = useState(initialTab);
  const [initialCreateOpen, setInitialCreateOpen] = useState(params.get('create') === '1');

  useEffect(() => {
    if (params.get('create') === '1') {
      setInitialCreateOpen(true);
      const next = new URLSearchParams(params); next.delete('create');
      setParams(next, { replace: true });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params]);

  useEffect(() => {
    const t = params.get('tab');
    if (t === 'bookings' || t === 'amenities') setTab(t);
  }, [params]);

  const switchTab = (id) => { setTab(id); setParams(id === 'bookings' ? { tab: 'bookings' } : {}, { replace: true }); };

  return (
    <div className="stack-lg">
      <PageHeader
        title="امکانات رفاهی و رزرو ساختمان"
        subtitle="مدیریت سالن‌ها و امکانات مشترک و رزرو زمان‌بندی‌شده توسط واحدها با کنترل تداخل زمان"
        icon={Sparkles}
      />
      <Tabs value={tab} onChange={switchTab} items={[
        { id: 'amenities', label: 'فهرست امکانات ساختمان', icon: Sparkles },
        { id: 'bookings', label: 'درخواست‌ها و رزروها', icon: CalendarCheck },
      ]} />

      {tab === 'amenities' && (
        <CrudSection
          title="امکانات قابل رزرو" subtitle="سرویس‌های GET، POST، PUT و DELETE /amenities/ — برای مشاهده و مدیریت رزروها به تب «درخواست‌ها و رزروها» بروید."
          icon={Sparkles}
          listOp="getamenities" params={{ page: 1, limit: 100 }}
          createOp="postamenities" createLabel="افزودن امکان جدید" createFields={amenityFields}
          editOp="putamenities_id" editFields={amenityFields}
          deleteOp="deleteamenities_id" deleteConfirmMessage="این امکان از فهرست امکانات ساختمان حذف شود؟"
          statusOptions={[{ value: 'active', label: 'فعال' }, { value: 'inactive', label: 'غیرفعال' }]}
          columns={[
            { key: 'name', label: 'نام امکان', render: (a) => (
              <div className="row gap-12">
                <span className="activity-icon" style={{ width: 38, height: 38 }}><MapPin size={19} /></span>
                <div><div className="fw-800">{a.name}</div><div className="muted small" style={{ maxWidth: 340 }}>{a.description || '—'}</div></div>
              </div>
            ) },
            { key: 'fee_amount', label: 'هزینه رزرو', render: (a) => {
              try { return compareMoney(a.fee_amount || 0, 0) !== 0 ? moneyCell(a.fee_amount) : <Badge tone="mint">رایگان</Badge>; }
              catch { return moneyCell(a.fee_amount); }
            } },
            { key: 'rules', label: 'قوانین رزرو', render: (a) => <span className="muted small">{a.rules || 'رزرو طبق ضوابط ساختمان'}</span> },
            { key: 'is_active', label: 'وضعیت', render: (a) => <Badge tone={a.is_active !== false ? 'mint' : 'gray'}>{a.is_active !== false ? 'فعال' : 'غیرفعال'}</Badge> },
          ]}
        />
      )}

      {tab === 'bookings' && (
        <CrudSection
          title="رزروهای امکانات ساختمان" subtitle="ثبت رزرو جدید با کنترل زمانی — سامانه رزروهای هم‌پوشان در یک بازه زمانی را رد می‌کند."
          icon={CalendarCheck}
          initialCreateOpen={initialCreateOpen}
          listOp="getbookings" params={{ page: 1, limit: 100 }}
          createOp="postbookings" createLabel="ثبت رزرو جدید"
          createFields={bookingFields}
          editOp="putbookings_id" editLabel="ویرایش / تغییر وضعیت رزرو" editFields={bookingEditFields}
          editInitialValues={(r) => ({ ...r, starts_at: toDatetimeLocal(r.starts_at), ends_at: toDatetimeLocal(r.ends_at), amenity_id: r.amenity_id || '', unit_id: r.unit_id || '' })}
          deleteOp={null}
          statusOptions={[
            { value: 'pending', label: 'در انتظار تأیید' }, { value: 'approved', label: 'تأییدشده' },
            { value: 'cancelled', label: 'لغوشده' }, { value: 'rejected', label: 'ردشده' },
          ]}
          rowActions={(row, { refresh }) => (
            <>
              {row.status !== 'approved' && (
                <ActionButton
                  op="putbookings_id" pathParams={{ id: row.id }}
                  body={{ amenity_id: row.amenity_id, unit_id: row.unit_id, starts_at: row.starts_at, ends_at: row.ends_at, status: 'approved', note: row.note || '' }}
                  label="تأیید" size="xs" variant="primary"
                  onSuccess={refresh}
                />
              )}
              {row.status !== 'cancelled' && (
                <ActionButton
                  op="putbookings_id" pathParams={{ id: row.id }}
                  body={{ amenity_id: row.amenity_id, unit_id: row.unit_id, starts_at: row.starts_at, ends_at: row.ends_at, status: 'cancelled', note: row.note || '' }}
                  label="لغو رزرو" size="xs" variant="outline" onSuccess={refresh}
                />
              )}
            </>
          )}
          detailFields={[
            { key: 'amenity_title', label: 'امکان رزروشده' }, { key: 'unit_title', label: 'واحد درخواست‌دهنده' },
            { key: 'starts_at', label: 'شروع' }, { key: 'ends_at', label: 'پایان' },
            { key: 'status', label: 'وضعیت' }, { key: 'note', label: 'توضیحات', full: true },
          ]}
          columns={[
            { key: 'amenity_title', label: 'امکان رزروشده', render: (b) => <span className="fw-700">{b.amenity_title}</span> },
            { key: 'unit_title', label: 'واحد' },
            { key: 'starts_at', label: 'زمان شروع', render: (b) => dateCell(b.starts_at, true) },
            { key: 'ends_at', label: 'زمان پایان', render: (b) => dateCell(b.ends_at, true) },
            { key: 'status', label: 'وضعیت', render: (b) => <StatusBadge status={b.status} label={statusLabel(b.status)} /> },
          ]}
        />
      )}
    </div>
  );
}

function toDatetimeLocal(iso) {
  return isoToLocalDateTime(iso);
}

const bookingFields = [
  { name: 'amenity_id', type: 'entity', entity: 'amenities', label: 'امکان موردنظر برای رزرو', required: true },
  { name: 'unit_id', type: 'entity', entity: 'units', label: 'واحد درخواست‌دهنده', required: true },
  { name: 'starts_at', type: 'datetime', label: 'تاریخ و ساعت شروع', required: true },
  { name: 'ends_at', type: 'datetime', label: 'تاریخ و ساعت پایان (باید بعد از ساعت شروع باشد)', required: true },
  { name: 'note', label: 'توضیحات رزرو و مناسبت', type: 'textarea', rows: 2, full: true, placeholder: 'مثلاً جشن تولد واحد ۱۲' },
];

const bookingEditFields = [
  { name: 'status', type: 'select', label: 'وضعیت رزرو', options: [{ value: 'pending', label: 'در انتظار' }, { value: 'approved', label: 'تأیید شده' }, { value: 'cancelled', label: 'لغو شده' }, { value: 'rejected', label: 'رد شده' }] },
  { name: 'starts_at', type: 'datetime', label: 'زمان شروع' },
  { name: 'ends_at', type: 'datetime', label: 'زمان پایان' },
  { name: 'note', label: 'یادداشت', full: true },
];
