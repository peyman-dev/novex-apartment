import React, { useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Landmark, Plus, PieChart, Settings2, Users, ReceiptText, Percent, Layers } from 'lucide-react';
import { PageHeader, SectionCard, Button, Badge, StatusBadge, DetailGrid, Alert } from '../../design-system/primitives.jsx';
import { Modal, Drawer } from '../../design-system/overlays.jsx';
import { Tabs, SegmentedControl } from '../../design-system/data.jsx';
import { DataTable, FilterToolbar } from '../../design-system/data.jsx';
import { useList, useQuery, useData } from '../../contexts/DataContext.jsx';
import { SmartForm } from '../../components/SmartForm.jsx';
import { CrudSection } from '../../components/CrudSection.jsx';
import { FormModal, moneyCell, dateCell } from '../../components/common.jsx';
import { toPersianDigits, formatMoney } from '../../utils/format.js';
import { COEFFICIENT_OPTS } from '../../utils/options.js';

const chargeBaseFields = [
  { name: 'title', label: 'عنوان شارژ', required: true, placeholder: 'مثلاً شارژ ماهانه آذر ماه' },
  { name: 'total_amount', type: 'money', label: 'مبلغ کل شارژ (سرویس رشته متنی می‌پذیرد)', required: true },
  { name: 'coefficient_type', type: 'select', label: 'نوع ضریب تسهیم', options: COEFFICIENT_OPTS, defaultValue: 'area' },
  { name: 'charge_coefficient', label: 'ضریب اختصاصی (عدد رشته‌ای)', ltr: true, placeholder: 'مثلاً 1.2' },
  { name: 'due_date', type: 'date', label: 'مهلت پرداخت', required: true },
  { name: 'payment_deadline_days', label: 'تعداد روز مهلت پرداخت', placeholder: '20' },
  { name: 'include_all_units', type: 'switch', label: 'شامل تمام واحدها شود', defaultValue: true, full: true },
  { name: 'selected_units', type: 'entityMulti', entity: 'units', label: 'واحدهای منتخب (در صورت غیرفعال بودن «همه واحدها»)' },
  { name: 'is_recurring', type: 'switch', label: 'شارژ تکرارشونده ماهانه', defaultValue: false },
  { name: 'repeat_frequency', type: 'select', label: 'دوره تکرار', options: [{ value: 'monthly', label: 'ماهانه' }, { value: 'quarterly', label: 'سه‌ماهه' }, { value: 'yearly', label: 'سالانه' }], visible: (v) => Boolean(v.is_recurring) },
  { name: 'description', label: 'توضیحات شارژ', type: 'textarea', rows: 2, full: true },
];

export default function ChargesPage() {
  const [tab, setTab] = useState('list');
  const [splitsOpen, setSplitsOpen] = useState(false);

  return (
    <div className="stack-lg">
      <PageHeader
        title="مدیریت شارژهای ساختمان"
        subtitle="تعریف و تسهیم شارژ ماهانه، پیش‌نمایش ضرایب واحدها، تنظیمات جریمه و صورتحساب‌های حاصل از هر شارژ"
        icon={Landmark}
        actions={<Button variant="outline" icon={PieChart} onClick={() => { setTab('preview'); }}>پیش‌نمایش سهم واحدها</Button>}
      />
      <Tabs value={tab} onChange={setTab} items={[
        { id: 'list', label: 'فهرست شارژها', icon: Landmark },
        { id: 'preview', label: 'پیش‌نمایش و واحدها', icon: Percent },
      ]} />
      {tab === 'list' && <ChargesList />}
      {tab === 'preview' && <ChargePreviewTab />}
    </div>
  );
}

function ChargesList() {
  const [selectedCharge, setSelectedCharge] = useState(null);

  return (
    <>
      <CrudSection
        title="دوره‌های شارژ ثبت‌شده" subtitle="سرویس‌های GET /charges/ و جست‌وجوی سروری GET /charges/search/ — با کلیک روی هر شارژ جزئیات، تسهیم، تنظیمات و قبض‌های واحدها نمایش داده می‌شود."
        icon={Landmark}
        listOp="getcharges" searchOp="getcharges_search" searchPlaceholder="جست‌وجو در شارژها با /charges/search/?q=..."
        statusOptions={[]} statusFilterClear={false}
        createOp="postcharges" createLabel="تعریف شارژ جدید" createSize="lg"
        createFields={chargeBaseFields}
        createValuesBodyBuilder={(vals, prepared) => ({
          ...prepared,
          total_amount: String(vals.total_amount || '0'),
          include_all_units: vals.include_all_units !== false && !(vals.selected_units || []).length,
          selected_units: Array.isArray(vals.selected_units) ? vals.selected_units : [],
        })}
        editOp="putcharges_id" editFields={chargeBaseFields.map((f) => f.name === 'total_amount' ? { ...f } : f)} editSize="lg"
        editInitialValues={(r) => ({
          ...r,
          total_amount: String(r.total_amount || r.amount || ''),
          due_date: r.due_date || '',
          coefficient_type: r.coefficient_type || 'area',
          include_all_units: r.include_all_units !== false,
          is_recurring: Boolean(r.is_recurring),
          selected_units: r.selected_units || [],
        })}
        editValuesBodyBuilder={(vals) => ({
          title: vals.title, total_amount: String(vals.total_amount || '0'), description: vals.description || '',
          due_date: vals.due_date || undefined, coefficient_type: vals.coefficient_type,
          charge_coefficient: vals.charge_coefficient || undefined,
          include_all_units: vals.include_all_units !== false, selected_units: vals.selected_units || [],
          is_recurring: Boolean(vals.is_recurring), repeat_frequency: vals.is_recurring ? (vals.repeat_frequency || 'monthly') : undefined,
          payment_deadline_days: vals.payment_deadline_days || undefined,
        })}
        deleteOp="deletecharges_id" deleteConfirmMessage="حذف این دوره شارژ انجام شود؟ (صورتحساب‌های تولیدشده از این شارژ در تاریخچه باقی می‌مانند)."
        onRowClick={(row) => setSelectedCharge(row)}
        detailFields={null}
        columns={[
          { key: 'title', label: 'عنوان شارژ', render: (c) => <div><div className="fw-800">{c.title}</div><div className="muted small">{c.description || 'شارژ دوره‌ای ساختمان'}</div></div> },
          { key: 'total_amount', label: 'مبلغ کل شارژ', render: (c) => moneyCell(c.total_amount || c.amount) },
          { key: 'due_date', label: 'مهلت پرداخت', render: (c) => dateCell(c.due_date) },
          { key: 'unit_count', label: 'تعداد واحدها', render: (c) => toPersianDigits(c.unit_count || (c.selected_units || []).length || '—') },
          { key: 'is_active', label: 'وضعیت', render: (c) => <Badge tone={c.is_active !== false ? 'mint' : 'gray'}>{c.is_active !== false ? 'فعال' : 'غیرفعال'}</Badge> },
        ]}
      />

      <Drawer
        open={Boolean(selectedCharge)} onClose={() => setSelectedCharge(null)}
        title={selectedCharge ? `شارژ ${selectedCharge.title}` : ''}
        description={selectedCharge ? `مبلغ کل: ${formatMoney(selectedCharge.total_amount || selectedCharge.amount || 0)}` : ''}
        size="xl"
      >
        {selectedCharge && <ChargeDetailWorkspace charge={selectedCharge} />}
      </Drawer>
    </>
  );
}

function ChargeDetailWorkspace({ charge }) {
  const [sub, setSub] = useState('overview');
  return (
    <div className="stack">
      <Tabs value={sub} onChange={setSub} items={[
        { id: 'overview', label: 'جزئیات شارژ', icon: Landmark },
        { id: 'dists', label: 'تسهیم واحدها', icon: Percent },
        { id: 'units', label: 'قبض‌های واحدها', icon: ReceiptText },
        { id: 'settings', label: 'تنظیمات مالی شارژ', icon: Settings2 },
      ]} />
      {sub === 'overview' && <ChargeOverview chargeId={charge.id} />}
      {sub === 'dists' && <ChargeDistributions chargeId={charge.id} />}
      {sub === 'units' && <ChargeUnitBills chargeId={charge.id} />}
      {sub === 'settings' && <ChargeSettingsPanel chargeId={charge.id} />}
    </div>
  );
}

function ChargeOverview({ chargeId }) {
  const q = useQuery('getcharges_id', { params: { id: chargeId } });
  const d = q.data || {};
  return (
    <DetailGrid data={d} fields={[
      { key: 'title', label: 'عنوان شارژ' },
      { key: 'total_amount', label: 'مبلغ کل', render: (x) => moneyCell(x.total_amount || x.amount) },
      { key: 'coefficient_type', label: 'نوع ضریب' },
      { key: 'charge_coefficient', label: 'ضریب شارژ' },
      { key: 'due_date', label: 'مهلت پرداخت' },
      { key: 'payment_deadline_days', label: 'روزهای مهلت' },
      { key: 'include_all_units', label: 'شامل همه واحدها' },
      { key: 'is_recurring', label: 'تکرارشونده' },
      { key: 'description', label: 'توضیحات', full: true },
    ]} />
  );
}

function ChargeDistributions({ chargeId }) {
  const [editDist, setEditDist] = useState(null);
  const q = useList('getcharges_id_distributions', { params: { id: chargeId } });
  return (
    <div className="stack">
      <Alert tone="info">ویرایش ضریب هر ردیف از طریق <b>PUT /distributions/{'{id}'}</b> انجام می‌شود.</Alert>
      <DataTable
        loading={q.loading}
        rows={q.items}
        columns={[
          { key: 'unit_title', label: 'واحد', render: (d) => d.unit_title || d.title || d.unit_id },
          { key: 'coefficient_type', label: 'نوع ضریب' },
          { key: 'charge_coefficient', label: 'ضریب تسهیم', render: (d) => <b>{d.charge_coefficient || '—'}</b> },
          { key: 'actions', label: 'عملیات', render: (d) => <Button size="xs" variant="soft" onClick={() => setEditDist(d)}>تغییر ضریب</Button> },
        ]}
      />
      <FormModal
        open={Boolean(editDist)} onClose={() => setEditDist(null)}
        title="ویرایش ردیف تسهیم (PUT /distributions/{id}/)"
        operation="putdistributions_id" pathParams={{ id: editDist?.id }}
        initialValues={{ charge_coefficient: String(editDist?.charge_coefficient || '1'), coefficient_type: editDist?.coefficient_type || 'area', is_active: editDist?.is_active !== false }}
        fields={[
          { name: 'coefficient_type', type: 'select', label: 'نوع ضریب', options: COEFFICIENT_OPTS },
          { name: 'charge_coefficient', label: 'ضریب تسهیم', required: true },
          { name: 'is_active', type: 'switch', label: 'فعال باشد' },
        ]}
        onSuccess={() => { setEditDist(null); q.refetch(); }}
      />
    </div>
  );
}

function ChargeUnitBills({ chargeId }) {
  const q = useList('getcharges_id_unit_charges', { params: { id: chargeId } });
  return (
    <DataTable
      loading={q.loading}
      rows={q.items}
      emptyTitle="برای این شارژ هنوز صورتحسابی تولید نشده است"
      columns={[
        { key: 'title', label: 'عنوان قبض' }, { key: 'unit_title', label: 'واحد' },
        { key: 'amount', label: 'مبلغ سهم واحد', render: (b) => moneyCell(b.amount || b.total_amount) },
        { key: 'status', label: 'وضعیت', render: (b) => <StatusBadge status={b.status} /> },
      ]}
    />
  );
}

function ChargeSettingsPanel({ chargeId }) {
  const data = useData();
  const q = useQuery('getcharges_id_settings', { params: { id: chargeId } });
  const [busyOp, setBusyOp] = useState('');
  const fieldsFor = [
    { name: 'coefficient_type', type: 'select', label: 'نوع ضریب تسهیم پیش‌فرض', options: COEFFICIENT_OPTS },
    { name: 'charge_coefficient', label: 'ضریب تسهیم' },
    { name: 'payment_deadline_days', label: 'مهلت پرداخت پیش‌فرض (روز)' },
    { name: 'late_penalty_type', type: 'select', label: 'نوع جریمه دیرکرد', options: [{ value: 'percentage', label: 'درصدی' }, { value: 'fixed', label: 'مبلغ ثابت' }] },
    { name: 'late_penalty_percentage', type: 'number', label: 'درصد جریمه' },
    { name: 'days_after_deadline', type: 'number', label: 'شروع جریمه پس از چند روز' },
  ];
  const submitWith = async (opId, vals) => {
    const clean = {};
    for (const k of ['coefficient_type', 'charge_coefficient', 'payment_deadline_days', 'late_penalty_type', 'late_penalty_percentage', 'days_after_deadline']) {
      if (vals[k] !== undefined && vals[k] !== '' && vals[k] !== null) clean[k] = vals[k];
    }
    if (opId !== 'putcharges_id_settings') clean.charge = chargeId;
    await data.mutate(opId, { pathParams: opId === 'postcharges_settings' ? {} : { id: chargeId }, body: clean }, { invalidate: ['Charges', 'Finance settings'] });
  };
  return (
    <div className="stack">
      <Alert tone="info">این پنل سه متد HTTP تعریف‌شده در قرارداد را پوشش می‌دهد: <b>POST /charges/settings/</b> (ایجاد تنظیمات)، <b>PUT /charges/{'{id}'}/settings/</b> (جایگزینی کامل) و <b>PATCH /charges/{'{id}'}/settings/</b> (ویرایش جزئی). سه دکمه ثبت زیر هر کدام را جداگانه اجرا می‌کنند.</Alert>
      <FormModalInline
        opLoading={busyOp}
        fields={fieldsFor}
        initialValues={q.data || {}}
        onRun={async (opId, vals) => { setBusyOp(opId); try { await submitWith(opId, vals); } finally { setBusyOp(''); } }}
      />
    </div>
  );
}

function FormModalInline({ fields, initialValues, onRun, opLoading }) {
  // Render SmartForm in 'buttons' mode? SmartForm renders one submit button — use custom small form to expose 3 verbs clearly.
  const [vals, setVals] = React.useState(initialValues);
  React.useEffect(() => { setVals(initialValues); }, [initialValues]);
  return (
    <div className="stack">
      <div className="grid-2">
        {fields.map((f) => {
          const val = vals[f.name] ?? '';
          if (f.type === 'select') return (
            <div className="form-field" key={f.name}>
              <label className="field-label">{f.label}</label>
              <select className="input-control" value={val} onChange={(e) => setVals((s) => ({ ...s, [f.name]: e.target.value }))}>
                <option value="">انتخاب کنید</option>
                {f.options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
              </select>
            </div>
          );
          return (
            <div className="form-field" key={f.name}>
              <label className="field-label">{f.label}</label>
              <input className="input-control" type={f.type || 'text'} value={val} onChange={(e) => setVals((s) => ({ ...s, [f.name]: e.target.value }))} />
            </div>
          );
        })}
      </div>
      <div className="row wrap gap-8">
        <Button size="sm" variant="dark" loading={opLoading === 'postcharges_settings'} onClick={() => onRun('postcharges_settings', vals)}>ثبت با POST (/charges/settings/)</Button>
        <Button size="sm" variant="primary" loading={opLoading === 'putcharges_id_settings'} onClick={() => onRun('putcharges_id_settings', vals)}>ثبت کامل با PUT</Button>
        <Button size="sm" variant="soft" loading={opLoading === 'patchcharges_id_settings'} onClick={() => onRun('patchcharges_id_settings', vals)}>ذخیره جزئی با PATCH</Button>
      </div>
    </div>
  );
}

function ChargePreviewTab() {
  const unitsQ = useQuery('getcharges_units');
  const splitQ = useQuery('getcharge_splits_preview');
  const items = splitQ.data?.items || [];
  return (
    <div className="stack-lg">
      <SectionCard title="پیش‌نمایش تسهیم شارژ بر اساس متراژ" subtitle="سرویس GET /charge-splits/preview/ — شناسایی سهم درصدی و ضریب هر واحد" icon={PieChart}>
        <DataTable
          loading={splitQ.loading}
          rows={items}
          pageSize={20}
          columns={[
            { key: 'unit_title', label: 'واحد', render: (r) => <b>{r.unit_title}</b> },
            { key: 'area_sqm', label: 'متراژ', render: (r) => `${toPersianDigits(r.area_sqm || 0)} متر مربع` },
            { key: 'share_percent', label: 'سهم درصدی', render: (r) => `${toPersianDigits(r.share_percent || 0)}٪` },
            { key: 'charge_coefficient', label: 'ضریب محاسبه‌شده', render: (r) => <Badge tone="blue">{toPersianDigits(r.charge_coefficient)}</Badge> },
          ]}
        />
      </SectionCard>
      <SectionCard title="واحدها و دسته‌های مرتبط با شارژ (/charges/units/)" subtitle="فهرست واحدهای قابل تسهیم در ساختمان فعال">
        {unitsQ.loading ? <p className="muted">در حال دریافت واحدها...</p> : (
          <div className="row wrap gap-8">
            {(unitsQ.data?.units || []).map((u) => <Badge key={u.id} tone="gray" dot>{u.title || u.code}</Badge>)}
          </div>
        )}
      </SectionCard>
    </div>
  );
}
