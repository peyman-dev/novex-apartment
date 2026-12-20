import React from 'react';
import { HandCoins, ReceiptText } from 'lucide-react';
import { PageHeader, SectionCard, Badge, Alert } from '../../design-system/primitives.jsx';
import { CrudSection } from '../../components/CrudSection.jsx';
import { moneyCell, dateCell } from '../../components/common.jsx';
import { PAYMENT_METHOD_OPTS } from '../../utils/options.js';
import { valueLabel } from '../../utils/options.js';

const settlementFields = [
  { name: 'unit', type: 'entity', entity: 'units', label: 'واحد تسویه‌کننده (فیلد unit مطابق قرارداد)', required: true, full: true },
  { name: 'amount', type: 'money', label: 'مبلغ پرداختی (ریال)', required: true },
  { name: 'method', type: 'select', label: 'روش پرداخت', options: PAYMENT_METHOD_OPTS, defaultValue: 'card' },
  { name: 'payer_name', label: 'نام پرداخت‌کننده' },
  { name: 'applies_to', label: 'بابت (مثلاً شارژ آبان ماه)' },
  { name: 'tracking_code', label: 'کد پیگیری / شماره تراکنش', ltr: true },
  { name: 'note', type: 'textarea', label: 'توضیحات تسویه', rows: 2, full: true },
];

export default function SettlementsPage() {
  return (
    <div className="stack-lg">
      <PageHeader
        title="تسویه‌ها و پرداخت‌های نقد / کارت‌به‌کارت"
        subtitle="ثبت پرداخت‌های خارج از درگاه (کارت‌به‌کارت یا نقد) و پیگیری اسناد تسویه واحدها"
        icon={HandCoins}
      />
      <Alert tone="info" title="نکته قراردادی OpenAPI">
        در این بخش فیلد واحد به نام <b className="ltr">unit</b> (شناسه واحد) ارسال می‌شود و سرویس ویرایش تسویه فقط با متد <b className="ltr">PUT /settlements/{'{id}'}/</b> (بدون DELETE) تعریف شده است.
      </Alert>
      <CrudSection
        listOp="getsettlements" params={{ page: 1, limit: 100 }}
        createOp="postsettlements" createLabel="ثبت پرداخت و تسویه جدید" createFields={settlementFields}
        editOp="putsettlements_id" editLabel="ویرایش اطلاعات تسویه"
        editPathParam="id"
        editFields={settlementFields.filter((f) => f.name !== 'unit')}
        deleteOp={null}
        detailFields={[
          { key: 'unit_title', label: 'واحد' }, { key: 'payer_name', label: 'پرداخت‌کننده' },
          { key: 'amount', label: 'مبلغ', render: (d) => moneyCell(d.amount) },
          { key: 'method', label: 'روش پرداخت', render: (d) => valueLabel(d.method) },
          { key: 'applies_to', label: 'بابت' }, { key: 'tracking_code', label: 'کد پیگیری' },
          { key: 'note', label: 'یادداشت', full: true },
        ]}
        columns={[
          { key: 'unit_title', label: 'واحد', render: (r) => <span className="fw-700">{r.unit_title || 'واحد'}</span> },
          { key: 'amount', label: 'مبلغ تسویه', render: (r) => moneyCell(r.amount) },
          { key: 'method', label: 'روش پرداخت', render: (r) => <Badge tone={r.method === 'cash' ? 'amber' : 'blue'}>{valueLabel(r.method)}</Badge> },
          { key: 'applies_to', label: 'بابت پرداخت' },
          { key: 'tracking_code', label: 'کد پیگیری', render: (r) => <span className="ltr muted small">{r.tracking_code || '—'}</span> },
          { key: 'created_at', label: 'تاریخ ثبت', render: (r) => dateCell(r.created_at) },
        ]}
      />
    </div>
  );
}
