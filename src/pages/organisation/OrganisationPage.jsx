import React, { useMemo, useState } from 'react';
import {
  Users, CalendarClock, Megaphone, Building2, Siren, Pin, Plus, Pencil, Trash2, Clock, MapPin, Link2, CheckCircle2,
} from 'lucide-react';
import { PageHeader, SectionCard, Badge, StatusBadge, Button, Avatar, DetailGrid, EmptyState, Alert } from '../../design-system/primitives.jsx';
import { Tabs, DataTable } from '../../design-system/data.jsx';
import { Modal, useConfirm } from '../../design-system/overlays.jsx';
import { useToast } from '../../design-system/toast.jsx';
import { useList, useQuery, useData } from '../../contexts/DataContext.jsx';
import { useAuth } from '../../contexts/AuthContext.jsx';
import { CrudSection } from '../../components/CrudSection.jsx';
import { FormModal, moneyCell, dateCell } from '../../components/common.jsx';
import { SmartForm } from '../../components/SmartForm.jsx';
import { toPersianDigits } from '../../utils/format.js';
import { valueLabel } from '../../utils/options.js';

export default function OrganisationPage() {
  const [tab, setTab] = useState('meetings');
  return (
    <div className="stack-lg">
      <PageHeader
        title="ساختار و تشکل ساختمان"
        subtitle="جلسات هیئت‌مدیره و مجامع، اعضای هیئت‌مدیره، اطلاعیه‌های رسمی، مجتمع‌های چندبلوکی و تماس‌های اضطراری"
        icon={Users}
      />
      <Tabs value={tab} onChange={setTab} items={[
        { id: 'meetings', label: 'جلسات و مجامع', icon: CalendarClock },
        { id: 'board', label: 'هیئت‌مدیره', icon: Users },
        { id: 'bulletins', label: 'اطلاعیه‌ها و ابلاغیه‌ها', icon: Megaphone },
        { id: 'complexes', label: 'مجتمع‌ها و بلوک‌ها', icon: Building2 },
        { id: 'emergency', label: 'تماس‌های اضطراری', icon: Siren },
      ]} />

      {tab === 'meetings' && <MeetingsTab />}
      {tab === 'board' && <BoardTab />}
      {tab === 'bulletins' && <BulletinsTab />}
      {tab === 'complexes' && <ComplexesTab />}
      {tab === 'emergency' && (
        <CrudSection
          title="دفترچه تلفن‌های اضطراری و خدمات فوری" subtitle="سرویس کامل CRUD /emergency-contacts/ — آتش‌نشانی، اورژانس، گاز، آب و پیمانکاران اضطراری"
          listOp="getemergency_contacts" params={{ page: 1, limit: 100 }}
          createOp="postemergency_contacts" createLabel="افزودن شماره اضطراری" createFields={emergencyFields}
          editOp="putemergency_contacts_id" editFields={emergencyFields}
          deleteOp="deleteemergency_contacts_id" deleteConfirmMessage="این شماره اضطراری حذف شود؟"
          columns={[
            { key: 'name', label: 'نام مرجع / واحد', render: (e) => <div className="row gap-10"><span className="badge badge-red"><Siren size={16} /></span><span className="fw-800">{e.name}</span></div> },
            { key: 'role', label: 'حوزه خدمت', render: (e) => <Badge tone="red">{e.role || 'اضطراری'}</Badge> },
            { key: 'phone', label: 'شماره تماس', render: (e) => <a className="btn btn-soft btn-sm ltr" href={`tel:${e.phone}`}>{e.phone}</a> },
            { key: 'is_24h', label: 'ساعات پاسخگویی', render: (e) => e.is_24h ? <Badge tone="mint">۲۴ ساعته</Badge> : <Badge tone="gray">ساعات اداری</Badge> },
            { key: 'address', label: 'نشانی', render: (e) => e.address || '—' },
          ]}
        />
      )}
    </div>
  );
}

const meetingFields = [
  { name: 'title', label: 'عنوان جلسه / مجمع', required: true, full: true },
  { name: 'location', label: 'محل برگزاری (مثلاً سالن اجتماعات همکف)' },
  { name: 'starts_at', type: 'datetime', label: 'تاریخ و ساعت شروع', required: true },
  { name: 'ends_at', type: 'datetime', label: 'تاریخ و ساعت پایان' },
  { name: 'agenda', label: 'دستور جلسه', type: 'textarea', rows: 3, full: true },
  { name: 'attendances', type: 'tags', label: 'اعضای حاضر در جلسه', suggestions: ['سارا محمدی', 'علی کریمی', 'حسین موسوی'], full: true },
  { name: 'description', label: 'توضیحات و ملاحظات جلسه', type: 'textarea', rows: 2, full: true },
];

function MeetingsTab() {
  const q = useList('getmeetings', { params: { page: 1, limit: 100 } });
  const [createOpen, setCreateOpen] = useState(false);
  const [editMeeting, setEditMeeting] = useState(null);
  const [viewId, setViewId] = useState(null);

  return (
    <div className="stack">
      <div className="between wrap mb-4">
        <div><h3 className="fw-800 fs-16">تقویم جلسات ساختمان</h3><p className="muted small mt-4">دریافت جزئیات هر جلسه از GET /meetings/{'{id}'}/</p></div>
        <Button variant="primary" icon={Plus} onClick={() => setCreateOpen(true)}>تعیین جلسه جدید</Button>
      </div>

      {q.items.length === 0 ? <EmptyState icon={CalendarClock} title="جلسه‌ای ثبت نشده است" /> : (
        <div className="grid-2">
          {q.items.map((m) => {
            const parts = safeJalaliParts(m.starts_at);
            return (
              <div className="meeting-card stack" key={m.id}>
                <div className="row gap-14 align-start">
                  <div className="meeting-date-badge">
                    <strong>{toPersianDigits(parts?.day || '—')}</strong>
                    <span>{parts?.monthName || ''}</span>
                  </div>
                  <div className="flex-1" style={{ minWidth: 0 }}>
                    <div className="fw-800 fs-16">{m.title}</div>
                    <div className="muted small mt-4 flex items-center gap-6 row"><MapPin size={13} /> {m.location || 'محل برگزاری اعلام نشده'}</div>
                    <div className="muted small mt-4 row gap-6"><Clock size={13} /> {dateCell(m.starts_at, true)}</div>
                  </div>
                </div>
                <p className="muted small" style={{ lineHeight: 1.85 }}>{m.agenda || m.description || 'دستور جلسه ثبت نشده است.'}</p>
                {(m.attendances || []).length > 0 && (
                  <div className="row wrap gap-6">{(m.attendances || []).map((a, i) => <Badge key={i} tone="gray">{String(a)}</Badge>)}</div>
                )}
                <div className="row gap-8 wrap">
                  <Button size="sm" variant="soft" onClick={() => setViewId(m.id)}>جزئیات و شرکت‌کنندگان</Button>
                  <Button size="sm" variant="outline" icon={Pencil} onClick={() => setEditMeeting(m)}>ویرایش جلسه</Button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <FormModal
        open={createOpen} onClose={() => setCreateOpen(false)} title="برنامه‌ریزی جلسه جدید"
        description="سرویس POST /meetings/"
        operation="postmeetings" fields={meetingFields}
        onSuccess={() => setCreateOpen(false)}
      />
      <FormModal
        open={Boolean(editMeeting)} onClose={() => setEditMeeting(null)} title={`ویرایش جلسه ${editMeeting?.title || ''}`}
        description="سرویس PUT /meetings/{id}/"
        operation="putmeetings_id" pathParams={{ id: editMeeting?.id }}
        fields={meetingFields}
        onSuccess={() => { setEditMeeting(null); q.refetch(); }}
      />
      <Modal open={Boolean(viewId)} onClose={() => setViewId(null)} title="جزئیات جلسه" size="md" description="سرویس GET /meetings/{id}/">
        {viewId && <MeetingDetail id={viewId} />}
      </Modal>
    </div>
  );
}

function MeetingDetail({ id }) {
  const q = useQuery('getmeetings_id', { params: { id } });
  const m = q.data || {};
  return (
    <DetailGrid data={m} fields={[
      { key: 'title', label: 'عنوان جلسه', full: true },
      { key: 'location', label: 'محل برگزاری' },
      { key: 'agenda', label: 'دستور جلسه', full: true },
      { key: 'description', label: 'توضیحات', full: true },
      { key: 'attendances', label: 'حاضرین', render: (d) => (d.attendances || []).join('، ') || 'هنوز ثبت نشده' },
    ]} />
  );
}

function safeJalaliParts(iso) {
  try {
    const fmt = new Intl.DateTimeFormat('fa-IR-u-ca-persian', { year: 'numeric', month: 'long', day: 'numeric' }).formatToParts(new Date(iso));
    const day = fmt.find((p) => p.type === 'day')?.value || '';
    const monthName = fmt.find((p) => p.type === 'month')?.value || '';
    return { day: Number(String(day).replace(/[۰-۹]/g, (d) => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d))), monthName };
  } catch { return null; }
}

function BoardTab() {
  return (
    <CrudSection
      title="اعضای هیئت‌مدیره ساختمان" subtitle="ترکیب فعلی هیئت‌مدیره — ادامه به ترتیب sort_order"
      listOp="getboard_members" params={{ page: 1, limit: 100 }}
      listFilter={null}
      createOp="postboard_members" createLabel="معرفی عضو هیئت‌مدیره" createFields={boardFields}
      editOp="putboard_members_id" editFields={boardFields}
      deleteOp="deleteboard_members_id" deleteConfirmMessage="عضویت این شخص در هیئت‌مدیره پایان یابد و حذف شود؟"
      columns={[
        { key: 'full_name', label: 'عضو هیئت‌مدیره', render: (b) => <div className="row gap-10"><Avatar name={b.full_name} size="sm" /><span className="fw-800">{b.full_name}</span></div> },
        { key: 'seat', label: 'سمت و صندلی در هیئت‌مدیره', render: (b) => <Badge tone="purple">{b.seat || 'عضو'}</Badge> },
        { key: 'role', label: 'نقش پایه', render: (b) => valueLabel(b.role) },
        { key: 'phone', label: 'شماره تماس', render: (b) => <span className="ltr">{b.phone}</span> },
        { key: 'sort_order', label: 'اولویت', render: (b) => toPersianDigits(b.sort_order || 1) },
        { key: 'can_manage', label: 'دسترسی مدیریتی', render: (b) => b.can_manage ? <Badge tone="mint">مجاز</Badge> : <Badge tone="gray">خیر</Badge> },
      ]}
    />
  );
}

const boardFields = [
  { name: 'full_name', label: 'نام کامل عضو', required: true },
  { name: 'seat', label: 'عنوان سمت در هیئت‌مدیره', placeholder: 'رئیس هیئت‌مدیره، نایب‌رئیس، دبیر، خزانه‌دار، بازرس', required: true },
  { name: 'role', type: 'select', label: 'صفحه / نقش پایه عضو', options: [{ value: 'owner', label: 'مالک واحد' }, { value: 'resident', label: 'ساکن واحد' }], defaultValue: 'owner' },
  { name: 'phone', type: 'phone', phone: 'any', label: 'شماره همراه', ltr: true },
  { name: 'sort_order', label: 'ترتیب نمایش (عدد)' },
  { name: 'can_manage', type: 'switch', label: 'مجوز دسترسی به امور مدیریتی', defaultValue: true },
];

function BulletinsTab() {
  return (
    <CrudSection
      title="اطلاعیه‌ها و پیام‌های رسمی ساختمان" subtitle="ابلاغیه‌های رسمی مدیر و هیئت‌مدیره — ارسال از طریق اعلان داخل اپ یا پیامک"
      listOp="getbulletins" params={{ page: 1, limit: 100 }}
      createOp="postbulletins" createLabel="انتشار اطلاعیه جدید" createFields={bulletinFields}
      editOp="putbulletins_id" editFields={bulletinFields}
      deleteOp="deletebulletins_id" deleteConfirmMessage="این اطلاعیه حذف شود؟"
      columns={[
        { key: 'title', label: 'عنوان اطلاعیه', render: (b) => (
          <div>
            <div className="row gap-6 fw-800">{b.is_pinned && <Pin size={14} color="var(--primary)" />}<span>{b.title}</span></div>
            <div className="muted small mt-4" style={{ maxWidth: 420, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{b.body}</div>
          </div>
        ) },
        { key: 'audience', label: 'مخاطبان', render: (b) => <Badge tone="blue">{b.audience === 'owner' ? 'مالکین' : b.audience === 'resident' ? 'ساکنین' : 'همه ساکنین'}</Badge> },
        { key: 'channel', label: 'کانال ارسال', render: (b) => <span className="small">{b.channel === 'sms' ? 'پیامک' : b.channel === 'all' ? 'اپ + پیامک' : 'داخل برنامه'}</span> },
        { key: 'created_at', label: 'تاریخ انتشار', render: (b) => dateCell(b.created_at) },
      ]}
    />
  );
}

const bulletinFields = [
  { name: 'title', label: 'عنوان اطلاعیه', required: true, full: true },
  { name: 'body', label: 'متن کامل اطلاعیه (فیلد body در قرارداد OpenAPI)', type: 'textarea', rows: 4, required: true, full: true },
  { name: 'audience', type: 'select', label: 'گروه مخاطب', options: [{ value: 'all', label: 'همه ساکنین و مالکین' }, { value: 'resident', label: 'ساکنین' }, { value: 'owner', label: 'مالکین' }], defaultValue: 'all' },
  { name: 'channel', type: 'select', label: 'کانال ارسال', options: [{ value: 'in_app', label: 'پیام داخل سامانه (in_app)' }, { value: 'sms', label: 'ارسال پیامک (sms)' }, { value: 'all', label: 'هر دو روش (all)' }], defaultValue: 'in_app' },
  { name: 'is_pinned', type: 'switch', label: 'سنجاق شدن در بالای فهرست', defaultValue: false },
  { name: 'all_units', type: 'switch', label: 'ارسال به همه واحدها', defaultValue: true },
  { name: 'unit_ids', type: 'entityMulti', entity: 'units', label: 'واحدهای مشخص (در صورت غیرفعال بودن گزینه بالا)', full: true },
];

function ComplexesTab() {
  const { contexts } = useAuth();
  const data = useData();
  const toast = useToast();
  const confirm = useConfirm();
  const q = useList('getcomplexes', { params: { page: 1, limit: 100 } });

  const [blockTarget, setBlockTarget] = useState(null);
  const [blockSelection, setBlockSelection] = useState('');
  const [addedBlocks, setAddedBlocks] = useState([]);
  const [removedBlockIds, setRemovedBlockIds] = useState([]);

  const aptOptions = useMemo(() => {
    const map = new Map();
    for (const c of contexts) if (c.apartment_id) map.set(c.apartment_id, { value: c.apartment_id, label: c.title });
    return [...map.values()];
  }, [contexts]);

  // Seed block info from initial complex apartments for better UX, plus session-added blocks via POST API.
  const visibleBlocks = addedBlocks.filter((b) => !removedBlockIds.includes(b.id));

  const removeBlock = async (block) => {
    const ok = await confirm({ title: 'جداسازی بلوک از مجتمع', message: `بلوک «${block.title || 'بلوک'}» از این مجتمع جدا شود؟`, tone: 'danger' });
    if (!ok) return;
    try {
      await data.mutate('deletecomplexes_complex_id_blocks_block_id', { pathParams: { complex_id: block.complex_id, block_id: block.id } });
      setRemovedBlockIds((prev) => [...prev, block.id]);
    } catch (e) { toast.error(e?.message || 'جداسازی بلوک انجام نشد.'); }
  };

  const removeBlockTarget = (complexId) => {
    setBlockSelection('');
    setBlockTarget(complexId);
  };
  void removeBlockTarget;

  return (
    <div className="stack-lg">
      <Alert tone="info">در قرارداد OpenAPI برای بلوک‌های مجتمع فقط سرویس‌های افزودن ساختمان (POST) و جداسازی بلوک (DELETE) ثبت شده‌اند و متد GET مستقیمی برای لیست بلوک‌ها وجود ندارد. بلوک‌های اضافه‌شده در این نشست در بخش پایین نمایش داده می‌شوند.</Alert>

      <CrudSection
        title="مجتمع‌های مسکونی" subtitle="مدیریت مجتمع‌ها و اتصال ساختمان‌ها به هر مجتمع" icon={Building2}
        listOp="getcomplexes" params={{ page: 1, limit: 100 }}
        createOp="postcomplexes" createLabel="ثبت مجتمع جدید"
        createFields={complexFields}
        editOp="putcomplexes_complex_id" editLabel="ویرایش مجتمع"
        editPathFromRow={(r) => ({ complex_id: r.id })}
        editFields={complexFields}
        deleteOp="deletecomplexes_complex_id" deleteConfirmMessage="مجتمع انتخابی حذف شود؟"
        deletePathFromRow={(r) => ({ complex_id: r.id })}
        rowActions={(row) => (
          <Button size="xs" variant="soft" icon={Link2} onClick={() => setBlockTarget(row)}>افزودن بلوک به مجتمع</Button>
        )}
        columns={[
          { key: 'name', label: 'نام مجتمع', render: (c) => <div><div className="fw-800">{c.name || c.title}</div><div className="muted small">{c.city || '—'}</div></div> },
          { key: 'address', label: 'نشانی' },
          { key: 'created_at', label: 'تاریخ ثبت', render: (c) => dateCell(c.created_at) },
        ]}
      />

      <SectionCard title="بلوک‌های افزوده‌شده در این نشست (سرویس‌های POST و DELETE بلوک)" icon={Building2}>
        {visibleBlocks.length === 0 ? <EmptyState compact icon={Building2} title="در این نشست هنوز بلوکی به مجتمع افزوده نشده است" description="از دکمه «افزودن بلوک به مجتمع» در جدول بالا اقدام کنید." /> : (
          <DataTable
            rows={visibleBlocks}
            columns={[
              { key: 'title', label: 'عنوان ساختمان / بلوک' },
              { key: 'complex_id', label: 'مجتمع مربوطه', render: (b) => q.items.find((c) => c.id === b.complex_id)?.name || b.complex_id },
              { key: 'actions', label: 'عملیات', render: (b) => <Button size="xs" variant="danger-soft" icon={Trash2} onClick={() => removeBlock(b)}>جداسازی از مجتمع (DELETE)</Button> },
            ]}
          />
        )}
      </SectionCard>

      <Modal open={Boolean(blockTarget)} onClose={() => setBlockTarget(null)} title={`اتصال ساختمان / بلوک به «${blockTarget?.name || ''}»`} size="sm">
        {blockTarget && (
          <SmartForm
            operation="postcomplexes_complex_id_blocks"
            pathParams={{ complex_id: blockTarget.id }}
            fields={[{ name: 'apartment_id', label: 'ساختمان / بلوک موردنظر', type: 'select', options: aptOptions, required: true, full: true }]}
            onSuccess={(res) => {
              const b = res?.data || { id: `b-${Date.now()}`, complex_id: blockTarget.id, title: aptOptions.find((o) => o.value === blockSelection)?.label || 'بلوک جدید' };
              setAddedBlocks((prev) => [{ ...b, complex_id: blockTarget.id }, ...prev]);
              setBlockTarget(null);
            }}
          />
        )}
      </Modal>
    </div>
  );
}

const complexFields = [
  { name: 'name', label: 'نام مجتمع', required: true },
  { name: 'city', label: 'شهر' },
  { name: 'address', label: 'نشانی دقیق مجتمع', type: 'textarea', rows: 2, full: true },
];

const emergencyFields = [
  { name: 'name', label: 'نام سازمان یا خدمت', required: true },
  { name: 'phone', label: 'شماره تماس اضطراری', required: true, ltr: true, placeholder: 'مثلاً 125 یا 09121234567' },
  { name: 'role', label: 'حوزه خدمت (مثلاً آتش‌نشانی، تاسیسات...)' },
  { name: 'is_24h', type: 'switch', label: 'پاسخگویی ۲۴ ساعته', defaultValue: true },
  { name: 'address', label: 'نشانی مرکز یا پایگاه', full: true },
];
