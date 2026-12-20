import React, { useState } from 'react';
import { Wallet, PlusCircle, Send, ArrowUpRight, ArrowDownLeft, CreditCard, History, Globe, Filter, Users } from 'lucide-react';
import { PageHeader, SectionCard, StatCard, Button, Badge, StatusBadge, DetailGrid, Alert } from '../../design-system/primitives.jsx';
import { Modal } from '../../design-system/overlays.jsx';
import { useQuery, useList } from '../../contexts/DataContext.jsx';
import { Tabs, SegmentedControl, FilterToolbar } from '../../design-system/data.jsx';
import { DataTable } from '../../design-system/data.jsx';
import { FormModal, moneyCell, dateCell } from '../../components/common.jsx';
import { formatMoney, toPersianDigits } from '../../utils/format.js';
import { WALLET_TYPES, statusLabel } from '../../utils/labels.js';

export default function WalletPage() {
  const [action, setAction] = useState(null); // topup | payment | transfer | callback
  const walletQ = useQuery('getwallet', { ttl: 10000 });
  const chartQ = useQuery('getwallet_chart');
  const recipientsQ = useList('getwallet_recipients');
  const [txFilterMode, setTxFilterMode] = useState('normal'); // normal | filters
  const [filterType, setFilterType] = useState('');
  const txQ = useList('getwallet_transactions', { params: { page: 1, page_size: 50 } });
  const txFilterQ = useList('getwallet_transactions_filters', { params: { page: 1, page_size: 50 }, enabled: txFilterMode === 'filters' });
  const [detailTx, setDetailTx] = useState(null);

  const allTx = txFilterMode === 'filters' ? txFilterQ.items : txQ.items;
  const displayedTx = filterType ? allTx.filter((t) => t.transaction_type === filterType) : allTx;

  const chartItems = chartQ.data?.items || [];
  const maxVal = Math.max(10, ...chartItems.map((c) => Math.max(Number(c.income || 0), Number(c.expense || 0))));

  const closeAndRefetch = () => { setAction(null); walletQ.refetch(); txQ.refetch(); txFilterQ.refetch(); };

  return (
    <div className="stack-lg">
      <PageHeader
        title="کیف پول پارتمان"
        subtitle="مدیریت موجودی کیف پول، شارژ از طریق درگاه، پرداخت صورتحساب‌ها و انتقال وجه به همسایگان"
        icon={Wallet}
        actions={<>
          <Button variant="outline" icon={Globe} onClick={() => setAction('callback')}>بررسی Callback درگاه</Button>
          <Button variant="primary" icon={PlusCircle} onClick={() => setAction('topup')}>افزایش موجودی (شارژ کیف پول)</Button>
        </>}
      />

      <div className="layout-1-1">
        <div className="hero-banner" style={{ minHeight: 210 }}>
          <div className="hero-text">
            <span className="hero-kicker"><Wallet size={14} /> موجودی قابل استفاده</span>
            <h2 className="hero-title">{formatMoney(walletQ.data?.balance || 0)}</h2>
            <p className="hero-sub">واحد ارز: {walletQ.data?.currency === 'IRR' ? 'ریال (IRR)' : walletQ.data?.currency || 'ریال'}</p>
            <div className="hero-actions">
              <Button variant="dark" icon={CreditCard} onClick={() => setAction('payment')}>پرداخت از کیف پول</Button>
              <Button variant="white" icon={Send} onClick={() => setAction('transfer')}>انتقال به همسایه</Button>
            </div>
          </div>
        </div>

        <SectionCard title="گزارش ماهانه واریز و برداشت کیف پول" subtitle="سرویس GET /wallet/chart/" icon={History}>
          <div className="reference-bars" style={{ height: 200 }}>
            <div className="bar-y-axis"><span>{toPersianDigits(maxVal)}م</span><span>{toPersianDigits(Math.round(maxVal / 2))}م</span><span>۰</span></div>
            <div className="bars-area" style={{ '--bars-count': Math.max(chartItems.length, 1), gap: 10 }}>
              {chartItems.map((c, i) => (
                <div className="bar-col" key={i}>
                  <div className="row align-end" style={{ flex: 1, width: '100%', alignItems: 'flex-end', justifyContent: 'center', gap: 4 }}>
                    <div style={{ width: 14, height: `${Math.max(8, (Number(c.income || 0) / maxVal) * 100)}%`, background: '#14a986', borderRadius: 6 }} title={`واریز: ${c.income}`} />
                    <div style={{ width: 14, height: `${Math.max(8, (Number(c.expense || 0) / maxVal) * 100)}%`, background: '#e15364', borderRadius: 6 }} title={`برداشت: ${c.expense}`} />
                  </div>
                  <span className="bar-label">{c.label}</span>
                </div>
              ))}
            </div>
          </div>
          <div className="row gap-16 justify-center mt-8 small">
            <span className="row gap-4"><i style={{ width: 10, height: 10, background: '#14a986', borderRadius: 3, display: 'inline-block' }} /> واریز / شارژ</span>
            <span className="row gap-4"><i style={{ width: 10, height: 10, background: '#e15364', borderRadius: 3, display: 'inline-block' }} /> پرداخت / برداشت</span>
          </div>
        </SectionCard>
      </div>

      <SectionCard title="گیرنده‌های پیشنهادی برای انتقال وجه" subtitle="سرویس GET /wallet/recipients/" icon={Users}>
        <div className="row wrap gap-10">
          {(recipientsQ.items || []).map((r, i) => (
            <button key={i} type="button" className="card" style={{ padding: '10px 14px', borderRadius: 14, cursor: 'pointer' }} onClick={() => setAction({ mode: 'transfer', phone: r.target_phone || r.phone })}>
              <div className="fw-700 fs-13">{r.name}</div>
              <div className="muted small ltr">{r.phone}</div>
            </button>
          ))}
        </div>
      </SectionCard>

      <SectionCard
        title="تاریخچه تراکنش‌های کیف پول"
        subtitle="مشاهده لیست کامل یا استفاده از سرویس فیلتر (/wallet/transactions/filters/) — برای مشاهده رسید روی هر تراکنش کلیک کنید."
        icon={History}
        actions={
          <SegmentedControl
            options={[{ value: 'normal', label: 'همه تراکنش‌ها' }, { value: 'filters', label: 'از سرویس فیلترها' }]}
            value={txFilterMode} onChange={setTxFilterMode}
          />
        }
      >
        <FilterToolbar
          resultCount={displayedTx.length}
          filters={<div style={{ minWidth: 220 }}><select className="input-control" value={filterType} onChange={(e) => setFilterType(e.target.value)}><option value="">همه انواع تراکنش</option>{Object.entries(WALLET_TYPES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></div>}
        />
        <DataTable
          loading={txQ.loading || txFilterQ.loading}
          rows={displayedTx}
          onRowClick={(row) => setDetailTx(row)}
          columns={[
            { key: 'transaction_type', label: 'نوع تراکنش', render: (t) => <div className="row gap-8">{['DEPOSIT', 'TRANSFER_RECEIVED', 'REFUND'].includes(t.transaction_type) ? <ArrowDownLeft size={17} color="#14a986" /> : <ArrowUpRight size={17} color="#e15364" />}<span className="fw-600">{WALLET_TYPES[t.transaction_type] || t.transaction_type}</span></div> },
            { key: 'amount', label: 'مبلغ', render: (t) => moneyCell(t.amount) },
            { key: 'description', label: 'توضیحات' },
            { key: 'created_at', label: 'تاریخ', render: (t) => dateCell(t.created_at, true) },
            { key: 'status', label: 'وضعیت', render: (t) => <StatusBadge status={t.status} label={statusLabel(t.status)} /> },
          ]}
        />
      </SectionCard>

      <FormModal
        open={action === 'topup'} onClose={() => setAction(null)}
        title="شارژ کیف پول (پرداخت در درگاه)"
        description="سرویس POST /wallet/topups/ — در حالت آزمایشی موجودی کیف پول بلافاصله افزایش می‌یابد."
        operation="postwallet_topups"
        initialValues={{ amount: '10000000', description: 'شارژ کیف پول پارتمان' }}
        fields={[
          { name: 'amount', type: 'money', label: 'مبلغ شارژ (ریال)', required: true, full: true },
          { name: 'description', label: 'بابت شارژ', full: true },
        ]}
        valuesBodyBuilder={(v) => ({ amount: Number(String(v.amount || '0').replace(/[^\d.]/g, '')), description: v.description })}
        onSuccess={closeAndRefetch}
      />

      <FormModal
        open={action === 'payment'} onClose={() => setAction(null)}
        title="پرداخت از کیف پول"
        description="سرویس POST /wallet/payments/ — پرداخت قبض شارژ یا بدهی ساختمان از موجودی کیف پول"
        operation="postwallet_payments"
        fields={[
          { name: 'amount', type: 'money', label: 'مبلغ پرداخت (ریال)', required: true, full: true },
          { name: 'description', label: 'شرح پرداخت (مثلاً پرداخت شارژ آذر)', full: true, placeholder: 'پرداخت قبوض ساختمان' },
        ]}
        valuesBodyBuilder={(v) => ({ amount: Number(String(v.amount || '0').replace(/[^\d.]/g, '')), description: v.description || 'پرداخت از کیف پول پارتمان' })}
        onSuccess={closeAndRefetch}
      />

      <FormModal
        open={(typeof action === 'object' && action !== null) || action === 'transfer'} onClose={() => setAction(null)}
        title="انتقال وجه به کاربر دیگر"
        description="سرویس POST /wallet/transfers/ — انتقال از کیف پول شما به شماره همراه همسایه یا مدیر"
        operation="postwallet_transfers"
        initialValues={{ target_phone: (typeof action === 'object' && action?.phone) || '', amount: '1000000', description: '' }}
        fields={[
          { name: 'target_phone', type: 'phone', label: 'شماره همراه دریافت‌کننده', required: true, ltr: true },
          { name: 'amount', type: 'money', label: 'مبلغ انتقال (ریال)', required: true },
          { name: 'description', label: 'پیام یا بابت انتقال', full: true },
        ]}
        valuesBodyBuilder={(v) => ({ target_phone: v.target_phone, amount: Number(String(v.amount || '0').replace(/[^\d.]/g, '')), description: v.description || `انتقال به ${v.target_phone}` })}
        onSuccess={closeAndRefetch}
      />

      <Modal open={action === 'callback'} onClose={() => setAction(null)} title="بررسی نتیجه بازگشت از درگاه (Callback)" description="سرویس‌های GET و POST /wallet/topups/callback/ (Public — بدون نیاز به توکن)">
        {action === 'callback' && <CallbackSimulator onDone={() => { walletQ.refetch(); }} />}
      </Modal>

      <Modal open={Boolean(detailTx)} onClose={() => setDetailTx(null)} title="رسید تراکنش کیف پول" size="sm" description="دریافت از GET /wallet/transactions/{id}/">
        {detailTx && <TxDetailBox id={detailTx.id} />}
      </Modal>
    </div>
  );
}

function TxDetailBox({ id }) {
  const q = useQuery('getwallet_transactions_id', { params: { id } });
  if (q.loading) return <p className="muted small">در حال دریافت رسید...</p>;
  const t = q.data || {};
  return (
    <DetailGrid data={t} fields={[
      { key: 'id', label: 'شناسه تراکنش', full: true },
      { key: 'transaction_type', label: 'نوع تراکنش', full: true, render: (d) => WALLET_TYPES[d.transaction_type] || d.transaction_type },
      { key: 'amount', label: 'مبلغ', render: (d) => moneyCell(d.amount) },
      { key: 'status', label: 'وضعیت', render: (d) => <StatusBadge status={d.status} label={statusLabel(d.status)} /> },
      { key: 'created_at', label: 'زمان تراکنش' },
      { key: 'description', label: 'توضیحات' },
    ]} columns={1} />
  );
}

function CallbackSimulator({ onDone }) {
  const { exec } = requireClient();
  const [result, setResult] = useState(null);
  const [busy, setBusy] = useState('');
  const [amount, setAmount] = useState('1000000');
  const run = async (kind) => {
    setBusy(kind);
    try {
      const r = kind === 'get'
        ? await exec('getwallet_topups_callback')
        : await exec('postwallet_topups_callback', { body: { amount: Number(amount || 0), description: 'بررسی وضعیت تراکنش از صفحه کیف پول' } });
      setResult(r.data);
      onDone();
    } catch (e) { setResult({ error: e?.message || 'خطا در بررسی وضعیت' }); }
    finally { setBusy(''); }
  };
  return (
    <div className="stack">
      <Alert tone="info">این endpoint برای بازگشت از درگاه پرداخت (Payment Gateway Callback) در YML تعریف شده و دسترسی عمومی دارد.</Alert>
      <div className="form-field">
        <label className="field-label">مبلغ (برای متد POST)</label>
        <input className="input-control ltr-input" value={amount} onChange={(e) => setAmount(e.target.value)} />
      </div>
      <div className="row wrap gap-10">
        <Button variant="soft" loading={busy === 'get'} onClick={() => run('get')}>GET /wallet/topups/callback/</Button>
        <Button variant="dark" loading={busy === 'post'} onClick={() => run('post')}>POST /wallet/topups/callback/</Button>
      </div>
      {result && <DetailGrid data={result} />}
    </div>
  );
}

import { exec as clientExec } from '../../api/client.js';
function requireClient() { return { exec: clientExec }; }
