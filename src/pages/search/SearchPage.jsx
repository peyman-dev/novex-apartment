import React, { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Search, Building2, ReceiptText, Landmark, Wrench, ArrowLeft, Sparkles } from 'lucide-react';
import { useList } from '../../contexts/DataContext.jsx';
import { useDebounced } from '../../hooks/useDebounced.js';
import { PageHeader, SectionCard, Button, Badge, EmptyState } from '../../design-system/primitives.jsx';
import { Input } from '../../design-system/form.jsx';
import { moneyCell, dateCell } from '../../components/common.jsx';
import { toPersianDigits } from '../../utils/format.js';

export default function SearchPage() {
  const [params, setParams] = useSearchParams();
  const [q, setQ] = useState(params.get('q') || '');
  const debouncedQ = useDebounced(q, 320);
  const navigate = useNavigate();

  useEffect(() => {
    const fromUrl = params.get('q') || '';
    if (fromUrl !== q && !params.get('__typing')) setQ(fromUrl);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params.get('q')]);

  useEffect(() => {
    const trimmed = debouncedQ.trim();
    if (trimmed) setParams({ q: trimmed }, { replace: true });
  }, [debouncedQ, setParams]);

  const resQ = useList('getsearch', { params: { q: debouncedQ.trim() }, enabled: Boolean(debouncedQ.trim()) });
  const d = (debouncedQ.trim() && resQ.data && !Array.isArray(resQ.data)) ? resQ.data : {};
  const units = d.units || [];
  const bills = d.bills || [];
  const charges = d.charges || [];
  const services = d.services || [];
  const totalHits = units.length + bills.length + charges.length + services.length;

  return (
    <div className="stack-lg">
      <PageHeader
        title="جست‌وجوی سراسری در ساختمان"
        subtitle="جست‌وجو در واحدها، قبوض، شارژهای تعریف‌شده، امکانات و تیکت‌های ساختمان از طریق سرویس /search/"
        icon={Search}
      />

      <SectionCard icon={Search} title="عبارت موردنظر را وارد کنید">
        <div className="row gap-10">
          <div style={{ flex: 1 }}><Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="مثلاً نام ساکن، شماره واحد، عنوان شارژ یا نام پیمانکار..." icon={Search} autoFocus /></div>
          <Button variant="primary" onClick={() => setParams(q.trim() ? { q: q.trim() } : {}, { replace: true })}>جست‌وجو</Button>
        </div>
      </SectionCard>

      {!debouncedQ.trim() ? (
        <EmptyState icon={Sparkles} title="آماده جست‌وجو در ساختمان" description="عبارتی مانند «۱۲»، «شارژ»، «آسانسور» یا «سارا» را تایپ کنید تا نتایج بلافاصله نمایش داده شوند." />
      ) : (
        <>
          <div className="between wrap">
            <p className="muted small">{resQ.loading ? 'در حال جست‌وجو در سرویس سرور...' : `${toPersianDigits(totalHits)} مورد مرتبط برای «${debouncedQ}» یافت شد`}</p>
            {resQ.error && <Badge tone="red">خطا در دریافت نتایج — دوباره تلاش کنید</Badge>}
          </div>

          {totalHits === 0 && !resQ.loading ? (
            <EmptyState icon={Search} title="نتیجه‌ای برای این عبارت پیدا نشد" description="املای عبارت را بررسی کنید یا عبارت کوتاه‌تری را امتحان کنید." />
          ) : (
            <div className="stack-lg">
              <SectionCard title={`واحدها (${toPersianDigits(units.length)})`} icon={Building2}>
                <ResultList items={units} emptyText="واحدی با این عبارت یافت نشد" render={(u) => (
                  <button key={u.id} type="button" className="between card card-padded w-100" style={{ textAlign: 'right', cursor: 'pointer' }} onClick={() => navigate(`/units/${u.id}`)}>
                    <div><div className="fw-700">{u.title || `واحد ${u.code}`}</div><div className="muted small">{u.resident_name || 'ساکن ثبت نشده'} • {u.area_sqm || u.area || '—'} متر</div></div>
                    <ArrowLeft size={17} className="muted" />
                  </button>
                )} />
              </SectionCard>

              <div className="grid-2">
                <SectionCard title={`قبوض (${toPersianDigits(bills.length)})`} icon={ReceiptText}>
                  <ResultList items={bills} emptyText="قبضی یافت نشد" render={(b) => (
                    <div key={b.id} className="between card card-padded">
                      <div><div className="fw-700">{b.title}</div><div className="muted small">واحد: {b.unit_title || '—'}</div></div>
                      <div className="text-left">{moneyCell(b.amount)}</div>
                    </div>
                  )} />
                </SectionCard>

                <SectionCard title={`شارژها (${toPersianDigits(charges.length)})`} icon={Landmark}>
                  <ResultList items={charges} emptyText="شارژی یافت نشد" render={(c) => (
                    <button key={c.id} type="button" className="between card card-padded w-100" style={{ textAlign: 'right', cursor: 'pointer' }} onClick={() => navigate('/charges')}>
                      <div><div className="fw-700">{c.title}</div><div className="muted small">مهلت: {c.due_date || '—'}</div></div>
                      {moneyCell(c.total_amount)}
                    </button>
                  )} />
                </SectionCard>
              </div>

              <SectionCard title={`خدمات، پیمانکاران و امکانات (${toPersianDigits(services.length)})`} icon={Wrench}>
                <div className="row wrap gap-10">
                  {services.map((s, i) => (
                    <button key={s.id || i} type="button" className="card" style={{ padding: '12px 16px', borderRadius: 16, cursor: 'pointer', textAlign: 'right' }} onClick={() => navigate(s.category && s.location ? '/vendors' : '/maintenance')}>
                      <div className="fw-700 fs-13">{s.name || s.title}</div>
                      <div className="muted small">{s.category || s.description || ''}</div>
                    </button>
                  ))}
                </div>
              </SectionCard>
            </div>
          )}
        </>
      )}
    </div>
  );
}

function ResultList({ items, render, emptyText }) {
  if (!items.length) return <p className="muted small">{emptyText}</p>;
  return <div className="stack">{items.map(render)}</div>;
}
