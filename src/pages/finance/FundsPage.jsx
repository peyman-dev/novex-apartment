import React, { useState } from 'react';
import { Landmark, Plus, ArrowLeftRight, BookOpen, PiggyBank, Pencil } from 'lucide-react';
import { PageHeader, SectionCard, StatCard, Button, Badge, DetailGrid } from '../../design-system/primitives.jsx';
import { Modal, Drawer } from '../../design-system/overlays.jsx';
import { useList, useQuery, useData } from '../../contexts/DataContext.jsx';
import { CrudSection } from '../../components/CrudSection.jsx';
import { FormModal, moneyCell, dateCell } from '../../components/common.jsx';
import { SmartForm } from '../../components/SmartForm.jsx';
import { formatMoney, toPersianDigits } from '../../utils/format.js';
import { FUND_TYPE_OPTS, DIRECTION_OPTS } from '../../utils/options.js';
import { valueLabel } from '../../utils/options.js';

const fundFields = [
  { name: 'title', label: 'عنوان صندوق', required: true },
  { name: 'fund_type', type: 'select', label: 'نوع صندوق', options: FUND_TYPE_OPTS, defaultValue: 'operating' },
  { name: 'bank_name', label: 'نام بانک' },
  { name: 'account_holder', label: 'صاحب حساب' },
  { name: 'iban', label: 'شماره شبا (IR...)', ltr: true, full: true, placeholder: 'IR000000000000000000000000' },
  { name: 'opening_balance', type: 'money', label: 'موجودی اولیه (ریال)' },
  { name: 'is_active', type: 'switch', label: 'صندوق فعال باشد', defaultValue: true },
  { name: 'description', type: 'textarea', label: 'توضیحات', rows: 2, full: true },
];

export default function FundsPage() {
  const [entriesFund, setEntriesFund] = useState(null);
  const [transferOpen, setTransferOpen] = useState(false);

  const fundsQ = useList('getfunds', { params: { page: 1, limit: 100 } });
  const summaryQ = useList('getfunds_summary', { params: { page: 1, limit: 100 }, ttl: 15000 });
  const fundList = fundsQ.items.length ? fundsQ.items : summaryQ.items;
  const totalBalance = fundList.reduce((s, f) => s + Number(f.balance ?? f.opening_balance ?? 0), 0);

  return (
    <div className="stack-lg">
      <PageHeader
        title="صندوق‌های مالی و دفتر کل ساختمان"
        subtitle="مدیریت حساب‌های بانکی و صندوق‌های شارژ، ذخیره و پروژه‌ای، انتقال بین صندوق‌ها و اسناد حسابداری"
        icon={Landmark}
        actions={<>
          <Button variant="outline" icon={ArrowLeftRight} onClick={() => setTransferOpen(true)}>انتقال بین صندوق‌ها</Button>
        </>}
      />

      <div className="grid-3">
        <StatCard icon={Landmark} label="کل موجودی صندوق‌ها" value={formatMoney(totalBalance)} meta={`بر اساس ${toPersianDigits(fundList.length)} صندوق ثبت‌شده`} tone="blue" />
        <StatCard icon={PiggyBank} label="صندوق‌های فعال" value={toPersianDigits(fundList.filter((f) => f.is_active !== false).length)} meta="آماده ثبت تراکنش جدید" tone="mint" />
        <StatCard icon={BookOpen} label="صندوق ذخیره و تعمیرات" value={formatMoney(fundList.filter((f) => f.fund_type === 'reserve').reduce((s, f) => s + Number(f.balance || 0), 0))} meta="موجودی اختصاصی صندوق ذخیره" tone="purple" />
      </div>

      <CrudSection
        title="فهرست صندوق‌ها" subtitle="دریافت وضعیت از /funds/ و خلاصه /funds/summary/"
        icon={Landmark}
        listOp="getfunds" params={{ page: 1, limit: 100 }}
        createOp="postfunds" createLabel="ایجاد صندوق جدید" createFields={fundFields}
        editOp="putfunds_id" editFields={fundFields}
        editInitialValues={(r) => ({ ...r, opening_balance: r.opening_balance || 0 })}
        deleteOp="deletefunds_id" deleteConfirmMessage="آیا این صندوق بایگانی (حذف نرم) شود؟"
        detailOp="getfunds_id" detailParam="id"
        detailFields={[
          { key: 'title', label: 'عنوان صندوق' }, { key: 'fund_type', label: 'نوع صندوق', render: (d) => valueLabel(d.fund_type) },
          { key: 'balance', label: 'موجودی فعلی', render: (d) => moneyCell(d.balance) },
          { key: 'opening_balance', label: 'موجودی اولیه', render: (d) => moneyCell(d.opening_balance) },
          { key: 'bank_name', label: 'بانک' }, { key: 'account_holder', label: 'صاحب حساب' },
          { key: 'iban', label: 'شماره شبا' }, { key: 'is_active', label: 'فعال' },
          { key: 'description', label: 'توضیحات', full: true },
        ]}
        renderDetailExtra={(d, row, { close }) => (
          <Button variant="soft" fullWidth onClick={() => { close(); setEntriesFund(row); }} icon={BookOpen}>مشاهده و ثبت اسناد دفتر صندوق</Button>
        )}
        rowActions={(row, h) => (
          <Button size="xs" variant="primary" onClick={() => setEntriesFund(row)}>اسناد دفتر</Button>
        )}
        columns={[
          { key: 'title', label: 'صندوق', render: (f) => <div><div className="fw-800">{f.title}</div><div className="muted small">{f.bank_name || valueLabel(f.fund_type)}</div></div> },
          { key: 'fund_type', label: 'نوع صندوق', render: (f) => <Badge tone="blue">{valueLabel(f.fund_type)}</Badge> },
          { key: 'balance', label: 'موجودی', render: (f) => moneyCell(f.balance ?? f.opening_balance) },
          { key: 'iban', label: 'شماره شبا', render: (f) => <span className="ltr small muted">{f.iban || '—'}</span> },
        ]}
      />

      <Modal open={Boolean(entriesFund)} onClose={() => setEntriesFund(null)} title={`دفتر اسناد «${entriesFund?.title || ''}»`} size="lg" description="مشاهده و ثبت اسناد ورودی و خروجی از سرویس /funds/{id}/entries/">
        {entriesFund && <FundEntriesBox fund={entriesFund} />}
      </Modal>

      <FormModal
        open={transferOpen} onClose={() => setTransferOpen(false)}
        title="انتقال وجه بین صندوق‌ها"
        description="سرویس POST /funds/transfers/ — از صندوق انتخابی برداشت و به اولین صندوق دیگر واریز می‌شود."
        operation="postfunds_transfers"
        fields={[
          { name: 'amount', type: 'money', label: 'مبلغ انتقال (ریال)', required: true, full: true },
          { name: 'fund_type', type: 'select', label: 'صندوق مبدأ برداشت', options: fundList.map((f) => ({ value: f.id, label: f.title })), full: true },
          { name: 'description', label: 'بابت انتقال', type: 'textarea', rows: 2, full: true, placeholder: 'مثلاً انتقال از صندوق جاری به صندوق ذخیره آسانسور' },
        ]}
        valuesBodyBuilder={(vals) => ({
          amount: Number(String(vals.amount || '0').replace(/[^\d.]/g, '')) || 0,
          fund_type: vals.fund_type || fundList[0]?.fund_type || 'operating',
          direction: 'transfer', entry_type: 'transfer_out',
          description: vals.description || 'انتقال بین صندوق‌های ساختمان',
        })}
        onSuccess={() => { setTransferOpen(false); fundsQ.refetch(); summaryQ.refetch(); }}
      />
    </div>
  );
}

function FundEntriesBox({ fund }) {
  const [addOpen, setAddOpen] = useState(false);
  const q = useList('getfunds_id_entries', { params: { id: fund.id, page: 1, limit: 50 } });
  return (
    <div className="stack">
      <div className="between wrap">
        <span className="fw-700">موجودی فعلی صندوق: {moneyCell(fund.balance)}</span>
        <Button size="sm" variant="primary" onClick={() => setAddOpen(true)} icon={Plus}>ثبت سند جدید برای صندوق</Button>
      </div>
      <FundEntriesTable q={q} />
      <Modal open={addOpen} onClose={() => setAddOpen(false)} title="ثبت سند جدید صندوق" description="سرویس POST /funds/{id}/entries/">
        {addOpen && (
          <SmartForm
            operation="postfunds_id_entries" pathParams={{ id: fund.id }}
            initialValues={{ direction: 'credit', entry_type: 'manual', title: '' }}
            fields={[
              { name: 'title', label: 'عنوان سند', required: true, full: true },
              { name: 'amount', type: 'money', label: 'مبلغ (ریال)', required: true },
              { name: 'direction', type: 'select', label: 'جهت تراکنش', options: DIRECTION_OPTS, required: true },
              { name: 'entry_type', type: 'select', label: 'نوع سند مالی', options: [{ value: 'income', label: 'درآمد' }, { value: 'expense', label: 'هزینه' }, { value: 'manual', label: 'سند دستی' }, { value: 'deposit', label: 'سپرده / واریز اولیه' }] },
              { name: 'occurred_at', type: 'datetime', label: 'تاریخ و ساعت تراکنش' },
              { name: 'description', label: 'شرح سند', full: true },
            ]}
            onSuccess={() => { setAddOpen(false); q.refetch(); }}
          />
        )}
      </Modal>
    </div>
  );
}

import { DataTable } from '../../design-system/data.jsx';
function FundEntriesTable({ q }) {
  return (
    <DataTable
      loading={q.loading}
      rows={q.items}
      emptyTitle="هنوز سندی در دفتر این صندوق ثبت نشده است"
      columns={[
        { key: 'title', label: 'شرح سند', render: (e) => <div><div className="fw-600">{e.title || e.description || 'سند'}</div><div className="muted small">{e.description && e.title !== e.description ? e.description : ''}</div></div> },
        { key: 'direction', label: 'جهت', render: (e) => <Badge tone={e.direction === 'credit' ? 'mint' : 'red'}>{valueLabel(e.direction)}</Badge> },
        { key: 'amount', label: 'مبلغ', render: (e) => moneyCell(e.amount) },
        { key: 'occurred_at', label: 'تاریخ', render: (e) => dateCell(e.occurred_at || e.created_at, true) },
      ]}
    />
  );
}
