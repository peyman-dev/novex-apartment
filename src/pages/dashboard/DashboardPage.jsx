import React, { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Building2, Users, Wallet, Wrench, CreditCard, ArrowLeft, Sparkles, Plus,
  ReceiptText, BellRing, CheckCircle2, FileWarning, ShieldCheck, HandCoins, Landmark, Vote, BarChart3,
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext.jsx';
import { useList, useQuery } from '../../contexts/DataContext.jsx';
import { SectionCard, StatCard, Button, Badge, StatusBadge, ProgressBar, SkeletonCards, Alert } from '../../design-system/primitives.jsx';
import { DataTable, Tabs } from '../../design-system/data.jsx';
import { BuildingArt } from '../../assets/BuildingArt.jsx';
import { BarsChart, DonutChart, moneyCell, dateCell } from '../../components/common.jsx';
import { formatMoney, formatNumber, sumMoney, divideMoney, multiplyMoney, compareMoney, toPersianDigits, timeAgo, itemTitle, toJalali, JALALI_MONTHS } from '../../utils/format.js';
import { roleLabel, statusLabel } from '../../utils/labels.js';
import { valueLabel } from '../../utils/options.js';

export default function DashboardPage() {
  const { effectiveRole, activeContext, user, contexts, switchContext } = useAuth();
  if (effectiveRole === 'resident') return <ResidentDashboard />;
  if (effectiveRole === 'owner') return <OwnerDashboard />;
  return <ManagerDashboard isPlatform={effectiveRole === 'super_admin'} />;
}

function useHero(activeContext, user) {
  const name = user?.first_name || '';
  const ctxTitle = activeContext?.title || 'مجتمع مسکونی پارتمان';
  return { name, ctxTitle };
}

function percentOf(part, total, precision = 0) {
  try {
    return compareMoney(total, 0) > 0
      ? divideMoney(multiplyMoney(part, '100'), total, precision)
      : '0';
  } catch {
    return '0';
  }
}

function ManagerDashboard({ isPlatform }) {
  const { activeContext, effectiveRole, user, switchContext } = useAuth();
  const navigate = useNavigate();
  const aptId = activeContext?.apartment_id;
  const { name, ctxTitle } = useHero(activeContext, user);

  const dashQ = useQuery('getapartments_apartment_id_dashboard', { params: { apartment_id: aptId }, enabled: Boolean(aptId), ttl: 20000 });
  const feedQ = useList('getmanager_dashboard', { params: { page: 1, limit: 10 } });
  const billsQ = useList('getbills', { params: { page: 1, page_size: 6, limit: 6 } });
  const platformBillsQ = useList('getbills', { params: { page: 1, page_size: 200, limit: 200 }, enabled: isPlatform });
  const adminQ = useQuery('getadmin_overview', { enabled: isPlatform && effectiveRole === 'super_admin', ttl: 20000 });
  const ticketsQ = useList('getmaintenance_tickets', { params: { page: 1, limit: 100 } });
  const tenantsSummary = useList('getmanager_units_summary', { params: { page: 1, limit: isPlatform ? 100 : 1 } });

  const baseMetrics = dashQ.data && typeof dashQ.data === 'object' ? dashQ.data : {};
  const platformUnits = tenantsSummary.items;
  const platformBills = platformBillsQ.items;
  const platformPaidBills = platformBills.filter((bill) => bill.status === 'paid');
  const platformCollected = sumMoney(platformPaidBills.map((bill) => bill.amount ?? bill.total_amount ?? 0));
  const platformTotalCharge = sumMoney(platformBills.map((bill) => bill.amount ?? bill.total_amount ?? 0));
  const platformOccupied = platformUnits.filter((unit) => unit.status !== 'vacant' && unit.status !== 'inactive').length;
  const platformTicketsOpen = ticketsQ.items.filter((ticket) => ['open', 'in_progress', 'waiting'].includes(ticket.status)).length;
  const platformMetrics = isPlatform && platformBillsQ.data && tenantsSummary.data && ticketsQ.data ? {
    total_units: platformUnits.length || tenantsSummary.count || 0,
    occupied_units: platformOccupied,
    occupied: platformOccupied,
    vacant_units: Math.max(0, (platformUnits.length || tenantsSummary.count || 0) - platformOccupied),
    collected_amount: platformCollected,
    rent_collected: platformCollected,
    total_charge: platformTotalCharge,
    collection_rate: percentOf(platformCollected, platformTotalCharge),
    total_bills_count: platformBills.length || billsQ.count || 0,
    collected_count: platformPaidBills.length,
    maintenance_open: platformTicketsOpen,
    maint_request: ticketsQ.items.length,
  } : null;
  const m = platformMetrics ? { ...baseMetrics, ...platformMetrics } : baseMetrics;
  const unpaidBills = billsQ.items.filter((b) => b.status !== 'paid');
  const unpaidCount = m.total_bills_count !== undefined && m.collected_count !== undefined
    ? Math.max(0, Number(m.total_bills_count) - Number(m.collected_count))
    : unpaidBills.length;
  const chartData = Array.isArray(m.monthly_occupancy) ? m.monthly_occupancy : [];
  const recentItems = useMemo(() => {
    if (Array.isArray(m.recent_activity) && m.recent_activity.length) return m.recent_activity;
    return feedQ.items;
  }, [m.recent_activity, feedQ.items]);

  const occupied = Number(m.occupied_units ?? m.occupied ?? 0);
  const vacant = Number(m.vacant_units ?? 0);
  const occupancyTotal = sumMoney([occupied, vacant]);
  const occupancyRate = percentOf(occupied, occupancyTotal);
  const collectedAmount = m.collected_amount ?? m.rent_collected ?? 0;
  const collectionRate = m.collection_rate ?? percentOf(collectedAmount, m.total_charge || 0);

  return (
    <div className="stack-lg">
      <div className="hero-banner">
        <div className="hero-text">
          <span className="hero-kicker"><Sparkles size={14} /> {activeContext?.title ? ctxTitle : 'داشبورد مدیریتی'} • {roleLabel(effectiveRole)}</span>
          <h1 className="hero-title">سلام {name}، ساختمانتان زیر نظر شماست!</h1>
          <p className="hero-sub">خلاصهٔ لحظه‌ای واحدها، پرداخت‌های شارژ، درخواست‌های تعمیرات و فعالیت‌های اخیر ساختمان را یکجا ببینید و مدیریت کنید.</p>
          <div className="hero-actions">
            <Button variant="dark" icon={Plus} onClick={() => navigate('/maintenance?create=1')}>ثبت درخواست خدمات</Button>
            <Button variant="white" icon={Wallet} onClick={() => navigate('/charges')}>مدیریت شارژ</Button>
            {isPlatform && (
              <Button variant="white" icon={ShieldCheck} onClick={() => navigate('/admin')}>پنل مدیر کل پلتفرم</Button>
            )}
          </div>
        </div>
        <div className="hero-art"><BuildingArt monochrome /></div>
      </div>

      {isPlatform && (
        <div className="grid-4 gap-16">
          <StatCard icon={ShieldCheck} label="کاربران کل پلتفرم" value={formatNumber(adminQ.data?.total_users)} meta={`${toPersianDigits(adminQ.data?.active_users || 0)} کاربر فعال`} tone="blue" onClick={() => navigate('/admin')} />
          <StatCard icon={Building2} label="ساختمان‌های ثبت‌شده" value={formatNumber(adminQ.data?.total_apartments)} meta={`${formatNumber(adminQ.data?.active_managers)} مدیر فعال`} tone="mint" onClick={() => navigate('/admin')} />
          <StatCard icon={Users} label="مجموع واحدها در سامانه" value={formatNumber(adminQ.data?.total_units)} meta="دریافت‌شده از سرویس Admin" tone="purple" />
          <StatCard icon={BarChart3} label="کاربران جدید این ماه" value={formatNumber(adminQ.data?.new_this_month)} meta="رشد پوشش ماه جاری" tone="amber" onClick={() => navigate('/admin')} />
        </div>
      )}

      <div className="grid-4 gap-16">
        <StatCard icon={Building2} label="کل واحدها" value={toPersianDigits(m.total_units || m.units || tenantsSummary.count || 0)} meta={`${toPersianDigits(occupied)} واحد مستقر`} tone="blue" onClick={() => navigate('/units')} />
        <StatCard icon={Wallet} label="وصولی شارژ" value={formatMoney(collectedAmount)} meta={`نرخ وصول ${toPersianDigits(collectionRate)}٪`} tone="mint" onClick={() => navigate('/bills')} />
        <StatCard icon={FileWarning} label="قبوض پرداخت‌نشده" value={toPersianDigits(unpaidCount)} meta={`از ${toPersianDigits(m.total_bills_count || billsQ.count || 0)} صورتحساب ثبت‌شده`} tone="amber" onClick={() => navigate('/bills')} />
        <StatCard icon={Wrench} label="درخواست‌های باز تعمیرات" value={toPersianDigits(m.maintenance_open ?? ticketsQ.items.filter((t) => t.status === 'open').length)} meta={`${toPersianDigits(ticketsQ.items.length || m.maint_request || 0)} درخواست کل`} tone="purple" onClick={() => navigate('/maintenance')} />
      </div>

      <div className="layout-2-1">
        <SectionCard
          title="نرخ اشغال و پایداری واحدها در ماه‌های اخیر"
          subtitle="گزارش فعالیت اشغال واحدها به تفکیک ماه شمسی — متناسب با داده‌های ساختمان فعال"
          icon={BarChart3}
          actions={<Badge tone="blue">داده زنده از سرور</Badge>}
        >
          {dashQ.loading && !dashQ.data ? <SkeletonCards count={1} height={240} /> : <BarsChart data={chartData} valueKey="value" valueName="نرخ اشغال" max={100} suffix="٪" height={275} />}
        </SectionCard>

        <SectionCard title="وضعیت تسهیم واحدها" subtitle="پر / خالی در ساختمان فعلی" icon={Building2}>
          <DonutChart
            centerValue={`${toPersianDigits(occupancyRate)}٪`}
            centerLabel="نرخ اشغال"
            items={[
              { label: 'واحدهای مستقر', value: occupied || 0, color: 'var(--primary)' },
              { label: 'واحدهای خالی', value: vacant || 0, color: 'var(--success)' },
            ]}
          />
          <div className="mt-12 stack">
            <ProgressBar label="اشغال ساختمان" value={occupied} max={Math.max(occupied + vacant, 1)} showValue />
          </div>
        </SectionCard>
      </div>

      <div className="layout-1-1">
        <SectionCard
          title="آخرین فعالیت‌های ساختمان"
          subtitle="همراهی با داده‌های سرویس مدیریتی و ساختمان"
          icon={BellRing}
          actions={<Button variant="ghost" size="sm" icon={ArrowLeft} iconPosition="end" onClick={() => navigate('/notifications')}>همه اعلان‌ها</Button>}
        >
          <div className="activity-list">
            {recentItems.slice(0, 6).map((it, i) => (
              <div className="activity-item" key={it.id || i}>
                <span className="activity-icon">{it.type === 'payment' || it.amount ? <CreditCard size={18} /> : it.item_kind === 'bulletin' || it.kind === 'bulletin' ? <BellRing size={18} /> : <Wrench size={18} />}</span>
                <div className="activity-copy">
                  <div className="activity-title">{itemTitle(it, it.description || 'فعالیت ساختمان')}</div>
                  <div className="activity-time">{timeAgo(it.created_at || it.happened_on)} {it.amount ? `• ${formatMoney(it.amount)}` : ''}</div>
                </div>
                {it.status && <StatusBadge status={it.status} label={valueLabel(it.status)} />}
              </div>
            ))}
            {!recentItems.length && <p className="muted small text-center">فعالیتی در فهرست ثبت نشده است.</p>}
          </div>
        </SectionCard>

        <SectionCard
          title="آخرین قبوض صادرشده"
          subtitle="دسترسی سریع به صورتحساب‌های اخیر"
          icon={ReceiptText}
          actions={<Button variant="ghost" size="sm" icon={ArrowLeft} iconPosition="end" onClick={() => navigate('/bills')}>مشاهده همه قبوض</Button>}
        >
          <DataTable
            columns={[
              { key: 'title', label: 'عنوان قبض', render: (r) => <div><div className="fw-700 fs-13">{r.title}</div><div className="muted small">{r.unit_title || 'واحد'} • <span className="ltr">{r.code}</span></div></div> },
              { key: 'amount', label: 'مبلغ', render: (r) => moneyCell(r.amount || r.total_amount) },
              { key: 'status', label: 'وضعیت', render: (r) => <StatusBadge status={r.status} label={statusLabel(r.status)} /> },
            ]}
            rows={billsQ.items.slice(0, 5)}
            loading={billsQ.loading}
          />
        </SectionCard>
      </div>

      {effectiveRole !== 'super_admin' && (
        <Alert tone="info" action={<Button size="sm" variant="soft" onClick={async () => { await switchContext('super_admin'); navigate('/admin'); }}>ورود به حساب مدیر کل</Button>}>
          برای بررسی مدیریت کل پلتفرم (ساختمان‌های سراسر کشور و مدیریت مدیران کل)، می‌توانید در محیط آزمایشی به حساب <b>مدیر کل سامانه</b> سوئیچ کنید.
        </Alert>
      )}
    </div>
  );
}

function OwnerDashboard() {
  const { activeContext, user, contexts } = useAuth();
  const navigate = useNavigate();
  const { name, ctxTitle } = useHero(activeContext, user);
  const dashQ = useList('getowner_dashboard', { params: { page: 1, limit: 50 } });
  const unitsQ = useList('getowner_units', { params: { page: 1, limit: 50 } });
  const billsQ = useList('getowner_bills', { params: { page: 1, limit: 50 } });
  const reportQ = useList('getowner_reports_residents', { params: { page: 1, limit: 50 } });

  const allBills = billsQ.items.length ? billsQ.items : dashQ.items;
  const unpaid = allBills.filter((b) => b.status !== 'paid');
  const debt = sumMoney(unpaid.map((b) => b.amount || b.total_amount || 0));
  const paidAmount = sumMoney(allBills.filter((b) => b.status === 'paid').map((b) => b.amount || b.total_amount || 0));

  return (
    <div className="stack-lg">
      <div className="hero-banner">
        <div className="hero-text">
          <span className="hero-kicker"><HandCoins size={14} /> پنل مالک • {ctxTitle}</span>
          <h1 className="hero-title">خوش آمدید جناب/سرکار {name} عزیز</h1>
          <p className="hero-sub">مدیریت واحدهای ملک، پیگیری ساکنین، مشاهده بدهی و پرداخت شارژ واحدهای تحت مالکیت شما.</p>
          <div className="hero-actions">
            <Button variant="dark" icon={CreditCard} onClick={() => navigate('/settlements')}>ثبت پرداخت شارژ</Button>
            <Button variant="white" icon={Users} onClick={() => navigate('/owner')}>مدیریت ساکنین من</Button>
          </div>
        </div>
        <div className="hero-art"><BuildingArt monochrome /></div>
      </div>

      <div className="grid-4 gap-16">
        <StatCard icon={Building2} label="واحدهای من" value={formatNumber(unitsQ.count || unitsQ.items.length)} meta={`${toPersianDigits(unitsQ.items.filter((u) => u.status !== 'vacant').length)} دارای ساکن`} tone="blue" onClick={() => navigate('/owner')} />
        <StatCard icon={ReceiptText} label="قبوض پرداخت‌نشده" value={toPersianDigits(unpaid.length)} meta="نیازمند پرداخت یا پیگیری" tone="amber" onClick={() => navigate('/bills')} />
        <StatCard icon={Wallet} label="مجموع بدهی باز" value={formatMoney(debt)} meta="مبالغ قبوض تسویه‌نشده" tone="purple" />
        <StatCard icon={CheckCircle2} label="پرداخت‌های انجام‌شده" value={formatMoney(paidAmount)} meta="صورتحساب‌های تسویه‌شده" tone="mint" onClick={() => navigate('/bills?tab=history')} />
      </div>

      <div className="layout-2-1">
        <SectionCard title="صورتحساب‌های واحدهای من" subtitle="دریافت‌شده از سرویس مالک (/owner/bills و /owner/dashboard)" icon={ReceiptText} actions={<Button variant="soft" size="sm" onClick={() => navigate('/bills')}>همه قبوض</Button>}>
          <DataTable
            loading={billsQ.loading || dashQ.loading}
            rows={allBills.slice(0, 8)}
            columns={[
              { key: 'title', label: 'صورتحساب', render: (r) => <div><div className="fw-700">{r.title}</div><div className="muted small">{r.unit_title || 'واحد'}</div></div> },
              { key: 'due_date', label: 'مهلت پرداخت', render: (r) => dateCell(r.due_date) },
              { key: 'amount', label: 'مبلغ', render: (r) => moneyCell(r.amount || r.total_amount) },
              { key: 'status', label: 'وضعیت', render: (r) => <StatusBadge status={r.status} label={statusLabel(r.status)} /> },
            ]}
          />
        </SectionCard>
        <SectionCard title="بدهی به تفکیک واحد" subtitle="گزارش ساکنین و بدهی (/owner/reports/residents)" icon={BarChart3}>
          {reportQ.items.length ? (
            <div className="stack">
              {reportQ.items.slice(0, 6).map((u) => (
                <div key={u.id} className="p-12 card-flat" style={{ background: 'var(--surface-soft)', borderRadius: 14, padding: 12 }}>
                  <div className="between"><strong className="fs-13">{u.unit_title || u.title}</strong><span className="primary-text fw-700">{formatMoney(u.debt || 0)}</span></div>
                  <div className="muted small mt-4">{u.resident_name || 'بدون ساکن'} {u.owner_phone ? `• مالک: ${u.owner_phone}` : ''}</div>
                </div>
              ))}
            </div>
          ) : <p className="muted small text-center">اطلاعات بدهی‌ای در دسترس نیست.</p>}
        </SectionCard>
      </div>
    </div>
  );
}

function ResidentDashboard() {
  const { activeContext, user } = useAuth();
  const navigate = useNavigate();
  const { name } = useHero(activeContext, user);
  const dashQ = useList('getresident_dashboard');
  const billsQ = useList('getresident_bills');
  const historyQ = useList('getresident_history');
  const walletQ = useQuery('getwallet');
  const ticketsQ = useList('getmaintenance_tickets', { params: { page: 1, limit: 20 } });
  const pollsQ = useList('getpolls', { params: { page: 1, page_size: 10 } });

  const unpaid = billsQ.items.filter((b) => b.status !== 'paid');
  const debt = sumMoney(unpaid.map((b) => b.amount || b.total_amount || 0));
  const monthly = useMemo(() => {
    const buckets = new Map();
    const touch = (dInput) => {
      const j = toJalali(dInput ? new Date(dInput) : new Date());
      if (!j) return null;
      const k = j.jy * 100 + j.jm;
      if (!buckets.has(k)) buckets.set(k, { label: JALALI_MONTHS[j.jm - 1] || `${j.jm}`, billed: '0', paid: '0' });
      return buckets.get(k);
    };
    for (const b of billsQ.items) {
      const row = touch(b.due_date || b.created_at);
      if (row) row.billed = sumMoney([row.billed, b.amount || b.total_amount || 0]);
    }
    for (const h of historyQ.items) {
      const row = touch(h.paid_at || h.paid_date || h.updated_at || h.due_date || h.created_at);
      if (row) row.paid = sumMoney([row.paid, h.amount || h.total_amount || 0]);
    }
    return [...buckets.entries()].sort((a, b) => a[0] - b[0]).slice(-6).map(([, v]) => v);
  }, [billsQ.items, historyQ.items]);

  return (
    <div className="stack-lg">
      <div className="hero-banner">
        <div className="hero-text">
          <span className="hero-kicker"><HomeIcon /> {activeContext?.unit_title || 'واحد من'} • {activeContext?.title || 'ساختمان پارتمان'}</span>
          <h1 className="hero-title">سلام {name}، خانهٔ امن خودتان را سامان بدهید!</h1>
          <p className="hero-sub">پیگیری قبض شارژ، پرداخت آنلاین، رزرو امکانات رفاهی، ثبت درخواست تعمیرات و شرکت در نظرسنجی‌های ساختمان.</p>
          <div className="hero-actions">
            <Button variant="dark" icon={CreditCard} onClick={() => navigate('/bills?tab=my-bills')}>پرداخت قبض</Button>
            <Button variant="white" icon={Wrench} onClick={() => navigate('/maintenance?create=1')}>ثبت درخواست تعمیر</Button>
            <Button variant="white" icon={Vote} onClick={() => navigate('/polls')}>نظرسنجی‌ها</Button>
          </div>
        </div>
        <div className="hero-art"><BuildingArt monochrome /></div>
      </div>

      <div className="grid-4 gap-16">
        <StatCard icon={ReceiptText} label="قبوض پرداخت‌نشده" value={toPersianDigits(unpaid.length)} meta="صورتحساب‌های باز شارژ" tone="amber" onClick={() => navigate('/bills')} />
        <StatCard icon={Wallet} label="مبلغ قابل پرداخت" value={formatMoney(debt)} meta="مجموع قبوض سررسید و آتی" tone="purple" onClick={() => navigate('/wallet')} />
        <StatCard icon={Landmark} label="موجودی کیف پول" value={formatMoney(walletQ.data?.balance || 0)} meta={walletQ.data?.currency === 'IRR' ? 'ریال ایران' : walletQ.data?.currency} tone="mint" onClick={() => navigate('/wallet')} />
        <StatCard icon={Wrench} label="درخواست‌های تعمیر من" value={toPersianDigits(ticketsQ.items.length)} meta={`${toPersianDigits(ticketsQ.items.filter((t) => t.status !== 'resolved' && t.status !== 'closed').length)} درخواست باز`} tone="blue" onClick={() => navigate('/maintenance')} />
      </div>

      <div className="layout-2-1">
        <SectionCard title="روند پرداخت‌های ماهانه واحد" subtitle="مقایسه مبلغ قبوض و مبالغ پرداخت‌شده بر اساس تاریخچه واقعی ماهانه (ریال)" icon={BarChart3} actions={<Button variant="soft" size="sm" onClick={() => navigate('/resident/history')}>تاریخچه کامل</Button>}>
          <BarsChart
            data={monthly}
            suffix=""
            series={[{ key: 'paid', label: 'پرداخت‌شده', color: 'var(--success)' }, { key: 'billed', label: 'مبلغ قبوض', color: 'var(--primary)' }]}
            axisFormatter={(v) => `${toPersianDigits(divideMoney(v, '1000000', 1).replace(/\.0$/, ''))} م`}
            valueFormatter={(v) => formatMoney(v)}
          />
        </SectionCard>
        <SectionCard title="آخرین قبض‌ها و اعلان‌ها" subtitle="سرویس داشبورد ساکن" icon={BellRing}>
          <div className="activity-list">
            {(dashQ.items.length ? dashQ.items : billsQ.items).slice(0, 4).map((b) => (
              <div className="activity-item" key={b.id} style={{ cursor: 'pointer' }} onClick={() => navigate('/bills')}>
                <span className="activity-icon"><ReceiptText size={18} /></span>
                <div className="activity-copy">
                  <div className="activity-title">{b.title}</div>
                  <div className="activity-time">{formatMoney(b.amount)} • مهلت {b.due_date}</div>
                </div>
                <StatusBadge status={b.status} label={statusLabel(b.status)} />
              </div>
            ))}
          </div>
        </SectionCard>
      </div>

      <SectionCard title="نظرسنجی‌های در حال انجام ساختمان" subtitle="رأی خود را برای تصمیمات مشترک ثبت کنید" icon={Vote} actions={<Button variant="soft" size="sm" onClick={() => navigate('/polls')}>همه نظرسنجی‌ها ({formatNumber(pollsQ.count)})</Button>}>
        <div className="grid-3">
          {pollsQ.items.slice(0, 3).map((p) => (
            <div className="card card-padded card-hover" key={p.id} onClick={() => navigate('/polls')} style={{ cursor: 'pointer' }}>
              <Badge tone={p.status === 'active' ? 'mint' : 'gray'}>{p.status === 'active' ? 'در حال برگزاری' : statusLabel(p.status)}</Badge>
              <h4 className="mt-8 fw-700">{p.title}</h4>
              <p className="muted small mt-4">{p.remaining_time_text || p.deadline_jalali}</p>
            </div>
          ))}
        </div>
      </SectionCard>
    </div>
  );
}

function HomeIcon() {
  return <Building2 size={14} />;
}
