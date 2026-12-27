import React, { useState } from 'react';
import { HeartHandshake, Truck, KeyRound, Gauge, Users, ShieldAlert, FileText, UserCheck, Package, Siren, FileDown, Eye } from 'lucide-react';
import { PageHeader, SectionCard, Badge, StatusBadge, Button } from '../../design-system/primitives.jsx';
import { Tabs, DataTable } from '../../design-system/data.jsx';
import { Modal } from '../../design-system/overlays.jsx';
import { useList } from '../../contexts/DataContext.jsx';
import { CrudSection } from '../../components/CrudSection.jsx';
import { FormModal, dateCell, moneyCell } from '../../components/common.jsx';
import { toPersianDigits, formatDate } from '../../utils/format.js';
import { METER_TYPE_OPTS, SHIFT_OPTS, valueLabel } from '../../utils/options.js';
import { statusLabel } from '../../utils/labels.js';

export default function BuildingLifePage() {
  const [tab, setTab] = useState('visitors');
  return (
    <div className="stack-lg">
      <PageHeader
        title="زندگی روزمره در ساختمان"
        subtitle="مدیریت تردد مهمان‌ها، بسته‌های پستی، کنتورهای واحدها، اسکان و اخلاء، کادر خدمات و اسناد عمومی"
        icon={HeartHandshake}
      />
      <Tabs value={tab} onChange={setTab} items={[
        { id: 'visitors', label: 'ورود و خروج مهمان‌ها', icon: UserCheck },
        { id: 'packages', label: 'مرسولات و بسته‌های پستی', icon: Package },
        { id: 'meters', label: 'کنتورهای آب و برق', icon: Gauge },
        { id: 'handovers', label: 'تحویل و تخلیه واحدها', icon: KeyRound },
        { id: 'staff', label: 'پرسنل و کادر خدمات', icon: Users },
        { id: 'documents', label: 'بانک اسناد و مدارک ساختمان', icon: FileText },
      ]} />

      {tab === 'visitors' && (
        <CrudSection
          title="ثبت تردد مهمان‌ها و مراجعه‌کنندگان" subtitle="سرویس GET/POST /visitors/ و PUT /visitors/{id}/ — ثبت خروج مهمان با تغییر وضعیت به «خارج شده»."
          listOp="getvisitors" params={{ page: 1, limit: 100 }}
          createOp="postvisitors" createLabel="ثبت ورود مهمان جدید"
          createFields={visitorFields}
          editOp="putvisitors_id" editLabel="ویرایش اطلاعات یا ثبت خروج" editFields={visitorEditFields}
          deleteOp={null}
          statusOptions={[{ value: 'inside', label: 'داخل ساختمان' }, { value: 'exited', label: 'خارج شده' }]}
          columns={[
            { key: 'full_name', label: 'نام مهمان', render: (v) => <span className="fw-700">{v.full_name}</span> },
            { key: 'purpose', label: 'علت مراجعه' },
            { key: 'unit_title', label: 'واحد مقصد' },
            { key: 'vehicle_plate', label: 'پلاک خودرو', render: (v) => v.vehicle_plate || '—' },
            { key: 'starts_at', label: 'زمان ورود', render: (v) => dateCell(v.starts_at, true) },
            { key: 'status', label: 'وضعیت', render: (v) => <Badge tone={v.status === 'inside' ? 'mint' : 'gray'}>{v.status === 'inside' ? 'داخل ساختمان' : 'خارج شده'}</Badge> },
          ]}
        />
      )}

      {tab === 'packages' && (
        <CrudSection
          title="بسته‌ها و مرسولات ساکنین" subtitle="سرویس /packages/ — دریافت مرسوله در لابی و ثبت تحویل به ساکن (این بخش در OpenAPI فقط عملیات POST و PUT دارد)."
          listOp="getpackages" params={{ page: 1, limit: 100 }}
          createOp="postpackages" createLabel="ثبت مرسوله دریافت‌شده"
          createFields={packageFields}
          editOp="putpackages_id" editLabel="تحویل بسته به ساکن" editFields={packageEditFields}
          editInitialValues={(r) => ({ ...r, status: 'delivered' })}
          deleteOp={null}
          statusOptions={[{ value: 'received', label: 'رسیده در لابی' }, { value: 'delivered', label: 'تحویل ساکن شده' }]}
          columns={[
            { key: 'carrier', label: 'شرکت پستی', render: (p) => <span className="fw-700">{p.carrier || 'پست'}</span> },
            { key: 'unit_title', label: 'واحد گیرنده' },
            { key: 'tracking_code', label: 'کد رهگیری', render: (p) => <span className="ltr small">{p.tracking_code || '—'}</span> },
            { key: 'status', label: 'وضعیت تحویل', render: (p) => <Badge tone={p.status === 'delivered' ? 'mint' : 'amber'}>{p.status === 'delivered' ? 'تحویل شده' : 'در انتظار تحویل'}</Badge> },
            { key: 'created_at', label: 'تاریخ رسیدن', render: (p) => dateCell(p.created_at || p.received_at) },
          ]}
        />
      )}

      {tab === 'meters' && <MetersTab />}

      {tab === 'handovers' && (
        <CrudSection
          title="تحویل، اسکان و اخلاء واحدها" subtitle="سرویس /handovers/ — ثبت تاریخ ورود ساکن جدید یا تخلیه واحد همراه چک‌لیست تحویل."
          listOp="gethandovers" params={{ page: 1, limit: 100 }}
          createOp="posthandovers" createLabel="ثبت تحویل / اخلاء"
          createFields={[
            { name: 'unit_id', type: 'entity', entity: 'units', label: 'واحد مسکونی', required: true, full: true },
            { name: 'kind', type: 'select', label: 'نوع رویداد', options: [{ value: 'move_in', label: 'ورود و اسکان (move_in)' }, { value: 'move_out', label: 'تخلیه و خروج (move_out)' }], defaultValue: 'move_in' },
            { name: 'resident_name', label: 'نام ساکن / متقاضی', required: true },
            { name: 'happened_on', type: 'date', label: 'تاریخ تحویل', required: true },
            { name: 'status', type: 'select', label: 'وضعیت', options: [{ value: 'done', label: 'انجام شده' }, { value: 'scheduled', label: 'برنامه‌ریزی شده' }] },
            { name: 'checklist', type: 'tags', label: 'چک‌لیست اقلام و مدارک تحویلی', suggestions: ['کارت آپارتمان', 'کلید لابی', 'ریموت پارکینگ', 'تست کنتور آب', 'تست آسانسور'], full: true },
            { name: 'note', label: 'یادداشت', full: true },
          ]}
          columns={[
            { key: 'kind', label: 'نوع', render: (h) => <Badge tone={h.kind === 'move_out' ? 'amber' : 'mint'}>{h.kind === 'move_out' ? 'خروج / تخلیه' : 'ورود / اسکان'}</Badge> },
            { key: 'resident_name', label: 'ساکن' }, { key: 'unit_title', label: 'واحد' },
            { key: 'happened_on', label: 'تاریخ', render: (h) => dateCell(h.happened_on) },
            { key: 'status', label: 'وضعیت', render: (h) => <StatusBadge status={h.status} label={h.status === 'done' ? 'تکمیل شده' : h.status} /> },
          ]}
        />
      )}

      {tab === 'staff' && (
        <CrudSection
          title="پرسنل و کادر خدمات ساختمان" subtitle="سرویس کامل CRUD /staff/ — سرایدار، نگهبان، تاسیسات‌چی و پرسنل شیفتی"
          listOp="getstaff" params={{ page: 1, limit: 100 }}
          createOp="poststaff" createLabel="افزودن عضو کادر" createFields={staffFields}
          editOp="putstaff_id" editFields={staffFields}
          deleteOp="deletestaff_id" deleteConfirmMessage="اطلاعات این عضو از فهرست پرسنل حذف شود؟"
          statusOptions={[{ value: 'active', label: 'فعال' }, { value: 'on_leave', label: 'مرخصی' }]}
          columns={[
            { key: 'full_name', label: 'نام و نام خانوادگی', render: (s) => <span className="fw-700">{s.full_name}</span> },
            { key: 'role', label: 'سمت', render: (s) => <Badge tone="blue">{s.role || 'خدمات'}</Badge> },
            { key: 'phone', label: 'شماره تماس', render: (s) => <span className="ltr">{s.phone || '—'}</span> },
            { key: 'shift', label: 'شیفت کاری', render: (s) => valueLabel(s.shift) },
            { key: 'status', label: 'وضعیت', render: (s) => <Badge tone={s.status !== 'inactive' && s.status !== 'on_leave' ? 'mint' : 'amber'}>{s.status === 'on_leave' ? 'مرخصی' : 'در خدمت'}</Badge> },
          ]}
        />
      )}

      {tab === 'documents' && (
        <CrudSection
          title="بانک اسناد، پروانه‌ها و مدارک ساختمان" subtitle="سرویس GET/POST/DELETE /documents/ — حذف در این بخش از نوع حذف کامل (Hard Delete) است."
          listOp="getdocuments" params={{ page: 1, limit: 100 }}
          createOp="postdocuments" createLabel="ثبت سند جدید"
          createFields={[
            { name: 'title', label: 'عنوان سند یا فایل', required: true, full: true },
            { name: 'category', type: 'select', label: 'دسته سند', options: ['اسناد رسمی و مالکیت', 'بیمه ساختمان', 'گواهی‌ها و مجوزها', 'قراردادهای پیمانکاران', 'صورت‌جلسات هیئت‌مدیره'] },
            { name: 'description', label: 'شرح محتوای سند یا شماره بایگانی', type: 'textarea', rows: 3, full: true, required: true },
            { name: 'note', label: 'یادداشت تکمیلی', type: 'textarea', rows: 2, full: true },
          ]}
          deleteOp="deletedocuments_id" deleteConfirmMessage="این سند به‌صورت کامل حذف شود؟ (حذف قطعی بدون بازگشت)"
          detailFields={[{ key: 'title', label: 'عنوان سند' }, { key: 'category', label: 'دسته' }, { key: 'code', label: 'کد آرشیو' }, { key: 'description', label: 'شرح سند', full: true }, { key: 'note', label: 'یادداشت', full: true }]}
          columns={[
            { key: 'title', label: 'عنوان سند', render: (d) => <div className="row gap-8"><FileDown size={18} color="var(--primary)" /><span className="fw-700">{d.title}</span></div> },
            { key: 'category', label: 'دسته‌بندی', render: (d) => <Badge tone="purple">{d.category || 'مدارک'}</Badge> },
            { key: 'description', label: 'خلاصه محتوا', render: (d) => <span className="muted small">{d.description || d.code || '—'}</span> },
            { key: 'created_at', label: 'تاریخ ثبت', render: (d) => dateCell(d.created_at) },
          ]}
        />
      )}
    </div>
  );
}

const visitorFields = [
  { name: 'full_name', label: 'نام و نام خانوادگی مهمان', required: true },
  { name: 'phone', type: 'phone', phone: 'any', label: 'شماره تماس مهمان' },
  { name: 'unit_id', type: 'entity', entity: 'units', label: 'واحد مقصد', required: true },
  { name: 'purpose', label: 'هدف و علت مراجعه', placeholder: 'مثلاً دیدار با ساکن واحد یا بازید فنی' },
  { name: 'vehicle_plate', label: 'پلاک خودرو (در صورت داشتن وسیله نقلیه)' },
  { name: 'starts_at', type: 'datetime', label: 'زمان ورود' },
  { name: 'ends_at', type: 'datetime', label: 'زمان برآورد خروج' },
  { name: 'status', type: 'select', label: 'وضعیت حضور', options: [{ value: 'inside', label: 'داخل ساختمان' }, { value: 'exited', label: 'خارج شده' }], defaultValue: 'inside' },
  { name: 'note', label: 'توضیحات لابی', full: true },
];
const visitorEditFields = [
  { name: 'status', type: 'select', label: 'ثبت تغییر وضعیت تردد', options: [{ value: 'inside', label: 'هنوز داخل ساختمان است' }, { value: 'exited', label: 'خروج از ساختمان ثبت شود' }] },
  { name: 'ends_at', type: 'datetime', label: 'ساعت دقیق خروج' },
  { name: 'note', label: 'یادداشت خروج', full: true },
];

const packageFields = [
  { name: 'unit_id', type: 'entity', entity: 'units', label: 'واحد ساکن گیرنده', required: true },
  { name: 'carrier', label: 'پست / پیک / شرکت ارسال‌کننده', placeholder: 'مثلاً پست پیشتاز یا پیک خصوصی' },
  { name: 'tracking_code', label: 'کد رهگیری مرسوله', ltr: true },
  { name: 'description', label: 'شرح بسته', placeholder: 'مثلاً بسته پوشاک یا مرسوله سفارشی اینترنتی' },
  { name: 'received_by', label: 'دریافت‌کننده اولیه (مثلاً سرایدار)' },
  { name: 'status', type: 'select', label: 'وضعیت اولیه', options: [{ value: 'received', label: 'دریافت در لابی' }, { value: 'delivered', label: 'تحویل به ساکن' }], defaultValue: 'received' },
];
const packageEditFields = [
  { name: 'status', type: 'select', label: 'وضعیت بسته', options: [{ value: 'received', label: 'رسیده در لابی' }, { value: 'delivered', label: 'تحویل ساکن شد' }] },
  { name: 'received_by', label: 'نام دریافت‌کننده نهایی' },
  { name: 'description', label: 'توضیحات بسته' },
];

const staffFields = [
  { name: 'full_name', label: 'نام و نام خانوادگی', required: true },
  { name: 'role', label: 'سمت شغلی', placeholder: 'سرایدار، نگهبان، تاسیسات‌چی...', required: true },
  { name: 'phone', type: 'phone', phone: 'any', label: 'شماره تماس', ltr: true },
  { name: 'shift', type: 'select', label: 'شیفت کاری', options: SHIFT_OPTS, defaultValue: 'morning' },
  { name: 'status', type: 'select', label: 'وضعیت فعالیت', options: [{ value: 'active', label: 'فعال' }, { value: 'on_leave', label: 'مرخصی' }], defaultValue: 'active' },
  { name: 'note', label: 'یادداشت', full: true },
];

function MetersTab() {
  const [readingsMeter, setReadingsMeter] = useState(null);
  return (
    <>
      <CrudSection
        title="کنتورهای آب، برق و گاز واحدها" subtitle="سرویس GET/POST /meters/ و ثبت شماره کنتور در /meters/{id}/readings/"
        listOp="getmeters" params={{ page: 1, limit: 100 }}
        createOp="postmeters" createLabel="تعریف کنتور جدید"
        createFields={[
          { name: 'unit_id', type: 'entity', entity: 'units', label: 'واحد مرتبط', required: true },
          { name: 'meter_type', type: 'select', label: 'نوع کنتور', options: METER_TYPE_OPTS, defaultValue: 'electricity' },
          { name: 'code', label: 'کد شناسایی کنتور', required: true, ltr: true },
          { name: 'name', label: 'عنوان کنتور (مثلاً کنتور برق طبقه دوم)' },
        ]}
        rowActions={(row) => <Button size="xs" variant="soft" icon={Gauge} onClick={() => setReadingsMeter(row)}>ثبت شماره کنتور</Button>}
        columns={[
          { key: 'name', label: 'نام کنتور', render: (m) => <span className="fw-700">{m.name || m.code}</span> },
          { key: 'meter_type', label: 'نوع', render: (m) => <Badge tone={m.meter_type === 'electricity' ? 'amber' : m.meter_type === 'water' ? 'blue' : 'purple'}>{valueLabel(m.meter_type)}</Badge> },
          { key: 'unit_title', label: 'واحد' },
          { key: 'code', label: 'کد سریال', render: (m) => <span className="ltr">{m.code}</span> },
        ]}
      />
      <Modal open={Boolean(readingsMeter)} onClose={() => setReadingsMeter(null)} title={`سوابق مصرف کنتور ${readingsMeter?.name || ''}`} size="lg">
        {readingsMeter && <MeterReadings meter={readingsMeter} />}
      </Modal>
    </>
  );
}

function MeterReadings({ meter }) {
  const q = useList('getmeters_id_readings', { params: { id: meter.id, page: 1, limit: 50 } });
  const [addOpen, setAddOpen] = useState(false);
  return (
    <div className="stack">
      <div className="between wrap">
        <span className="muted small">شماره کنتور سریال: <b className="ltr">{meter.code}</b></span>
        <Button size="sm" variant="primary" onClick={() => setAddOpen(true)}>ثبت قرائت جدید</Button>
      </div>
      <DataTable
        loading={q.loading}
        rows={q.items}
        emptyTitle="قرائتی برای این کنتور ثبت نشده است"
        columns={[
          { key: 'value', label: 'عدد خوانده‌شده از کنتور', render: (r) => <b>{toPersianDigits(r.value)}</b> },
          { key: 'read_on', label: 'تاریخ قرائت', render: (r) => dateCell(r.read_on) },
          { key: 'note', label: 'توضیحات' },
        ]}
      />
      <FormModal
        open={addOpen} onClose={() => setAddOpen(false)} title="ثبت عدد کنتور"
        description="سرویس POST /meters/{id}/readings/"
        operation="postmeters_id_readings" pathParams={{ id: meter.id }}
        fields={[
          { name: 'value', label: 'عدد کنتور (رشته عددی)', required: true, ltr: true, placeholder: 'مثلاً 4820' },
          { name: 'read_on', type: 'date', label: 'تاریخ قرائت' },
          { name: 'note', label: 'یادداشت قرائت', full: true },
        ]}
        onSuccess={() => { setAddOpen(false); q.refetch(); }}
      />
    </div>
  );
}
