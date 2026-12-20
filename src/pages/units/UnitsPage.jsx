import React, { useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Building2, Users, Plus, Megaphone, Home, Eye } from 'lucide-react';
import { SectionCard, StatCard, Button, Badge, StatusBadge, Avatar } from '../../design-system/primitives.jsx';
import { Modal, useConfirm } from '../../design-system/overlays.jsx';
import { useToast } from '../../design-system/toast.jsx';
import { PageHeader, EmptyState, ErrorState } from '../../design-system/primitives.jsx';
import { DataTable, FilterToolbar, Tabs, SegmentedControl, ExportButton } from '../../design-system/data.jsx';
import { Input, Textarea, Select, MultiSelect } from '../../design-system/form.jsx';
import { useList, useData } from '../../contexts/DataContext.jsx';
import { useAuth } from '../../contexts/AuthContext.jsx';
import { SmartForm } from '../../components/SmartForm.jsx';
import { CrudSection } from '../../components/CrudSection.jsx';
import { EntitySelect } from '../../components/EntitySelect.jsx';
import { statusLabel, fieldLabel } from '../../utils/labels.js';
import { UNIT_STATUS_OPTS, ROLE_OPTS } from '../../utils/options.js';
import { formatNumber, toPersianDigits, matchesQuery } from '../../utils/format.js';

export default function UnitsPage() {
  const navigate = useNavigate();
  const { activeContext, contexts } = useAuth();
  const [tab, setTab] = useState('units');
  const [viewMode, setViewMode] = useState('table');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [addUnitsOpen, setAddUnitsOpen] = useState(false);
  const [notifyOpen, setNotifyOpen] = useState(false);

  const q = useList('getmanager_units', { params: { page: 1, page_size: 200 } });
  const summaryQ = useList('getmanager_units_summary', { params: { page: 1, page_size: 200 } });
  const all = q.items.length ? q.items : summaryQ.items;

  const apartmentsList = useMemo(() => {
    const m = new Map();
    for (const c of contexts) if (c.apartment_id) m.set(c.apartment_id, c.title || 'ساختمان');
    return [...m.entries()].map(([value, label]) => ({ value, label }));
  }, [contexts]);

  const filtered = useMemo(() => all.filter((u) => {
    if (search.trim() && !matchesQuery(u, search)) return false;
    if (statusFilter && u.status !== statusFilter) return false;
    return true;
  }), [all, search, statusFilter]);

  const occupied = all.filter((u) => u.status !== 'vacant').length;
  const vacant = all.filter((u) => u.status === 'vacant').length;

  const columns = [
    { key: 'title', label: 'واحد', render: (u) => (
      <div className="row gap-10">
        <Avatar name={u.resident_name || u.title} size="sm" />
        <div><div className="fw-800">{u.title || u.unit_title || `واحد ${u.code}`}</div><div className="muted small">طبقه {toPersianDigits(u.floor ?? 0)} {u.area_sqm ? `• ${toPersianDigits(u.area_sqm)} متر` : ''}</div></div>
      </div>
    ) },
    { key: 'owner_name', label: 'مالک', render: (u) => <div><div className="fs-13">{u.owner_name || '—'}</div><div className="muted small ltr">{u.owner_phone || ''}</div></div> },
    { key: 'resident_name', label: 'ساکن', render: (u) => u.status === 'vacant' ? <Badge tone="gray">خالی</Badge> : <div><div className="fs-13">{u.resident_name || '—'}</div><div className="muted small ltr">{u.resident_phone || ''}</div></div> },
    { key: 'status', label: 'وضعیت', render: (u) => <StatusBadge status={u.status} label={statusLabel(u.status)} /> },
    { key: 'actions', label: 'عملیات', render: (u) => (
      <div className="row gap-6" onClick={(e) => e.stopPropagation()}>
        <Button size="sm" variant="soft" icon={Eye} onClick={() => navigate(`/units/${u.id || u.unit_id}`)}>پرونده واحد</Button>
      </div>
    ) },
  ];

  return (
    <div className="stack-lg">
      <PageHeader
        title="واحدها و ساکنین"
        subtitle={`مدیریت واحدهای ساختمان ${activeContext?.title || ''} — مشاهده اطلاعات مالک و ساکن، تسهیم و گردش حساب`}
        icon={Users}
        actions={<>
          <Button variant="outline" icon={Megaphone} onClick={() => setNotifyOpen(true)}>ارسال اعلان به واحدها</Button>
          <Button variant="primary" icon={Plus} onClick={() => setAddUnitsOpen(true)}>افزودن واحدهای جدید</Button>
        </>}
      />

      <div className="grid-4 gap-16">
        <StatCard icon={Building2} label="کل واحدها" value={toPersianDigits(all.length || q.count)} meta="فهرست واحدهای مدیریتی" tone="blue" />
        <StatCard icon={Home} label="واحدهای مستقر" value={toPersianDigits(occupied)} meta="دارای ساکن فعال" tone="mint" />
        <StatCard icon={Users} label="واحدهای خالی" value={toPersianDigits(vacant)} meta="آماده پذیرش ساکن جدید" tone="amber" />
        <StatCard icon={Users} label="میانگین متراژ" value={toPersianDigits(Math.round(all.reduce((s, u) => s + Number(u.area_sqm || u.area || 0), 0) / Math.max(all.length, 1)))} meta="متر مربع بر واحد" tone="purple" />
      </div>

      <SectionCard title="فهرست واحدها" subtitle="برای مشاهده گردش حساب، قبض‌ها، مالکیت و دعوت‌نامه روی هر واحد کلیک کنید." icon={Building2}
        actions={<SegmentedControl options={[{ value: 'table', label: 'جدول' }, { value: 'cards', label: 'کارت' }]} value={viewMode} onChange={setViewMode} />}>
        <FilterToolbar
          search={search} onSearch={setSearch} placeholder="جست‌وجو در نام واحد، مالک یا شماره تماس..." resultCount={filtered.length}
          filters={
            <select className="input-control" style={{ minWidth: 150 }} value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
              <option value="">همه واحدها</option>
              <option value="occupied">مستقر</option>
              <option value="vacant">خالی</option>
            </select>
          }
          actions={<ExportButton filename="units.csv" rows={filtered} columns={[
            { key: 'title', label: 'واحد' }, { key: 'code', label: 'کد واحد' }, { key: 'floor', label: 'طبقه' },
            { key: 'area_sqm', label: 'متراژ' }, { key: 'owner_name', label: 'مالک' }, { key: 'owner_phone', label: 'شماره مالک' },
            { key: 'resident_name', label: 'ساکن' }, { key: 'resident_phone', label: 'شماره ساکن' }, { key: 'status', label: 'وضعیت' },
          ]} />}
        />
        {viewMode === 'table' ? (
          <DataTable columns={columns} rows={filtered} loading={q.loading} onRowClick={(u) => navigate(`/units/${u.id || u.unit_id}`)} />
        ) : (
          <div className="grid-4">
            {filtered.map((u) => (
              <div className="card card-padded card-hover" key={u.id} style={{ cursor: 'pointer' }} onClick={() => navigate(`/units/${u.id || u.unit_id}`)}>
                <div className="between"><h4 className="fw-800">{u.title || u.unit_title}</h4><StatusBadge status={u.status} label={statusLabel(u.status)} /></div>
                <p className="muted small mt-8">طبقه {toPersianDigits(u.floor ?? 0)} • متراژ {toPersianDigits(u.area_sqm || u.area || 0)} متر</p>
                <div className="divider mt-12 mb-12" style={{ height: 1, background: 'var(--border)', margin: '10px 0' }} />
                <div className="fs-13">ساکن: <b>{u.resident_name || 'بدون ساکن'}</b></div>
                <div className="fs-13 mt-4">مالک: <b>{u.owner_name || '—'}</b></div>
              </div>
            ))}
          </div>
        )}
      </SectionCard>

      <SectionCard title="نقش‌ها و ساکنین ثبت‌شده (سرویس مدیریت)" subtitle="فهرست نقش‌های وابسته به واحدها از /manager/roles/">
        <RolesInline />
      </SectionCard>

      {/* Add Units Modal -> postapartments_apartment_id_units */}
      <Modal open={addUnitsOpen} onClose={() => setAddUnitsOpen(false)} title="ایجاد گروهی واحدهای جدید" description="سرویس رسمی POST /apartments/{apartment_id}/units/ — شماره یا نام هر واحد را جدا وارد کنید." size="md">
        {addUnitsOpen && (
          <AddUnitsForm defaultApt={activeContext?.apartment_id} apartments={apartmentsList} onClose={() => setAddUnitsOpen(false)} />
        )}
      </Modal>

      {/* Notify Units Modal -> postunits_notifications */}
      <Modal open={notifyOpen} onClose={() => setNotifyOpen(false)} title="ارسال اعلان به واحدها" description="ارسال پیام و اطلاعیه اختصاصی برای واحدهای منتخب (POST /units/notifications/)" size="md">
        {notifyOpen && <NotifyUnitsForm onClose={() => setNotifyOpen(false)} />}
      </Modal>
    </div>
  );
}

function AddUnitsForm({ defaultApt, apartments, onClose }) {
  const [aptId, setAptId] = React.useState(defaultApt || apartments[0]?.value || '');
  return (
    <SmartForm
      operation="postapartments_apartment_id_units"
      pathParams={{ apartment_id: aptId }}
      columns={1}
      fields={[
        { name: 'units', type: 'tags', label: 'شماره یا عنوان واحدها', required: true, full: true, hint: 'مثلاً ۱۰۱، ۱۰۲ یا عباس‌آباد پس از هر مورد Enter بزنید', defaultValue: ['101', '102'] },
        { name: 'description', type: 'textarea', label: 'توضیحات', rows: 2, full: true },
      ]}
      valuesBodyBuilder={(vals, prepared) => ({ ...prepared, units: Array.isArray(vals.units) ? vals.units : String(vals.units || '').split(/[,،\n]/).map((s) => s.trim()).filter(Boolean) })}
      headerExtra={
        <div className="mb-12">
          <label className="field-label">انتخاب ساختمان مقصد</label>
          <select className="input-control" value={aptId} onChange={(e) => setAptId(e.target.value)} required>
            {apartments.map((a) => <option key={a.value} value={a.value}>{a.label}</option>)}
          </select>
        </div>
      }
      onSuccess={onClose}
    />
  );
}
function AlertApt({ apt, id }) {
  return <div className="muted small">ساختمان مقصد: <b>{apt}</b> <span className="ltr small">({id || '—'})</span></div>;
}

function NotifyUnitsForm({ onClose }) {
  return (
    <SmartForm
      operation="postunits_notifications"
      columns={1}
      fields={[
        { name: 'unit_ids', type: 'entityMulti', entity: 'units', label: 'واحدهای گیرنده', hint: 'در صورت خالی ماندن، اطلاعیه عمومی ثبت می‌شود.' },
        { name: 'title', type: 'text', label: 'عنوان اعلان', required: true, placeholder: 'مثلاً سرویس سالانه موتورخانه' },
        { name: 'description', type: 'textarea', label: 'متن اعلان', rows: 3, required: true },
      ]}
      onSuccess={onClose}
    />
  );
}

function RolesInline() {
  const q = useList('getmanager_roles', { params: { page: 1, limit: 100 } });
  const [editRow, setEditRow] = useState(null);
  return (
    <div className="stack">
      <DataTable
        loading={q.loading} rows={q.items.slice(0, 12)}
        columns={[
          { key: 'title', label: 'واحد', render: (r) => <span className="fw-700">{r.title || r.unit_title}</span> },
          { key: 'resident_name', label: 'ساکن فعلی', render: (r) => r.resident_name || <span className="muted">خالی</span> },
          { key: 'owner_name', label: 'مالک', render: (r) => r.owner_name || '—' },
          { key: 'actions', label: '', render: (r) => <Button size="xs" variant="outline" onClick={() => setEditRow(r)}>تغییر نقش ساکن</Button> },
        ]}
      />
      <Modal open={Boolean(editRow)} onClose={() => setEditRow(null)} title="به‌روزرسانی اطلاعات ساکن واحد" description="سرویس PUT /manager/roles/" size="sm">
        {editRow && (
          <SmartForm
            operation="putmanager_roles"
            initialValues={{ full_name: editRow.resident_name || '', mobile: editRow.resident_phone || '', role: 'resident', status: editRow.status || 'occupied', unit_id: editRow.id || editRow.unit_id }}
            fields={[
              { name: 'full_name', type: 'text', label: 'نام ساکن / مالک', full: true },
              { name: 'mobile', type: 'phone', label: 'شماره همراه', phone: 'any', full: true },
              { name: 'role', type: 'select', label: 'نقش در واحد', options: [{ value: 'resident', label: 'ساکن' }, { value: 'owner', label: 'مالک' }] },
              { name: 'status', type: 'select', label: 'وضعیت اشغال', options: UNIT_STATUS_OPTS },
            ]}
            onSuccess={() => setEditRow(null)}
          />
        )}
      </Modal>
    </div>
  );
}
