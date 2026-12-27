import React, { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  ReceiptText, Search, Copy, Check, Plus, FileText, Building2, History, Landmark, Eye, Users, BookOpen,
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext.jsx';
import { useQuery, useList, useData } from '../../contexts/DataContext.jsx';
import { exec } from '../../api/client.js';
import { PageHeader, SectionCard, Button, IconButton, StatusBadge, StatCard, DetailGrid, Alert } from '../../design-system/primitives.jsx';
import { Input, Textarea } from '../../design-system/form.jsx';
import { Modal } from '../../design-system/overlays.jsx';
import { Tabs, Pagination, DataTable } from '../../design-system/data.jsx';
import { useToast } from '../../design-system/toast.jsx';
import { CrudSection } from '../../components/CrudSection.jsx';
import { FormModal, moneyCell, dateCell } from '../../components/common.jsx';
import { formatMoney, sumMoney, toPersianDigits, toEnglishDigits } from '../../utils/format.js';
import { statusLabel } from '../../utils/labels.js';

export default function BillsPage() {
  const { effectiveRole } = useAuth();
  const isManager = effectiveRole === 'manager' || effectiveRole === 'super_admin';
  const isOwner = effectiveRole === 'owner';
  const defaultTab = effectiveRole === 'resident' ? 'my-bills' : 'all-bills';
  const [params, setParams] = useSearchParams();
  const [tab, setTab] = useState(params.get('tab') || defaultTab);
  const [inquiryCode, setInquiryCode] = useState('');
  const [inquiryData, setInquiryData] = useState(null);
  const [inquiryBusy, setInquiryBusy] = useState(false);
  const [inquiryError, setInquiryError] = useState('');
  const toast = useToast();
  const navigate = useNavigate();

  const urlTab = params.get('tab');
  useEffect(() => { if (urlTab && urlTab !== tab) setTab(urlTab); }, [urlTab]); // eslint-disable-line react-hooks/exhaustive-deps

  const changeTab = (t) => {
    setTab(t);
    setParams(t === defaultTab ? {} : { tab: t }, { replace: true });
  };

  const doInquiry = async (codeStr) => {
    const code = toEnglishDigits(codeStr ?? inquiryCode).trim();
    if (!code) { toast.error('لطفاً شماره کد قبض را وارد کنید.'); return; }
    setInquiryCode(code);
    setInquiryBusy(true); setInquiryError(''); setInquiryData(null);
    try {
      const res = await exec('postbills_inquiry', { body: { code } });
      setInquiryData(res.data);
      toast.success(res.message || 'استعلام قبض با موفقیت انجام شد.');
    } catch (e) {
      setInquiryError(e?.fieldErrors?.code?.[0] || e?.message || 'قبضی با این کد پیدا نشد.');
    } finally { setInquiryBusy(false); }
  };

  const openInquiryTab = () => {
    setInquiryData(null);
    setInquiryError('');
    changeTab('inquiry');
  };

  return (
    <div className="stack-lg">
      <PageHeader
        title="قبوض و صورتحساب‌های ساختمان"
        subtitle={isOwner
          ? 'مشاهده قبوض واحدهای تحت مالکیت، فهرست قبوض ساختمان و استعلام آنلاین کد قبض'
          : 'مشاهده و استعلام قبوض شارژ، ویرایش صورتحساب‌ها، تخصیص سهم واحدها و تاریخچهٔ پرداخت'}
        icon={ReceiptText}
        actions={
          <div className="row gap-8 wrap">
            <Button variant="outline" icon={Search} onClick={openInquiryTab}>استعلام کد قبض</Button>
            {isManager && <Button variant="primary" icon={Plus} onClick={() => navigate('/charges')}>صدور شارژ جدید</Button>}
            {isOwner && <Button variant="soft" icon={BookOpen} onClick={() => navigate('/owner')}>پنل مالک</Button>}
          </div>
        }
      />

      <div className="tabs-card-bar">
        <Tabs variant="pill" value={tab} onChange={changeTab} items={[
          ...(effectiveRole !== 'resident' ? [{ id: 'all-bills', label: 'فهرست قبوض ساختمان', icon: ReceiptText }] : []),
          { id: 'my-bills', label: 'قبوض واحد من', icon: FileText },
          { id: 'history', label: 'تاریخچه پرداخت‌ها', icon: History },
          { id: 'inquiry', label: 'استعلام کد قبض', icon: Search },
        ]} />
      </div>

      {tab === 'all-bills' && effectiveRole !== 'resident' && <AllBillsTab />}

      {tab === 'my-bills' && <MyBillsTab isOwner={isOwner} onInquiry={() => openInquiryTab()} />}

      {tab === 'history' && <HistoryTab isOwner={isOwner} />}

      {tab === 'inquiry' && (
        <SectionCard title="استعلام آنلاین قبض با کد شناسه" subtitle="کد ۱۲ رقمی قبض را از جدول قبوض کپی کنید یا مستقیم وارد نمایید." icon={Search}>
          <form className="inquiry-bar" onSubmit={(e) => { e.preventDefault(); doInquiry(); }}>
            <Input value={inquiryCode} onChange={(e) => setInquiryCode(e.target.value)} ltr placeholder="مثلاً 780125400137" icon={ReceiptText} className="inquiry-input" />
            <Button variant="primary" size="md" loading={inquiryBusy} type="submit" icon={Search}>استعلام قبض</Button>
          </form>
          {inquiryError && <div className="mt-16"><Alert tone="danger">{inquiryError}</Alert></div>}
          {inquiryData && (
            <div className="mt-20 card card-padded" style={{ background: 'var(--surface-soft)', borderRadius: 18 }}>
              <div className="between mb-14 wrap gap-10">
                <div className="row gap-10 align-center">
                  <span className="icon-btn-soft" style={{ width: 34, height: 34, borderRadius: 10, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', background: 'var(--mint-bg)', color: 'var(--success)' }}><Check size={18} /></span>
                  <h3 className="fw-800 fs-16" style={{ margin: 0 }}>قبض یافت شد</h3>
                  <StatusBadge status={inquiryData.status} label={statusLabel(inquiryData.status)} />
                </div>
                <span className="muted small">شماره قبض: <b className="nowrap">{toPersianDigits(inquiryData.code)}</b></span>
              </div>
              <DetailGrid data={inquiryData} fields={[
                { key: 'title', label: 'عنوان صورتحساب' },
                { key: 'unit_title', label: 'واحد', render: (d) => (d.unit_title ? <UnitChip value={d.unit_title} /> : '—') },
                { key: 'amount', label: 'مبلغ قابل پرداخت', render: (d) => <b className="primary-text fs-16 nowrap">{formatMoney(d.amount)}</b> },
                { key: 'due_date', label: 'مهلت پرداخت', render: (d) => dateCell(d.due_date) },
                { key: 'description', label: 'توضیحات', full: true },
              ]} />
            </div>
          )}
        </SectionCard>
      )}
    </div>
  );
}

function CopyCode({ code }) {
  const toast = useToast();
  return (
    <button
      type="button"
      className="bill-code-chip"
      onClick={(e) => {
        e.stopPropagation();
        navigator.clipboard?.writeText(toEnglishDigits(String(code))).catch(() => {});
        toast.info(`کد قبض ${toPersianDigits(code)} کپی شد.`);
      }}
      title="کپی کد قبض برای استعلام"
    >
      <Copy size={11.5} />
      <span>{toPersianDigits(code)}</span>
    </button>
  );
}

function UnitChip({ value }) {
  return (
    <span className="unit-chip">
      <Building2 size={13} />
      <span>{value ? toPersianDigits(String(value)) : '—'}</span>
    </span>
  );
}

function AllBillsTab() {
  const navigate = useNavigate();
  const [billDetail, setBillDetail] = useState(null);
  const [stmtBill, setStmtBill] = useState(null);
  const [sharesBill, setSharesBill] = useState(null);

  const billsMetaQ = useList('getbills', { params: { page: 1, page_size: 100 } });
  const unitOptions = (() => {
    const map = new Map();
    for (const b of billsMetaQ.items) {
      if (b.unit_id && !map.has(b.unit_id)) map.set(b.unit_id, b.unit_title || `واحد ${b.unit_id}`);
    }
    return [...map.entries()]
      .map(([value, label]) => ({ value, label: toPersianDigits(String(label)) }))
      .sort((a, b) => a.label.localeCompare(b.label, 'fa', { numeric: true }));
  })();

  const unitsFullQ = useList('getmanager_units', { params: { page: 1, page_size: 100 } });
  const shareUnitOptions = (() => {
    const map = new Map();
    for (const o of unitOptions) map.set(o.value, { value: o.value, label: o.label, keywords: o.label });
    for (const u of unitsFullQ.items) {
      const id = u.id || u.unit_id;
      if (!id) continue;
      const rawTitle = u.title || u.unit_title || u.name || `واحد ${u.code || ''}`;
      const label = toPersianDigits(String(rawTitle));
      const areaFloor = u.description ? toPersianDigits(u.description) : (u.floor !== undefined && u.floor !== null ? `طبقه ${toPersianDigits(u.floor)}` : '');
      const person = u.resident_name || u.owner_name || '';
      const description = [areaFloor, person].filter(Boolean).join(' • ') || (u.code ? `کد واحد ${toPersianDigits(u.code)}` : undefined);
      map.set(id, { value: String(id), label, description, keywords: `${rawTitle} ${u.code || ''} ${person}` });
    }
    return [...map.values()].sort((a, b) => a.label.localeCompare(b.label, 'fa', { numeric: true }));
  })();

  const billFields = [
    { name: 'title', label: 'عنوان قبض', required: true },
    { name: 'code', label: 'کد قبض', ltr: true, required: true },
    { name: 'unit_id', type: 'entity', entity: 'units', label: 'واحد اصلی', extraOptions: unitOptions },
    { name: 'description', type: 'textarea', label: 'توضیحات', full: true, rows: 3 },
  ];

  return (
    <div className="stack-lg">
      <CrudSection
        title="فهرست قبوض ساختمان"
        subtitle="مشاهده و ویرایش صورتحساب‌های صادرشده، تخصیص سهم واحدها و مشاهده صورت‌حساب"
        icon={ReceiptText}
        listOp="getbills" searchOp="getbills_search"
        searchPlaceholder="جست‌وجو در عنوان یا کد قبض..."
        params={{}} pageSize={10}
        columns={[
          { key: 'title', label: 'صورتحساب', render: (b) => <div><div className="fw-800 nowrap" style={{ color: 'var(--ink)' }}>{b.title}</div><CopyCode code={b.code} /></div> },
          { key: 'unit_title', label: 'واحد', render: (b) => <UnitChip value={b.unit_title} /> },
          { key: 'amount', label: 'مبلغ', render: (b) => <span className="nowrap fw-700" style={{ color: 'var(--ink)' }}>{formatMoney(b.amount || b.total_amount)}</span> },
          { key: 'due_date', label: 'مهلت پرداخت', render: (b) => <span className="nowrap">{dateCell(b.due_date)}</span> },
          { key: 'status', label: 'وضعیت', render: (b) => <span className="nowrap"><StatusBadge status={b.status} label={statusLabel(b.status)} /></span> },
        ]}
        rowActions={(row) => (
          <>
            <IconButton icon={Eye} size="sm" variant="soft" label="مشاهده جزئیات قبض" onClick={() => setBillDetail(row)} />
            <IconButton icon={Users} size="sm" variant="soft" label="تخصیص سهم واحدها" onClick={() => setSharesBill(row)} />
            <IconButton icon={FileText} size="sm" variant="soft" label="مشاهده صورت‌حساب" onClick={() => setStmtBill(row)} />
          </>
        )}
        editOp="putbills_id" editLabel="ویرایش قبض" editTitle="ویرایش کامل قبض (PUT)" editFields={billFields} editSize="md"
        editInitialValues={(r) => ({ title: r.title, code: String(r.code || ''), unit_id: r.unit_id || '', description: r.description || '' })}
        deleteOp="deletebills_id" deleteConfirmMessage="آیا از حذف این قبض مطمئن هستید؟"
        onRowClick={(b) => setBillDetail(b)}
        emptyTitle="قبضی در فهرست یافت نشد"
        emptyDescription="با صدور شارژ جدید، قبوض مربوطه به این فهرست اضافه می‌شوند."
        sortable
      />

      <SectionCard title="میان‌بر خدمات مالی" subtitle="دسترسی سریع به خدمات مرتبط با صورتحساب، شارژ و کیف پول" icon={Landmark} padded={false}>
        <div className="bill-quick-links">
          <button type="button" className="bill-quick-item" onClick={() => navigate('/charges')}>
            <span className="bill-quick-icon tone-blue"><Landmark size={18} /></span>
            <span className="bill-quick-text"><b>صدور شارژ و تولید قبض</b><small>ایجاد شارژ جدید و تولید خودکار قبوض واحدها</small></span>
          </button>
          <button type="button" className="bill-quick-item" onClick={() => navigate('/owner')}>
            <span className="bill-quick-icon tone-mint"><Building2 size={18} /></span>
            <span className="bill-quick-text"><b>پنل مالک و واحدها</b><small>مشاهده قبوض و گزارش‌های مالی مالک</small></span>
          </button>
          <button type="button" className="bill-quick-item" onClick={() => navigate('/wallet')}>
            <span className="bill-quick-icon tone-amber"><ReceiptText size={18} /></span>
            <span className="bill-quick-text"><b>کیف پول و تراکنش‌ها</b><small>موجودی حساب و سوابق تسویه و پرداخت</small></span>
          </button>
        </div>
      </SectionCard>

      <Modal open={Boolean(billDetail)} onClose={() => setBillDetail(null)} title={`جزئیات قبض ${billDetail ? toPersianDigits(billDetail.code) : ''}`} size="md">
        {billDetail && (
          <BillDetailBox
            bill={billDetail}
            onOpenStatement={() => { const b = billDetail; setBillDetail(null); setStmtBill(b); }}
            onEditShares={() => { const b = billDetail; setBillDetail(null); setSharesBill(b); }}
          />
        )}
      </Modal>

      <Modal open={Boolean(stmtBill)} onClose={() => setStmtBill(null)} title={`صورت‌حساب قبض ${stmtBill ? toPersianDigits(stmtBill.code) : ''}`} description="جزئیات تسویه‌ها و روش‌های پرداخت این قبض" size="lg">
        {stmtBill && <StatementBox bill={stmtBill} />}
      </Modal>

      <FormModal
        open={Boolean(sharesBill)} onClose={() => setSharesBill(null)}
        title={`ثبت سهم واحدها برای قبض ${sharesBill ? toPersianDigits(sharesBill.code) : ''}`}
        description="سرویس POST /bills/{id}/shares/ — واحدهایی را که سهم این قبض را پرداخت می‌کنند انتخاب کنید."
        operation="postbills_id_shares" pathParams={{ id: sharesBill?.id }}
        columns={1} size="md"
        fields={[{
          name: 'unit_ids', type: 'entityCombo', entity: 'units', multiple: true, combo: true,
          label: 'واحدهای سهام‌دار', required: true, full: true,
          extraOptions: shareUnitOptions,
          placeholder: 'شماره یا نام واحد را تایپ کنید یا از فهرست انتخاب کنید...',
          hint: 'جست‌وجوی زنده در همهٔ واحدهای ساختمان — با کلیک روی هر مورد اضافه یا کم می‌شود.',
        }]}
        initialValues={{
          unit_ids: sharesBill?.unit_ids?.length
            ? sharesBill.unit_ids
            : (sharesBill?.unit_id ? [sharesBill.unit_id] : []),
        }}
        valuesBodyBuilder={(vals) => ({ unit_ids: (Array.isArray(vals.unit_ids) ? vals.unit_ids : []).map(String) })}
        submitText="ثبت سهم واحدها"
        successMessage="سهم واحدها برای قبض با موفقیت ثبت شد."
        invalidate={['Bills', 'Charges']}
      />

    </div>
  );
}

function BillDetailBox({ bill, onOpenStatement, onEditShares }) {
  const q = useQuery('getbills_id', { params: { id: bill.id } });
  const [patchOpen, setPatchOpen] = useState(false);
  const data = useData();
  const toast = useToast();
  const [patchTitle, setPatchTitle] = useState(bill.title || '');
  const [patchDesc, setPatchDesc] = useState(bill.description || '');
  const [busy, setBusy] = useState(false);

  const b = q.data || bill;
  const doPatch = async () => {
    setBusy(true);
    try {
      await data.mutate('patchbills_id', { pathParams: { id: bill.id }, body: { title: patchTitle || b.title, description: patchDesc } });
      q.refetch();
      setPatchOpen(false);
      toast.success('ویرایش جزئی قبض ذخیره شد.');
    } catch (e) { toast.error(e?.message || 'ویرایش جزئی انجام نشد.'); }
    finally { setBusy(false); }
  };

  return (
    <div className="stack">
      {q.loading && !q.data ? <p className="muted small">در حال دریافت جزئیات از سرور...</p> : (
        <>
          <div className="between wrap gap-10 card card-padded" style={{ background: 'var(--surface-soft)', borderRadius: 16 }}>
            <div className="row gap-8 align-center wrap">
              <StatusBadge status={b.status} label={statusLabel(b.status)} />
              {b.unit_title && <UnitChip value={b.unit_title} />}
            </div>
            <div className="fw-800 fs-16 primary-text nowrap">{formatMoney(b.amount || b.total_amount)}</div>
          </div>
          <DetailGrid data={b} fields={[
            { key: 'title', label: 'عنوان قبض' },
            { key: 'code', label: 'کد قبض', render: (d) => <b className="nowrap">{toPersianDigits(d.code || '')}</b> },
            { key: 'due_date', label: 'مهلت پرداخت', render: (d) => dateCell(d.due_date) },
            { key: 'created_at', label: 'تاریخ صدور', render: (d) => d.created_at ? dateCell(d.created_at, true) : '—' },
            { key: 'description', label: 'توضیحات', full: true },
          ]} />
          <div className="row wrap gap-8 justify-between">
            <div className="row wrap gap-8">
              <Button size="sm" variant="outline" icon={FileText} onClick={onOpenStatement}>صورت‌حساب</Button>
              <Button size="sm" variant="soft" icon={Users} onClick={onEditShares}>تخصیص سهم واحدها</Button>
            </div>
            <Button size="sm" variant="soft" onClick={() => { setPatchTitle(b.title || ''); setPatchDesc(b.description || ''); setPatchOpen((v) => !v); }}>
              {patchOpen ? 'بستن فرم ویرایش' : 'ویرایش جزئی (PATCH)'}
            </Button>
          </div>
        </>
      )}
      {patchOpen && (
        <div className="card card-padded stack" style={{ borderRadius: 16, background: 'var(--surface-soft)' }}>
          <Input label="عنوان جدید" value={patchTitle} onChange={(e) => setPatchTitle(e.target.value)} />
          <Textarea label="توضیحات جدید" rows={2} value={patchDesc} onChange={(e) => setPatchDesc(e.target.value)} />
          <div className="row end"><Button size="sm" variant="primary" loading={busy} onClick={doPatch}>ذخیره تغییرات جزئی</Button></div>
        </div>
      )}
    </div>
  );
}

function StatementBox({ bill }) {
  const [page, setPage] = useState(1);
  const q = useList('getbills_id_statement', { params: { id: bill.id, page, page_size: 10 } });
  return (
    <div className="stack">
      <div className="between wrap gap-10 card card-padded" style={{ background: 'var(--surface-soft)', borderRadius: 16 }}>
        <div className="row gap-10 align-center wrap">
          <span className="muted small">کد قبض: <b>{toPersianDigits(bill.code)}</b></span>
          {bill.unit_title && <UnitChip value={bill.unit_title} />}
          <StatusBadge status={bill.status} label={statusLabel(bill.status)} />
        </div>
        {moneyCell(bill.amount || bill.total_amount)}
      </div>
      <DataTable
        rows={q.items} loading={q.loading}
        emptyTitle="تراکنش یا صورت‌حسابی برای این قبض ثبت نشده است"
        columns={[
          { key: 'title', label: 'بابت پرداخت', render: (s) => s.applies_to || s.payer_name || s.title || 'تسویه مالی' },
          { key: 'amount', label: 'مبلغ', render: (s) => moneyCell(s.amount || s.value) },
          { key: 'method', label: 'روش پرداخت', render: (s) => s.method || '—' },
          { key: 'created_at', label: 'تاریخ', render: (s) => dateCell(s.created_at || s.paid_at || s.date) },
        ]}
      />
      <Pagination page={page} pages={q.pages} count={q.count} limit={q.limit} onChange={setPage} />
    </div>
  );
}

function MyBillsTab({ isOwner, onInquiry }) {
  const q = useList('getresident_bills', { params: { page: 1, page_size: 50 } });
  const unpaidItems = q.items.filter((b) => b.status !== 'paid');
  const sum = sumMoney(unpaidItems.map((b) => b.amount || b.total_amount || 0));

  return (
    <div className="stack-lg">
      <div className="grid-3">
        <StatCard icon={ReceiptText} label="کل قبوض من" value={toPersianDigits(q.count || q.items.length)} tone="blue" />
        <StatCard icon={FileText} label="قبوض پرداخت‌نشده" value={toPersianDigits(unpaidItems.length)} tone="amber" />
        <StatCard icon={Landmark} label="مجموع مبلغ قابل پرداخت" value={formatMoney(sum)} tone="mint" />
      </div>
      <CrudSection
        title={isOwner ? 'قبوض واحدهای تحت مالکیت من' : 'قبوض واحد من'}
        subtitle="برای مشاهده جزئیات کامل و وضعیت هر قبض روی آن کلیک کنید."
        icon={FileText}
        listOp="getresident_bills" params={{ page: 1, page_size: 50 }} pageSize={10}
        detailOp="getresident_bills_id" detailParam="id" detailSize="md"
        detailFields={[
          { key: 'title', label: 'عنوان قبض' }, { key: 'code', label: 'کد قبض', render: (d) => toPersianDigits(d.code || '') },
          { key: 'unit_title', label: 'واحد', render: (d) => (d.unit_title ? toPersianDigits(d.unit_title) : '—') },
          { key: 'amount', label: 'مبلغ', render: (d) => moneyCell(d.amount || d.total_amount) },
          { key: 'due_date', label: 'مهلت پرداخت', render: (d) => dateCell(d.due_date) },
          { key: 'status', label: 'وضعیت', render: (d) => <StatusBadge status={d.status} label={statusLabel(d.status)} /> },
          { key: 'description', label: 'توضیحات', full: true },
        ]}
        columns={[
          { key: 'title', label: 'عنوان', render: (b) => <div><div className="fw-800 nowrap" style={{ color: 'var(--ink)' }}>{b.title}</div><CopyCode code={b.code} /></div> },
          ...(isOwner ? [{ key: 'unit_title', label: 'واحد', render: (b) => <UnitChip value={b.unit_title} /> }] : []),
          { key: 'amount', label: 'مبلغ', render: (b) => <span className="nowrap fw-700">{formatMoney(b.amount || b.total_amount)}</span> },
          { key: 'due_date', label: 'مهلت پرداخت', render: (b) => <span className="nowrap">{dateCell(b.due_date)}</span> },
          { key: 'status', label: 'وضعیت', render: (b) => <span className="nowrap"><StatusBadge status={b.status} label={statusLabel(b.status)} /></span> },
        ]}
        toolbarExtra={<Button size="sm" variant="outline" icon={Search} onClick={onInquiry}>استعلام با کد قبض</Button>}
        emptyTitle="قبضی برای واحد شما ثبت نشده است"
      />
    </div>
  );
}

function HistoryTab({ isOwner }) {
  return (
    <CrudSection
      title={isOwner ? 'تاریخچه پرداخت‌های ثبت‌شده' : 'تاریخچه پرداخت‌های انجام‌شده ساکن'}
      subtitle="دریافت از سرویس تاریخچهٔ مالی"
      icon={History} listOp="getresident_history" params={{ page: 1, page_size: 50 }} pageSize={10}
      columns={[
        { key: 'title', label: 'عنوان قبض', render: (r) => <span className="fw-700">{r.title || '—'}</span> },
        { key: 'code', label: 'کد قبض', render: (r) => <span className="nowrap">{r.code ? toPersianDigits(r.code) : '—'}</span> },
        { key: 'amount', label: 'مبلغ پرداخت‌شده', render: (r) => <span className="nowrap">{moneyCell(r.amount)}</span> },
        { key: 'created_at', label: 'تاریخ ثبت', render: (r) => dateCell(r.created_at, true) },
        { key: 'status', label: 'وضعیت', render: (r) => <StatusBadge status={r.status} label={statusLabel(r.status)} /> },
      ]}
    />
  );
}
