import React, { useState } from 'react';
import { TrendingDown, TrendingUp, ArrowLeftRight, Receipt, Eye, Plus } from 'lucide-react';
import { PageHeader, SectionCard, StatCard, Button, Badge, DetailGrid, Alert } from '../../design-system/primitives.jsx';
import { Modal } from '../../design-system/overlays.jsx';
import { Tabs } from '../../design-system/data.jsx';
import { useList, useQuery } from '../../contexts/DataContext.jsx';
import { CrudSection } from '../../components/CrudSection.jsx';
import { FormModal, moneyCell, dateCell } from '../../components/common.jsx';
import { formatMoney, sumMoney, averageMoney, moneyToApiNumber, toPersianDigits, todayIso } from '../../utils/format.js';
import { valueLabel } from '../../utils/options.js';

const expenseFields = [
  { name: 'title', label: 'شرح هزینه', required: true },
  { name: 'amount', type: 'money', label: 'مبلغ هزینه (ریال)', required: true },
  { name: 'category', type: 'select', label: 'دسته‌بندی هزینه', options: ['نیروی انسانی', 'تاسیسات و موتورخانه', 'نظافت و پسماند', 'فضای سبز', 'برق و قبوض مشترک', 'تعمیرات و نگهداری', 'سایر'] },
  { name: 'expense_date', type: 'date', label: 'تاریخ هزینه', defaultValue: () => todayIso() },
  { name: 'vendor_name', label: 'نام پیمانکار / فروشنده / دریافت‌کننده', full: true },
  { name: 'note', label: 'یادداشت', type: 'textarea', rows: 2, full: true },
];

const incomeFields = [
  { name: 'title', label: 'عنوان درآمد', required: true, full: true },
  { name: 'category', type: 'select', label: 'دسته‌بندی درآمد', options: ['جایزه و سود بانکی', 'اجاره پارکینگ و امکانات', 'کمک مالی مدیر', 'تسویه بدهی قبلی', 'سایر درآمدها'], required: true },
  { name: 'fund_id', type: 'entity', entity: 'funds', label: 'صندوق واریزکننده / مرتبط', full: true },
  { name: 'payer_name', label: 'نام پرداخت‌کننده' },
  { name: 'income_date', type: 'date', label: 'تاریخ درآمد', defaultValue: () => todayIso() },
  { name: 'note', label: 'یادداشت (در قرارداد OpenAPI این endpoint فیلد amount ندارد؛ مبالغ از طریق صندوق یا تسویه ثبت می‌شود.)', type: 'textarea', rows: 3, full: true },
];

export default function LedgerPage() {
  const [tab, setTab] = useState('expenses');
  return (
    <div className="stack-lg">
      <PageHeader
        title="درآمد و هزینه‌های ساختمان"
        subtitle="ثبت و مدیریت هزینه‌های ساختمان همراه رسیدها، درآمدها و استعلام جزئیات اقلام مالی (GET /financial-items/{id}/)"
        icon={ArrowLeftRight}
      />
      <Tabs value={tab} onChange={setTab} items={[
        { id: 'expenses', label: 'هزینه‌های ساختمان', icon: TrendingDown },
        { id: 'incomes', label: 'درآمدهای ساختمان', icon: TrendingUp },
      ]} />
      {tab === 'expenses' && <ExpensesTab />}
      {tab === 'incomes' && <IncomesTab />}
    </div>
  );
}

function ExpensesTab() {
  const [receiptRow, setReceiptRow] = useState(null);
  const q = useList('getexpenses', { params: { page: 1, limit: 100 } });
  const total = sumMoney(q.items.map((e) => e.amount || 0));

  return (
    <div className="stack-lg">
      <div className="grid-3">
        <StatCard icon={TrendingDown} label="مجموع هزینه‌های ثبت‌شده" value={formatMoney(total)} tone="purple" />
        <StatCard icon={Receipt} label="تعداد اقلام هزینه" value={toPersianDigits(q.items.length)} tone="blue" />
        <StatCard icon={TrendingUp} label="میانگین هر هزینه" value={formatMoney(averageMoney(q.items.map((e) => e.amount || 0), 0))} tone="mint" />
      </div>
      <CrudSection
        title="فهرست هزینه‌ها" subtitle="سرویس /expenses/ — جزئیات هر ردیف مالی از /financial-items/{id}/ نیز قابل مشاهده است."
        icon={TrendingDown}
        listOp="getexpenses" params={{ page: 1, limit: 100 }}
        createOp="postexpenses" createLabel="ثبت هزینه جدید" createFields={expenseFields}
        editOp="putexpenses_id" editFields={expenseFields}
        deleteOp="deleteexpenses_id" deleteConfirmMessage="این هزینه حذف نرم (بایگانی) شود؟"
        detailOp="getexpenses_id" detailParam="id"
        detailFields={[
          { key: 'title', label: 'عنوان / شرح' }, { key: 'amount', label: 'مبلغ', render: (d) => d.amount !== undefined ? moneyCell(d.amount) : '—' },
          { key: 'category', label: 'دسته' }, { key: 'expense_date', label: 'تاریخ' },
          { key: 'vendor_name', label: 'دریافت‌کننده' }, { key: 'has_receipt', label: 'دارای رسید ثبت‌شده' },
          { key: 'note', label: 'یادداشت', full: true },
        ]}
        renderDetailExtra={(d) => <FinancialItemLookup itemId={d.id} />}
        rowActions={(row) => (
          <Button size="xs" variant="soft" icon={Receipt} onClick={() => setReceiptRow(row)}>ثبت رسید</Button>
        )}
        columns={[
          { key: 'title', label: 'هزینه', render: (e) => <div><div className="fw-700">{e.title}</div><div className="muted small">{e.vendor_name || 'بدون دریافت‌کننده مشخص'}</div></div> },
          { key: 'category', label: 'دسته‌بندی', render: (e) => <Badge tone="purple">{e.category || 'سایر'}</Badge> },
          { key: 'amount', label: 'مبلغ', render: (e) => moneyCell(e.amount) },
          { key: 'expense_date', label: 'تاریخ', render: (e) => dateCell(e.expense_date) },
          { key: 'has_receipt', label: 'رسید', render: (e) => e.has_receipt ? <Badge tone="mint">ثبت شده</Badge> : <Badge tone="gray">ندارد</Badge> },
        ]}
      />
      <FormModal
        open={Boolean(receiptRow)} onClose={() => setReceiptRow(null)}
        title={`ثبت اطلاعات رسید هزینه: ${receiptRow?.title || ''}`}
        description="سرویس POST /expenses/{id}/receipts/ (فرمت JSON طبق قرارداد رسمی YML)"
        operation="postexpenses_id_receipts" pathParams={{ id: receiptRow?.id }}
        initialValues={{ title: receiptRow?.title || '', amount: receiptRow?.amount, expense_date: receiptRow?.expense_date || todayIso(), category: receiptRow?.category || '', note: '' }}
        fields={[
          { name: 'title', label: 'عنوان رسید', required: true },
          { name: 'amount', type: 'money', label: 'مبلغ رسید (ریال)', required: true },
          { name: 'expense_date', type: 'date', label: 'تاریخ رسید' },
          { name: 'category', label: 'دسته هزینه' },
          { name: 'note', label: 'توضیحات و شماره فیش پرداخت', type: 'textarea', full: true, rows: 2 },
        ]}
        valuesBodyBuilder={(vals) => ({
          title: vals.title || 'رسید هزینه', amount: moneyToApiNumber(vals.amount || 0),
          note: vals.note || undefined, category: vals.category || undefined, expense_date: vals.expense_date || undefined,
        })}
        onSuccess={() => { setReceiptRow(null); q.refetch(); }}
      />
    </div>
  );
}

function IncomesTab() {
  const [detailId, setDetailId] = useState(null);
  return (
    <>
      <CrudSection
        title="فهرست درآمدهای ثبت‌شده" subtitle="سرویس /incomes/ — دقت کنید بدنه OpenAPI برای درآمد فاقد فیلد amount است؛ اطلاعات مالی کامل در دفتر صندوق یا اقلام مالی ثبت می‌شود."
        icon={TrendingUp}
        listOp="getincomes" params={{ page: 1, limit: 100 }}
        createOp="postincomes" createLabel="ثبت درآمد ساختمان" createFields={incomeFields}
        deleteOp="deleteincomes_id" deleteConfirmMessage="درآمد انتخاب‌شده حذف شود؟"
        detailOp="getfinancial_items_id" detailParam="id"
        detailFields={[
          { key: 'title', label: 'عنوان' }, { key: 'category', label: 'دسته' },
          { key: 'payer_name', label: 'پرداخت‌کننده' }, { key: 'income_date', label: 'تاریخ' },
          { key: 'amount', label: 'مبلغ (در صورت وجود در دفتر)', render: (d) => d.amount !== undefined ? moneyCell(d.amount) : '—' },
          { key: 'note', label: 'یادداشت', full: true },
        ]}
        columns={[
          { key: 'title', label: 'عنوان درآمد', render: (r) => <span className="fw-700">{r.title}</span> },
          { key: 'category', label: 'دسته', render: (r) => <Badge tone="mint">{r.category || 'سایر'}</Badge> },
          { key: 'payer_name', label: 'پرداخت‌کننده', render: (r) => r.payer_name || '—' },
          { key: 'income_date', label: 'تاریخ', render: (r) => dateCell(r.income_date) },
        ]}
      />
    </>
  );
}

function FinancialItemLookup({ itemId }) {
  const [open, setOpen] = useState(false);
  const q = useQuery('getfinancial_items_id', { params: { id: itemId }, enabled: open });
  return (
    <div className="stack">
      <Button size="sm" variant="outline" onClick={() => setOpen((o) => !o)}>
        {open ? 'پنهان کردن نتیجه اقلام مالی' : 'استعلام از سرویس اقلام مالی (GET /financial-items/{id}/)'}
      </Button>
      {open && (q.loading ? <p className="muted small">در حال استعلام...</p> : q.data && <DetailGrid data={q.data} />)}
    </div>
  );
}
