import React, { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { ReceiptText, Search, Copy, Check, Plus, FileText, Users, History, Send, Landmark } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext.jsx';
import { useQuery, useList, useData } from '../../contexts/DataContext.jsx';
import { PageHeader, SectionCard, Button, Badge, StatusBadge, StatCard, DetailGrid, Alert } from '../../design-system/primitives.jsx';
import { Input } from '../../design-system/form.jsx';
import { Modal, Drawer, useConfirm } from '../../design-system/overlays.jsx';
import { Tabs, SegmentedControl, Pagination } from '../../design-system/data.jsx';
import { useToast } from '../../design-system/toast.jsx';
import { SmartForm } from '../../components/SmartForm.jsx';
import { CrudSection } from '../../components/CrudSection.jsx';
import { FormModal, moneyCell, dateCell } from '../../components/common.jsx';
import { formatMoney, toPersianDigits, toEnglishDigits } from '../../utils/format.js';
import { statusLabel } from '../../utils/labels.js';

export default function BillsPage() {
  const { effectiveRole } = useAuth();
  const [params, setParams] = useSearchParams();
  const [tab, setTab] = useState(params.get('tab') || (effectiveRole === 'resident' ? 'my-bills' : 'all-bills'));
  const [inquiryCode, setInquiryCode] = useState('');
  const [inquiryData, setInquiryData] = useState(null);
  const [inquiryBusy, setInquiryBusy] = useState(false);
  const [inquiryError, setInquiryError] = useState('');
  const toast = useToast();
  const navigate = useNavigate();

  const changeTab = (t) => { setTab(t); setParams(t === 'all-bills' ? {} : { tab: t }, { replace: true }); };

  const doInquiry = async (codeStr) => {
    const code = toEnglishDigits(codeStr || inquiryCode).trim();
    if (!code) { toast.error('لطفاً شماره کد قبض را وارد کنید.'); return; }
    setInquiryBusy(true); setInquiryError(''); setInquiryData(null);
    try {
      const data = useDataClient;
      const res = await apiInquiry(code);
      setInquiryData(res.data);
      toast.success(res.message || 'استعلام با موفقیت انجام شد.');
    } catch (e) {
      setInquiryError(e?.fieldErrors?.code?.[0] || e?.message || 'قبضی با این کد پیدا نشد.');
    } finally { setInquiryBusy(false); }
  };

  return (
    <div className="stack-lg">
      <PageHeader
        title="قبوض و صورتحساب‌های ساختمان"
        subtitle="مشاهده و استعلام قبوض شارژ، مدیریت و ویرایش صورتحساب‌ها، تخصیص سهم واحدها و تاریخچه پرداخت"
        icon={ReceiptText}
        actions={<Button variant="outline" icon={Landmark} onClick={() => navigate('/charges')}>صدور شارژ جدید (تولید قبض)</Button>}
      />

      <Tabs value={tab} onChange={changeTab} items={[
        ...(effectiveRole !== 'resident' ? [{ id: 'all-bills', label: 'فهرست قبوض ساختمان', icon: ReceiptText }] : []),
        { id: 'my-bills', label: 'قبوض واحد من', icon: FileText },
        { id: 'history', label: 'تاریخچه پرداخت‌ها', icon: History },
        { id: 'inquiry', label: 'استعلام کد قبض', icon: Search },
      ]} />

      {tab === 'all-bills' && <AllBillsTab />}

      {tab === 'my-bills' && <MyBillsTab />}

      {tab === 'history' && <HistoryTab />}

      {tab === 'inquiry' && (
        <SectionCard title="استعلام قبض از طریق کد شناسه قبض" subtitle="سرویس رسمی POST /bills/inquiry/ — کد ۱۲ رقمی قبض را از فهرست قبوض کپی کنید و اینجا وارد نمایید." icon={Search}>
          <div className="row wrap gap-10 align-start">
            <div className="flex-1" style={{ minWidth: 230 }}>
              <Input value={inquiryCode} onChange={(e) => setInquiryCode(e.target.value)} ltr placeholder="مثلاً 780125400137" icon={ReceiptText} />
            </div>
            <Button variant="primary" size="md" loading={inquiryBusy} onClick={() => doInquiry()} icon={Search}>استعلام آنلاین</Button>
            <Button variant="soft" size="md" onClick={async () => {
              try {
                const listRes = await apiGetBillsFirst();
                const first = listRes?.[0];
                if (first?.code) { setInquiryCode(first.code); doInquiry(first.code); }
              } catch { toast.info('ابتدا به تب فهرست قبوض بروید و کد یک قبض را کپی کنید.'); }
            }}>استعلام نمونه از اولین قبض</Button>
          </div>
          {inquiryError && <div className="mt-16"><Alert tone="danger">{inquiryError}</Alert></div>}
          {inquiryData && (
            <div className="mt-20 card card-padded" style={{ background: '#fafbff' }}>
              <div className="between mb-12 wrap">
                <div className="row gap-10"><Check size={22} color="#14a986" /><h3 className="fw-800">قبض یافت شد</h3><StatusBadge status={inquiryData.status} label={statusLabel(inquiryData.status)} /></div>
                <span className="muted small">شماره قبض: <b className="ltr">{inquiryData.code}</b></span>
              </div>
              <DetailGrid data={inquiryData} fields={[
                { key: 'title', label: 'عنوان صورتحساب' }, { key: 'unit_title', label: 'واحد' },
                { key: 'amount', label: 'مبلغ قابل پرداخت', render: (d) => <b className="primary-text fs-16">{formatMoney(d.amount)}</b> },
                { key: 'due_date', label: 'مهلت پرداخت' },
                { key: 'description', label: 'توضیحات', full: true },
              ]} />
            </div>
          )}
        </SectionCard>
      )}
    </div>
  );
}

import { exec } from '../../api/client.js';
const apiInquiry = (code) => exec('postbills_inquiry', { body: { code } });
const apiGetBillsFirst = async () => (await exec('getbills', { query: { page: 1, page_size: 10 } })).data?.results || [];
const useDataClient = null;

function CopyCode({ code }) {
  const toast = useToast();
  return (
    <button type="button" className="link-btn ltr fs-12 fw-600" onClick={(e) => { e.stopPropagation(); navigator.clipboard?.writeText(String(code)); toast.info(`کد قبض ${toEnglishDigits(code)} کپی شد.`); }} title="کپی کد قبض برای استعلام">
      {toPersianDigits(code)} ⧉
    </button>
  );
}

function AllBillsTab() {
  const navigate = useNavigate();
  const [billDetail, setBillDetail] = useState(null);
  const [stmtBill, setStmtBill] = useState(null);
  const [sharesBill, setSharesBill] = useState(null);

  const billFields = [
    { name: 'title', label: 'عنوان قبض', required: true },
    { name: 'code', label: 'کد قبض', ltr: true, required: true },
    { name: 'unit_id', type: 'entity', entity: 'units', label: 'واحد اصلی' },
    { name: 'description', type: 'textarea', label: 'توضیحات', full: true, rows: 3 },
  ];

  return (
    <>
      <CrudSection
        bare
        listOp="getbills" searchOp="getbills_search" searchPlaceholder="جست‌وجو با سرویس /bills/search/ (عنوان، کد قبض...)" params={{}} pageSize={12}
        columns={[
          { key: 'title', label: 'صورتحساب', render: (b) => <div><div className="fw-700">{b.title}</div><CopyCode code={b.code} /></div> },
          { key: 'unit_title', label: 'واحد', render: (b) => b.unit_title || <span className="muted">مشاع</span> },
          { key: 'amount', label: 'مبلغ', render: (b) => moneyCell(b.amount || b.total_amount) },
          { key: 'due_date', label: 'مهلت پرداخت', render: (b) => dateCell(b.due_date) },
          { key: 'status', label: 'وضعیت', render: (b) => <StatusBadge status={b.status} label={statusLabel(b.status)} /> },
        ]}
        toolbarExtra={<><span className="muted small hide-mobile">ویرایش و حذف از ستون عملیات:</span></>}
        rowActions={(row, helpers) => (
          <>
            <Button size="xs" variant="outline" onClick={() => setSharesBill(row)}>سهم واحدها</Button>
            <Button size="xs" variant="soft" onClick={() => setStmtBill(row)}>صورت‌حساب</Button>
          </>
        )}
        editOp="putbills_id" editLabel="ویرایش کامل (PUT)" editFields={billFields}
        editInitialValues={(r) => ({ title: r.title, code: String(r.code || ''), unit_id: r.unit_id || '', description: r.description || '' })}
        deleteOp="deletebills_id" deleteConfirmMessage="آیا از حذف این قبض مطمئن هستید؟"
        detailFields={null}
        renderDetailExtra={null}
        onRowClick={(b) => setBillDetail(b)}
      />
      {/* Additional action to exercise PATCH /bills/{id}/ partially */}
      <SectionCard title="ویرایش جزئی و تخصیص سهم (راهنما)" subtitle="">
        <p className="muted small">از دکمه «ویرایش» در هر سطر می‌توانید اطلاعات کامل (PUT) را ذخیره کنید و در پنجره ویرایش پایین با دکمه «ذخیره جزئی (PATCH)» فقط عنوان و توضیحات را تغییر دهید.</p>
      </SectionCard>

      {/* Detail GET /bills/{id}/ + PATCH /bills/{id}/ */}
      <Modal open={Boolean(billDetail)} onClose={() => setBillDetail(null)} title={`جزئیات قبض ${billDetail?.code || ''}`} size="md">
        {billDetail && <BillDetailBox id={billDetail.id} onClose={() => setBillDetail(null)} />}
      </Modal>

      <Modal open={Boolean(stmtBill)} onClose={() => setStmtBill(null)} title={`صورت‌حساب قبض ${stmtBill?.code || ''}`} description="سرویس GET /bills/{id}/statement/">
        {stmtBill && <StatementBox bill={stmtBill} />}
      </Modal>

      <FormModal
        open={Boolean(sharesBill)} onClose={() => setSharesBill(null)}
        title={`ثبت سهم واحدها برای قبض ${sharesBill?.code || ''}`}
        description="سرویس POST /bills/{id}/shares/ — تعیین واحدهایی که سهم این قبض را پرداخت می‌کنند."
        operation="postbills_id_shares" pathParams={{ id: sharesBill?.id }}
        fields={[{ name: 'unit_ids', type: 'entityMulti', entity: 'units', label: 'واحدهای سهام‌دار', required: true }]}
        onSuccess={() => setSharesBill(null)}
      />
    </>
  );
}

function BillDetailBox({ id, onClose }) {
  const q = useQuery('getbills_id', { params: { id } });
  const [patchOpen, setPatchOpen] = useState(false);
  const data = useData();
  const toast = useToast();
  const [patchTitle, setPatchTitle] = useState('');
  const [patchDesc, setPatchDesc] = useState('');
  const [busy, setBusy] = useState(false);

  const b = q.data || {};
  const doPatch = async () => {
    setBusy(true);
    try {
      await data.mutate('patchbills_id', { pathParams: { id }, body: { title: patchTitle || b.title, description: patchDesc } });
      q.refetch();
      setPatchOpen(false);
    } catch (e) { toast.error(e?.message || 'ویرایش جزئی انجام نشد.'); }
    finally { setBusy(false); }
  };

  return (
    <div className="stack">
      {q.loading ? <p className="muted">در حال دریافت جزئیات از سرور...</p> : (
        <>
          <DetailGrid data={b} fields={[
            { key: 'title', label: 'عنوان' }, { key: 'code', label: 'کد قبض' },
            { key: 'amount', label: 'مبلغ', render: (d) => moneyCell(d.amount || d.total_amount) },
            { key: 'status', label: 'وضعیت', render: (d) => <StatusBadge status={d.status} label={statusLabel(d.status)} /> },
            { key: 'due_date', label: 'مهلت پرداخت' }, { key: 'unit_title', label: 'واحد' },
            { key: 'description', label: 'توضیحات', full: true },
          ]} />
          <div className="row between wrap">
            <Button size="sm" variant="soft" onClick={() => { setPatchTitle(b.title || ''); setPatchDesc(b.description || ''); setPatchOpen(true); }}>ویرایش جزئی (PATCH)</Button>
          </div>
        </>
      )}
      {patchOpen && (
        <div className="card card-padded stack">
          <Input label="عنوان جدید" value={patchTitle} onChange={(e) => setPatchTitle(e.target.value)} />
          <Input label="توضیحات جدید" value={patchDesc} onChange={(e) => setPatchDesc(e.target.value)} />
          <Button size="sm" variant="primary" loading={busy} onClick={doPatch}>ارسال PATCH</Button>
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
      <div className="between wrap"><span>کد قبض: <b className="ltr">{bill.code}</b></span>{moneyCell(bill.amount || bill.total_amount)}</div>
      <DataTableSimple
        rows={q.items}
        columns={[
          { key: 'title', label: 'بابت پرداخت', render: (s) => s.applies_to || s.payer_name || 'تسویه مالی' },
          { key: 'amount', label: 'مبلغ', render: (s) => moneyCell(s.amount || s.value) },
          { key: 'method', label: 'روش' },
        ]}
      />
      <Pagination page={page} pages={q.pages} count={q.count} limit={q.limit} onChange={setPage} />
    </div>
  );
}
import { DataTable as DataTableSimple } from '../../design-system/data.jsx';

function MyBillsTab() {
  const [sel, setSel] = useState(null);
  const q = useList('getresident_bills', { params: { page: 1, page_size: 50 } });
  const unpaid = q.items.filter((b) => b.status !== 'paid').length;
  const sum = unpaid.reduce ? q.items.filter((b) => b.status !== 'paid').reduce((s, b) => s + Number(b.amount || 0), 0) : 0;

  return (
    <div className="stack-lg">
      <div className="grid-3">
        <StatCard icon={ReceiptText} label="کل قبوض من" value={toPersianDigits(q.count || q.items.length)} tone="blue" />
        <StatCard icon={FileText} label="قبوض پرداخت‌نشده" value={toPersianDigits(unpaid)} tone="amber" />
        <StatCard icon={Landmark} label="مجموع مبلغ قابل پرداخت" value={formatMoney(sum)} tone="mint" />
      </div>
      <CrudSection
        bare listOp="getresident_bills" params={{ page: 1, page_size: 50 }} pageSize={12}
        detailOp="getresident_bills_id" detailParam="id"
        detailFields={[
          { key: 'title', label: 'عنوان قبض' }, { key: 'code', label: 'کد قبض' },
          { key: 'amount', label: 'مبلغ', render: (d) => moneyCell(d.amount || d.total_amount) },
          { key: 'due_date', label: 'مهلت پرداخت' },
          { key: 'status', label: 'وضعیت', render: (d) => <StatusBadge status={d.status} label={statusLabel(d.status)} /> },
          { key: 'description', label: 'توضیحات', full: true },
        ]}
        columns={[
          { key: 'title', label: 'عنوان', render: (b) => <div><div className="fw-700">{b.title}</div><div className="muted small">کد: <span className="ltr">{b.code}</span></div></div> },
          { key: 'amount', label: 'مبلغ', render: (b) => moneyCell(b.amount || b.total_amount) },
          { key: 'due_date', label: 'مهلت پرداخت', render: (b) => dateCell(b.due_date) },
          { key: 'status', label: 'وضعیت', render: (b) => <StatusBadge status={b.status} label={statusLabel(b.status)} /> },
        ]}
      />
    </div>
  );
}

function HistoryTab() {
  return (
    <CrudSection
      title="تاریخچه پرداخت‌های انجام‌شده ساکن" subtitle="دریافت از سرویس GET /resident/history/"
      icon={History} listOp="getresident_history" params={{ page: 1, page_size: 50 }}
      columns={[
        { key: 'title', label: 'عنوان قبض' }, { key: 'code', label: 'کد', render: (r) => <span className="ltr">{r.code}</span> },
        { key: 'amount', label: 'مبلغ پرداخت‌شده', render: (r) => moneyCell(r.amount) },
        { key: 'created_at', label: 'تاریخ ثبت', render: (r) => dateCell(r.created_at, true) },
        { key: 'status', label: 'وضعیت', render: (r) => <StatusBadge status={r.status} label={statusLabel(r.status)} /> },
      ]}
    />
  );
}
