import React, { useState } from 'react';
import { Landmark, Repeat, ShieldCheck, FileCheck2, Banknote, BellRing, Layers, Zap } from 'lucide-react';
import { PageHeader, SectionCard, Button, Badge, StatusBadge, Alert } from '../../design-system/primitives.jsx';
import { Tabs } from '../../design-system/data.jsx';
import { useList, useData } from '../../contexts/DataContext.jsx';
import { CrudSection } from '../../components/CrudSection.jsx';
import { FormModal, ActionButton, moneyCell, dateCell } from '../../components/common.jsx';
import { SmartForm } from '../../components/SmartForm.jsx';
import { Modal } from '../../design-system/overlays.jsx';
import { PAYER_OPTS, VACANT_PAYER_OPTS, CHARGE_TYPE_OPTS, APT_STATUS_OPTS } from '../../utils/options.js';
import { valueLabel } from '../../utils/options.js';
import { toPersianDigits } from '../../utils/format.js';

export default function ChargePoliciesPage() {
  const [tab, setTab] = useState('policy');
  return (
    <div className="stack-lg">
      <PageHeader
        title="سیاست‌های پرداخت و برداشت مستقیم"
        subtitle="تعیین مسئول پرداخت شارژ (مالک یا ساکن)، استثنائات واحدها، سود مستقیم بانکی، پیش‌پرداخت و یادآوری قبض"
        icon={ShieldCheck}
      />
      <Tabs value={tab} onChange={setTab} items={[
        { id: 'policy', label: 'سیاست کلی پرداخت', icon: ShieldCheck },
        { id: 'overrides', label: 'استثنائات واحدها', icon: Layers },
        { id: 'preview', label: 'پیش‌نمایش سیاست‌ها', icon: Zap },
        { id: 'direct-debits', label: 'برداشت مستقیم بانکی', icon: Repeat },
        { id: 'prepayments', label: 'پیش‌پرداخت‌ها', icon: Banknote },
        { id: 'dispatches', label: 'یادآوری صورتحساب (SMS/In-App)', icon: BellRing },
      ]} />

      {tab === 'policy' && <PolicyTab />}
      {tab === 'overrides' && (
        <CrudSection
          title="استثناهای سیاست پرداخت واحدها" subtitle="سرویس GET /charge-policies/overrides/ — ثبت و حذف استثنا برای واحدهای خاص"
          listOp="getcharge_policies_overrides" params={{ page: 1, limit: 100 }}
          createOp="postcharge_policies_overrides" createLabel="افزودن استثناء واحد"
          createFields={overrideFields}
          deleteOp="deletecharge_policies_overrides_id" deleteConfirmMessage="این استثنا حذف و واحد به سیاست کلی برگردد؟"
          columns={[
            { key: 'unit_title', label: 'واحد', render: (o) => <b>{o.unit_title || o.unit}</b> },
            { key: 'charge_type', label: 'نوع شارژ', render: (o) => valueLabel(o.charge_type) },
            { key: 'payer', label: 'مسئول پرداخت', render: (o) => valueLabel(o.payer) },
            { key: 'owner_share_percent', label: 'سهم مالک', render: (o) => `${toPersianDigits(o.owner_share_percent || 0)}٪` },
          ]}
        />
      )}
      {tab === 'preview' && (
        <CrudSection
          title="پیش‌نمایش اعمال سیاست‌ها روی واحدها" subtitle="سرویس GET /charge-policies/preview/"
          listOp="getcharge_policies_preview" params={{ page: 1, limit: 100 }}
          columns={[
            { key: 'unit_title', label: 'واحد' }, { key: 'charge_type', label: 'نوع شارژ' },
            { key: 'payer', label: 'پرداخت‌کننده', render: (r) => valueLabel(r.payer) },
            { key: 'vacant_payer', label: 'در صورت خالی بودن', render: (r) => valueLabel(r.vacant_payer) },
            { key: 'status', label: 'وضعیت', render: (r) => <StatusBadge status={r.status} /> },
          ]}
        />
      )}
      {tab === 'direct-debits' && <DirectDebitsTab />}
      {tab === 'prepayments' && <PrepaymentsTab />}
      {tab === 'dispatches' && <DispatchesTab />}
    </div>
  );
}

const overrideFields = [
  { name: 'unit', type: 'entity', entity: 'units', label: 'واحد انتخابی', required: true, full: true },
  { name: 'charge_type', type: 'select', label: 'نوع شارژ', options: CHARGE_TYPE_OPTS, defaultValue: 'monthly' },
  { name: 'payer', type: 'select', label: 'مسئول اصلی پرداخت', options: PAYER_OPTS, defaultValue: 'owner' },
  { name: 'vacant_payer', type: 'select', label: 'مسئول پرداخت در واحد خالی', options: VACANT_PAYER_OPTS },
  { name: 'owner_share_percent', type: 'number', label: 'سهم مالک (درصد)', defaultValue: 100 },
  { name: 'starts_on', type: 'date', label: 'تاریخ اعتبار شروع' },
  { name: 'ends_on', type: 'date', label: 'تاریخ اعتبار پایان' },
  { name: 'status', type: 'select', label: 'وضعیت', options: APT_STATUS_OPTS, defaultValue: 'active' },
];

function PolicyTab() {
  const q = useList('getcharge_policies');
  const [editOpen, setEditOpen] = useState(false);
  const first = q.items[0] || {};
  return (
    <SectionCard
      title="سیاست کلی پرداخت شارژ ساختمان"
      subtitle="دریافت از GET /charge-policies/ و به‌روزرسانی با PUT /charge-policies/ (بدون شناسه در مسیر)"
      icon={ShieldCheck}
      actions={<Button variant="primary" onClick={() => setEditOpen(true)}>ویرایش سیاست کلی</Button>}
    >
      {q.loading ? <p className="muted">در حال دریافت سیاست...</p> : (
        <div className="row wrap gap-12">
          <Badge tone="blue">نوع شارژ: {valueLabel(first.charge_type || 'monthly')}</Badge>
          <Badge tone="mint">مسئول پرداخت: {valueLabel(first.payer || 'owner')}</Badge>
          <Badge tone="purple">واحد خالی: {valueLabel(first.vacant_payer || 'owner')}</Badge>
          <Badge tone="amber">سهم مالک: {toPersianDigits(first.owner_share_percent ?? 100)}٪</Badge>
        </div>
      )}
      <Modal open={editOpen} onClose={() => setEditOpen(false)} title="به‌روزرسانی سیاست پرداخت کلی" size="md">
        {editOpen && (
          <SmartForm
            operation="putcharge_policies"
            initialValues={{ charge_type: first.charge_type || 'monthly', payer: first.payer || 'owner', vacant_payer: first.vacant_payer || 'owner', owner_share_percent: first.owner_share_percent ?? 100, status: first.status || 'active' }}
            fields={overrideFields.filter((f) => f.name !== 'unit')}
            onSuccess={() => { setEditOpen(false); q.refetch(); }}
          />
        )}
      </Modal>
    </SectionCard>
  );
}

function DirectDebitsTab() {
  const [chargeRow, setChargeRow] = useState(null);
  return (
    <>
      <CrudSection
        title="مجوزهای برداشت مستقیم (SADAD)" subtitle="سرویس GET /direct-debits/ — ایجاد، تغییر وضعیت مجوز و ثبت تلاش وصول قبض"
        listOp="getdirect_debits" params={{ page: 1, limit: 100 }}
        createOp="postdirect_debits" createLabel="ثبت مجوز برداشت مستقیم"
        createFields={[
          { name: 'unit', type: 'entity', entity: 'units', label: 'واحد مالک مجوز', required: true },
          { name: 'amount', type: 'money', label: 'سقف مبلغ برداشت (ریال)', required: true },
          { name: 'iban', label: 'شماره شبا حساب برداشت (IR...)', ltr: true, required: true },
          { name: 'bank_name', label: 'نام بانک' },
          { name: 'account_holder', label: 'صاحب حساب' },
          { name: 'charge_type', type: 'select', label: 'نوع شارژ قابل برداشت', options: CHARGE_TYPE_OPTS },
          { name: 'payer', type: 'select', label: 'پرداخت‌کننده', options: [...PAYER_OPTS, { value: 'direct_debit', label: 'برداشت مستقیم' }] },
          { name: 'starts_on', type: 'date', label: 'تاریخ شروع' },
          { name: 'ends_on', type: 'date', label: 'تاریخ پایان' },
        ]}
        editOp="putdirect_debits_id" editLabel="تغییر وضعیت مجوز (PUT)"
        editFields={[
          { name: 'status', type: 'select', label: 'وضعیت مجوز', options: [{ value: 'active', label: 'فعال' }, { value: 'suspended', label: 'توقف موقت' }, { value: 'revoked', label: 'لغو و باطل' }] },
          { name: 'amount', type: 'money', label: 'سقف مبلغ مجاز' },
        ]}
        rowActions={(row) => <Button size="xs" variant="dark" onClick={() => setChargeRow(row)}>اجرای وصول / تلاش</Button>}
        columns={[
          { key: 'unit_title', label: 'واحد', render: (d) => <b>{d.unit_title || '—'}</b> },
          { key: 'bank_name', label: 'بانک', render: (d) => d.bank_name || '—' },
          { key: 'iban', label: 'شماره شبا', render: (d) => <span className="ltr small">{d.iban || '—'}</span> },
          { key: 'amount', label: 'سقف مبلغ', render: (d) => moneyCell(d.amount) },
          { key: 'status', label: 'وضعیت', render: (d) => <StatusBadge status={d.status} label={valueLabel(d.status)} /> },
        ]}
      />
      <FormModal
        open={Boolean(chargeRow)} onClose={() => setChargeRow(null)}
        title="ثبت تلاش برداشت مستقیم (سند وصول)"
        description="سرویس POST /direct-debits/{id}/charges/"
        operation="postdirect_debits_id_charges" pathParams={{ id: chargeRow?.id }}
        initialValues={{ amount: chargeRow?.amount, charge_type: chargeRow?.charge_type || 'monthly' }}
        fields={[
          { name: 'amount', type: 'money', label: 'مبلغ موردنظر وصول', required: true },
          { name: 'charge_type', type: 'select', label: 'نوع شارژ', options: CHARGE_TYPE_OPTS },
        ]}
        onSuccess={() => setChargeRow(null)}
      />
    </>
  );
}

function PrepaymentsTab() {
  return (
    <CrudSection
      title="پیش‌پرداخت‌های واحدها" subtitle="سرویس GET/POST /prepayments/ (طبق OpenAPI این endpoint متد ویرایش یا حذف ندارد)"
      listOp="getprepayments" params={{ page: 1, limit: 100 }}
      createOp="postprepayments" createLabel="ثبت پیش‌پرداخت واحد"
      createFields={[
        { name: 'unit', type: 'entity', entity: 'units', label: 'واحد پیش‌پرداخت‌کننده', required: true },
        { name: 'amount', type: 'money', label: 'مبلغ پیش‌پرداخت (ریال)', required: true },
        { name: 'charge_type', type: 'select', label: 'نوع شارژ', options: CHARGE_TYPE_OPTS },
        { name: 'payer', type: 'select', label: 'پرداخت‌کننده', options: PAYER_OPTS },
        { name: 'starts_on', type: 'date', label: 'از تاریخ' },
        { name: 'ends_on', type: 'date', label: 'تا تاریخ' },
      ]}
      columns={[
        { key: 'unit_title', label: 'واحد' }, { key: 'amount', label: 'مبلغ', render: (p) => moneyCell(p.amount) },
        { key: 'charge_type', label: 'نوع شارژ', render: (p) => valueLabel(p.charge_type) },
        { key: 'starts_on', label: 'از تاریخ', render: (p) => dateCell(p.starts_on) },
        { key: 'ends_on', label: 'تا تاریخ', render: (p) => dateCell(p.ends_on) },
      ]}
    />
  );
}

function DispatchesTab() {
  return (
    <CrudSection
      title="ارسال یادآوری صورتحساب به ساکنین" subtitle="سرویس GET/POST /invoice-dispatches/ — اطلاع‌رسانی پیامکی یا داخل اپلیکیشن برای قبوض"
      listOp="getinvoice_dispatches" params={{ page: 1, limit: 100 }}
      createOp="postinvoice_dispatches" createLabel="ارسال یادآوری قبض جدید"
      createFields={[
        { name: 'unit', type: 'entity', entity: 'units', label: 'واحد مقصد یادآوری', required: true },
        { name: 'charge_type', type: 'select', label: 'نوع شارژ مربوطه', options: CHARGE_TYPE_OPTS },
        { name: 'amount', type: 'money', label: 'مبلغ ذکرشده در یادآوری (اختیاری)' },
        { name: 'payer', type: 'select', label: 'گیرنده پیام (نقش)', options: PAYER_OPTS },
      ]}
      columns={[
        { key: 'unit_title', label: 'واحد' },
        { key: 'charge_type', label: 'نوع شارژ', render: (d) => valueLabel(d.charge_type) },
        { key: 'amount', label: 'مبلغ', render: (d) => d.amount ? moneyCell(d.amount) : '—' },
        { key: 'status', label: 'وضعیت ارسال', render: (d) => <Badge tone="mint">{valueLabel(d.status || 'sent')}</Badge> },
        { key: 'created_at', label: 'زمان ارسال', render: (d) => dateCell(d.created_at, true) },
      ]}
    />
  );
}
