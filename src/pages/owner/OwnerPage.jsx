import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Users, Building2, UserPlus, HandCoins, Pencil, Eye, FileText, Download } from 'lucide-react';
import { PageHeader, SectionCard, StatCard, Button, Badge, StatusBadge, DetailGrid, Avatar } from '../../design-system/primitives.jsx';
import { Modal, Drawer } from '../../design-system/overlays.jsx';
import { Tabs, DataTable, FilterToolbar, ExportButton } from '../../design-system/data.jsx';
import { useList, useQuery, useData } from '../../contexts/DataContext.jsx';
import { CrudSection } from '../../components/CrudSection.jsx';
import { SmartForm } from '../../components/SmartForm.jsx';
import { moneyCell, dateCell } from '../../components/common.jsx';
import { statusLabel } from '../../utils/labels.js';
import { toPersianDigits, formatMoney } from '../../utils/format.js';

const residentFields = (withUnit = true) => [
  ...(withUnit ? [{ name: 'unit_id', type: 'entity', entity: 'units', label: 'واحد ملک', required: true, full: true }] : []),
  { name: 'resident_name', label: 'نام ساکن', full: false },
  { name: 'resident_phone', type: 'phone', phone: 'any', label: 'شماره همراه ساکن' },
  { name: 'phone', type: 'phone', phone: 'any', label: 'تلفن تماس جایگزین' },
  { name: 'owner_name', label: 'نام مالک' },
  { name: 'owner_phone', type: 'phone', phone: 'any', label: 'تلفن مالک' },
  { name: 'contract_end_date', type: 'date', label: 'تاریخ پایان قرارداد' },
  { name: 'is_active', type: 'switch', label: 'ساکن فعال است', defaultValue: true },
];

export default function OwnerPage() {
  const [tab, setTab] = useState('residents');
  const [unitDetail, setUnitDetail] = useState(null);
  const navigate = useNavigate();

  const unitsQ = useList('getowner_units', { params: { page: 1, limit: 100 } });
  const managementQ = useList('getowner_units_management', { params: { page: 1, limit: 100 }, enabled: tab === 'management' });
  const billsQ = useList('getowner_bills', { params: { page: 1, limit: 100 }, enabled: tab === 'bills' });
  const repOwnerQ = useList('getowner_reports_owner', { params: { page: 1, limit: 100 }, enabled: tab === 'reports' });
  const repResQ = useList('getowner_reports_residents', { params: { page: 1, limit: 100 }, enabled: tab === 'reports' });

  const unpaid = (billsQ.items.length ? billsQ.items : []).filter((b) => b.status !== 'paid').length;

  return (
    <div className="stack-lg">
      <PageHeader
        title="مدیریت مالکین و املاک"
        subtitle="مدیریت ساکنین واحدهای تحت مالکیت شما، تغییر مستاجر، پیگیری قبض‌های مالک و گزارش‌های جامع"
        icon={HandCoins}
      />

      <div className="grid-4 gap-16">
        <StatCard icon={Building2} label="واحدهای مالکیتی من" value={toPersianDigits(unitsQ.count || unitsQ.items.length)} tone="blue" onClick={() => {}} />
        <StatCard icon={Users} label="ساکنین فعال" value={toPersianDigits(unitsQ.items.filter((u) => u.status !== 'vacant').length)} tone="mint" />
        <StatCard icon={UserPlus} label="امکان ثبت ساکن جدید" value="فعال" meta="با شروع قرارداد یا پایان قرارداد" tone="purple" />
        <StatCard icon={FileText} label="قبوض بخش مالک" value={toPersianDigits(billsQ.count || '—')} meta="مشاهده تب قبض مالک" tone="amber" />
      </div>

      <Tabs value={tab} onChange={setTab} items={[
        { id: 'residents', label: 'ساکنین من', icon: Users },
        { id: 'management', label: 'مدیریت واحدها و تغییر ساکن', icon: Building2 },
        { id: 'bills', label: 'قبوض مالک (/owner/bills/)', icon: FileText, count: billsQ.count || undefined },
        { id: 'reports', label: 'گزارش‌های مالک و ساکنین', icon: HandCoins },
      ]} />

      {tab === 'residents' && (
        <CrudSection
          title="فهرست ساکنین واحدهای من" subtitle="دریافت از سرویس /owner/residents/"
          icon={Users}
          listOp="getowner_residents" params={{ page: 1, limit: 100 }}
          createOp="postowner_residents" createLabel="ثبت ساکن جدید"
          createFields={residentFields(true)}
          editOp="putowner_residents_id" editPathParam="id" editFields={residentFields(false)}
          editInitialValues={(r) => ({ ...r, is_active: r.is_active !== false })}
          columns={[
            { key: 'resident_name', label: 'ساکن', render: (r) => <div className="row gap-10"><Avatar name={r.resident_name} size="sm" /><span className="fw-700">{r.resident_name || '—'}</span></div> },
            { key: 'resident_phone', label: 'شماره همراه', render: (r) => <span className="ltr">{r.resident_phone || r.phone || '—'}</span> },
            { key: 'owner_name', label: 'مالک', render: (r) => r.owner_name || '—' },
            { key: 'contract_end_date', label: 'پایان قرارداد', render: (r) => dateCell(r.contract_end_date) },
            { key: 'is_active', label: 'وضعیت', render: (r) => <Badge tone={r.is_active !== false ? 'mint' : 'gray'}>{r.is_active !== false ? 'فعال' : 'غیرفعال'}</Badge> },
          ]}
        />
      )}

      {tab === 'management' && (
        <SectionCard title="مدیریت واحدها (/owner/units/management/)" subtitle="مشاهده وضعیت واحد و تغییر مستقیم ساکن هر واحد از طریق PUT /owner/units/{unit_id}/resident/">
          <DataTable
            loading={managementQ.loading}
            rows={managementQ.items.length ? managementQ.items : unitsQ.items}
            onRowClick={(u) => setUnitDetail(u)}
            columns={[
              { key: 'title', label: 'واحد', render: (u) => <span className="fw-800">{u.title || u.unit_title}</span> },
              { key: 'area_sqm', label: 'متراژ', render: (u) => `${toPersianDigits(u.area_sqm || u.area || 0)} متر` },
              { key: 'resident_name', label: 'ساکن فعلی', render: (u) => u.resident_name || 'خالی' },
              { key: 'status', label: 'وضعیت', render: (u) => <StatusBadge status={u.status} label={statusLabel(u.status)} /> },
              { key: 'actions', label: 'عملیات', render: (u) => <Button size="sm" variant="soft" onClick={(e) => { e.stopPropagation(); setUnitDetail(u); }}>تغییر ساکن</Button> },
            ]}
          />
        </SectionCard>
      )}

      {tab === 'bills' && (
        <CrudSection
          title="قبوض صادرشده برای واحدهای مالک" subtitle="سرویس GET /owner/bills/"
          icon={FileText} listOp="getowner_bills" params={{ page: 1, limit: 100 }}
          statusOptions={[{ value: 'paid', label: 'پرداخت شده' }, { value: 'unpaid', label: 'پرداخت نشده' }]}
          columns={[
            { key: 'title', label: 'عنوان قبض', render: (b) => <div><div className="fw-700">{b.title}</div><div className="muted small">{b.unit_title}</div></div> },
            { key: 'code', label: 'کد قبض', render: (b) => <span className="ltr">{b.code}</span> },
            { key: 'amount', label: 'مبلغ', render: (b) => moneyCell(b.amount) },
            { key: 'due_date', label: 'مهلت پرداخت', render: (b) => dateCell(b.due_date) },
            { key: 'status', label: 'وضعیت', render: (b) => <StatusBadge status={b.status} label={statusLabel(b.status)} /> },
          ]}
        />
      )}

      {tab === 'reports' && (
        <div className="stack-lg">
          <CrudSection
            title="گزارش مالی مالک (/owner/reports/owner/)" listOp="getowner_reports_owner" params={{ page: 1, limit: 100 }}
            columns={[
              { key: 'unit_title', label: 'واحد' }, { key: 'title', label: 'عنوان صورتحساب' },
              { key: 'amount', label: 'مبلغ', render: (r) => moneyCell(r.amount) },
              { key: 'status', label: 'وضعیت', render: (r) => <StatusBadge status={r.status} label={statusLabel(r.status)} /> },
            ]}
          />
          <CrudSection
            title="گزارش ساکنین واحدها (/owner/reports/residents/)" listOp="getowner_reports_residents" params={{ page: 1, limit: 100 }}
            columns={[
              { key: 'title', label: 'واحد', render: (u) => <span className="fw-700">{u.title || u.unit_title}</span> },
              { key: 'resident_name', label: 'نام ساکن' }, { key: 'resident_phone', label: 'تلفن ساکن', render: (r) => <span className="ltr">{r.resident_phone || '—'}</span> },
              { key: 'owner_name', label: 'نام مالک' }, { key: 'debt', label: 'بدهی باز شارژ', render: (r) => moneyCell(r.debt || 0) },
            ]}
            toolbarExtra={<ExportButton filename="owner-residents-report.csv" rows={repResQ.items} columns={[{ key: 'title', label: 'واحد' }, { key: 'resident_name', label: 'ساکن' }, { key: 'debt', label: 'بدهی' }]} />}
          />
        </div>
      )}

      <Modal open={Boolean(unitDetail)} onClose={() => setUnitDetail(null)} title={unitDetail ? `تغییر ساکن واحد ${unitDetail.title}` : ''} description="دریافت جزئیات از GET /owner/units/management/{unit_id}/ و ثبت ساکن با PUT /owner/units/{unit_id}/resident/">
        {unitDetail && <UnitResidentChange unit={unitDetail} onDone={() => setUnitDetail(null)} />}
      </Modal>
    </div>
  );
}

function UnitResidentChange({ unit, onDone }) {
  const uid = unit.id || unit.unit_id;
  const detailQ = useQuery('getowner_units_management_unit_id', { params: { unit_id: uid } });
  const d = detailQ.data || unit;
  return (
    <div className="stack">
      <DetailGrid data={d} fields={[
        { key: 'title', label: 'واحد' }, { key: 'code', label: 'کد' },
        { key: 'resident_name', label: 'ساکن فعلی' }, { key: 'resident_phone', label: 'شماره ساکن فعلی' },
      ]} />
      <SmartForm
        operation="putowner_units_unit_id_resident"
        pathParams={{ unit_id: uid }}
        initialValues={{ resident_name: d.resident_name || '', resident_phone: d.resident_phone || '', contract_end_date: d.contract_end_date || '', is_active: true, owner_name: d.owner_name, owner_phone: d.owner_phone }}
        fields={residentFields(false)}
        onSuccess={() => onDone()}
      />
    </div>
  );
}
