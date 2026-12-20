import React, { useState } from 'react';
import { Settings2, Percent, AlertTriangle, Sliders, Pencil } from 'lucide-react';
import { PageHeader, SectionCard, Button, Alert, Badge, DetailGrid, StatusBadge } from '../../design-system/primitives.jsx';
import { DataTable } from '../../design-system/data.jsx';
import { Modal } from '../../design-system/overlays.jsx';
import { useList, useQuery, useData } from '../../contexts/DataContext.jsx';
import { SmartForm } from '../../components/SmartForm.jsx';
import { FormModal } from '../../components/common.jsx';
import { toPersianDigits, formatMoney } from '../../utils/format.js';
import { COEFFICIENT_OPTS, LATE_PENALTY_TYPE_OPTS } from '../../utils/options.js';
import { valueLabel } from '../../utils/options.js';

export default function FinanceSettingsPage() {
  const [selectedUnit, setSelectedUnit] = useState(null);
  const distQ = useList('getsettings_distributions');

  return (
    <div className="stack-lg">
      <PageHeader
        title="تنظیمات مالی و جریمه دیرکرد"
        subtitle="تنظیم ضریب تسهیم پیش‌فرض هر واحد و قوانین محاسبه جریمه دیرکرد شارژ در ساختمان"
        icon={Settings2}
      />
      <div className="layout-1-1">
        <LateFeesPanel />
        <SectionCard
          title="ضرایب تسهیم واحدها (/settings/distributions/)"
          subtitle="برای مشاهده یا تغییر ضریب هر واحد روی دکمه تنظیمات کلیک کنید."
          icon={Percent}
        >
          <DataTable
            loading={distQ.loading}
            rows={distQ.items}
            columns={[
              { key: 'unit_title', label: 'واحد', render: (d) => <span className="fw-700">{d.unit_title || d.title || d.code}</span> },
              { key: 'area_sqm', label: 'متراژ', render: (d) => `${toPersianDigits(d.area_sqm || 0)} متر` },
              { key: 'actions', label: 'عملیات', render: (d) => <Button size="xs" variant="soft" icon={Sliders} onClick={() => setSelectedUnit(d)}>تنظیمات تسهیم</Button> },
            ]}
          />
        </SectionCard>
      </div>

      <Modal open={Boolean(selectedUnit)} onClose={() => setSelectedUnit(null)} title={`ضریب تسهیم ${selectedUnit?.unit_title || ''}`} size="md" description="دریافت از GET /settings/distributions/{unit_id}/ و ثبت با PUT /settings/distributions/{unit_id}/">
        {selectedUnit && <UnitDistributionBox unitRow={selectedUnit} onClose={() => setSelectedUnit(null)} />}
      </Modal>
    </div>
  );
}

function LateFeesPanel() {
  const q = useQuery('getsettings_late_fees');
  const d = q.data || {};
  return (
    <SectionCard
      title="تنظیمات جریمه دیرکرد شارژ"
      subtitle="سرویس GET و PUT /settings/late-fees/"
      icon={AlertTriangle}
    >
      <SmartForm
        operation="putsettings_late_fees"
        initialValues={{
          late_penalty_type: d.late_penalty_type || 'percentage',
          late_penalty_percentage: d.late_penalty_percentage ?? 1.5,
          late_penalty_fixed_amount: d.late_penalty_fixed_amount ?? 0,
          days_after_deadline: d.days_after_deadline ?? 3,
          payment_deadline_days: d.payment_deadline_days || '20',
        }}
        fields={[
          { name: 'late_penalty_type', type: 'radio', label: 'نوع محاسبه جریمه', options: LATE_PENALTY_TYPE_OPTS, full: true },
          { name: 'late_penalty_percentage', type: 'number', label: 'درصد جریمه (در حالت درصدی)' },
          { name: 'late_penalty_fixed_amount', type: 'money', label: 'مبلغ ثابت جریمه (ریال)' },
          { name: 'days_after_deadline', type: 'number', label: 'شروع جریمه پس از چند روز تأخیر؟' },
          { name: 'payment_deadline_days', label: 'مهلت پرداخت پیش‌فرض (روز)' },
        ]}
        valuesBodyBuilder={(vals) => ({
          late_penalty_type: vals.late_penalty_type || 'percentage',
          late_penalty_percentage: Number(vals.late_penalty_percentage || 0),
          late_penalty_fixed_amount: Number(String(vals.late_penalty_fixed_amount || '0').replace(/[^\d.]/g, '')) || 0,
          days_after_deadline: Number(vals.days_after_deadline || 0),
          payment_deadline_days: String(vals.payment_deadline_days || '20'),
        })}
        submitText="ذخیره تنظیمات جریمه"
        columns={2}
      />
    </SectionCard>
  );
}

function UnitDistributionBox({ unitRow, onClose }) {
  const data = useData();
  const uid = unitRow.unit_id || unitRow.id;
  const q = useQuery('getsettings_distributions_unit_id', { params: { unit_id: uid } });
  const [vals, setVals] = useState(null);
  const [busy, setBusy] = useState(false);
  const d = q.data || {};
  const cur = vals || { coefficient_type: d.coefficient_type || 'area', charge_coefficient: d.charge_coefficient || '1', is_active: d.is_active !== false };

  const save = async () => {
    setBusy(true);
    try {
      await data.mutate('putsettings_distributions_unit_id', { pathParams: { unit_id: uid }, body: cur }, { invalidate: ['Finance settings'] });
      onClose();
    } finally { setBusy(false); }
  };

  return (
    <div className="stack">
      <div className="between wrap">
        <span className="muted small">ضریب فعلی: <b>{d.charge_coefficient || '—'}</b></span>
        <Button size="xs" variant="ghost" onClick={q.refetch}>بازخوانی از سرور</Button>
      </div>
      <div className="stack">
        <div className="form-field">
          <label className="field-label">نوع ضریب تسهیم</label>
          <select className="input-control" value={cur.coefficient_type} onChange={(e) => setVals({ ...cur, coefficient_type: e.target.value })}>
            {COEFFICIENT_OPTS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
          </select>
        </div>
        <div className="form-field">
          <label className="field-label">مقدار ضریب (عدد)</label>
          <input className="input-control ltr-input" value={cur.charge_coefficient} onChange={(e) => setVals({ ...cur, charge_coefficient: e.target.value })} />
        </div>
        <Button variant="primary" loading={busy} onClick={save}>ذخیره ضریب تسهیم واحد</Button>
      </div>
    </div>
  );
}
