import React from 'react';
import { BarChart3, TrendingUp, PieChart, Download, Building, Wallet } from 'lucide-react';
import { PageHeader, SectionCard, StatCard, Button, Alert } from '../../design-system/primitives.jsx';
import { DataTable, ExportButton } from '../../design-system/data.jsx';
import { useQuery } from '../../contexts/DataContext.jsx';
import { useAuth } from '../../contexts/AuthContext.jsx';
import { BarsChart, DonutChart } from '../../components/common.jsx';
import { formatMoney, toPersianDigits, compareMoney, divideMoney, multiplyMoney, sumMoney, negateMoney } from '../../utils/format.js';

export default function ReportsPage() {
  const finQ = useQuery('getreports_financial');
  const occQ = useQuery('getreports_occupancy');
  const { effectiveRole, switchContext } = useAuth();

  const fin = finQ.data || {};
  const occ = occQ.data || {};

  return (
    <div className="stack-lg">
      <PageHeader
        title="گزارش‌های جامع مالی و سکونت"
        subtitle="تحلیل درآمد و هزینه ساختمان، نرخ وصول شارژ، تراکم سکونت و فهرست کامل واحدها به تفکیک طبقه"
        icon={BarChart3}
      />

      <div className="grid-4 gap-16">
        <StatCard icon={TrendingUp} label="مجموع درآمد ثبت‌شده" value={formatMoney(fin.income_total || 0)} meta="از گزارش مالی رسمی" tone="mint" />
        <StatCard icon={Wallet} label="مجموع هزینه‌های دوره" value={formatMoney(fin.expense_total || 0)} meta="هزینه‌های ثبت‌شده در سامانه" tone="amber" />
        <StatCard icon={Wallet} label="نرخ وصول شارژ" value={`${toPersianDigits(collectionRate(fin))}٪`} meta={`وصولی: ${formatMoney(fin.collected_total || 0)}`} tone="blue" />
        <StatCard icon={Building} label="نرخ اشغال ساختمان" value={`${toPersianDigits(occ.occupancy_rate || 0)}٪`} meta={`${toPersianDigits(occ.occupied_units || 0)} واحد مسکون از ${toPersianDigits(occ.total_units || 0)} واحد`} tone="purple" />
      </div>

      <div className="grid-2">
        <SectionCard
          title="مقایسه درآمد و هزینه ماهانه"
          subtitle="سرویس GET /reports/financial/ — محور مقادیر به میلیون ریال"
          icon={BarChart3}
          actions={<ExportButton filename="financial-monthly-report.csv" rows={fin.monthly || []} columns={[{ key: 'label', label: 'ماه' }, { key: 'income', label: 'درآمد' }, { key: 'expense', label: 'هزینه' }]} />}
        >
          <BarsChart
            data={fin.monthly || []}
            suffix=""
            series={[{ key: 'income', label: 'درآمد', color: 'var(--success)' }, { key: 'expense', label: 'هزینه', color: 'var(--warning)' }]}
            axisFormatter={(v) => `${toPersianDigits(divideMoney(v, '1000000', 0))} م`}
            valueFormatter={(v) => formatMoney(v)}
            height={275}
          />
          <div className="mt-16">
            <DataTable
              rows={fin.monthly || []}
              columns={[
                { key: 'label', label: 'ماه' },
                { key: 'income', label: 'درآمد', render: (r) => moneyPlain(r.income) },
                { key: 'expense', label: 'هزینه', render: (r) => moneyPlain(r.expense) },
              ]}
            />
          </div>
        </SectionCard>

        <SectionCard
          title="سهم دسته‌های هزینه ساختمان"
          subtitle="تفکیک مصارف و بودجه ساختمان"
          icon={PieChart}
        >
          <DonutChart items={fin.items || []} centerLabel="سهم مصارف" centerValue={`${toPersianDigits((fin.items || []).length)} دسته`} />
          <div className="row justify-between wrap gap-8 mt-16">
            <ExportButton filename="financial-breakdown.csv" rows={fin.items || []} columns={[{ key: 'label', label: 'دسته' }, { key: 'value', label: 'درصد سهم' }]} />
            <ExportButton filename="occupancy-by-floor.csv" rows={occ.by_floor || []} columns={[{ key: 'label', label: 'طبقه' }, { key: 'total', label: 'کل واحدها' }, { key: 'occupied', label: 'واحدهای مستقر' }]} />
          </div>
          <div className="mt-16">
            <SectionCard title="روند اشغال در ماه‌های اخیر" subtitle="سرویس GET /reports/occupancy/" icon={Building}>
              <BarsChart data={occ.monthly || []} valueKey="value" valueName="نرخ اشغال" max={100} suffix="٪" height={220} />
            </SectionCard>
          </div>
        </SectionCard>
      </div>

      <SectionCard
        title="وضعیت سکونت به تفکیک طبقه"
        subtitle="تعداد واحدهای مستقر در مقابل کل واحدهای هر طبقه"
        icon={Building}
        actions={<ExportButton filename="occupancy-floor-detail.csv" rows={occ.by_floor || []} columns={[{ key: 'label', label: 'طبقه' }, { key: 'total', label: 'تعداد کل' }, { key: 'occupied', label: 'مستقر' }]} />}
      >
        <div className="grid-2" style={{ alignItems: 'start' }}>
          <BarsChart
            data={(occ.by_floor || []).map((f) => ({ ...f, vacant: vacantUnits(f) }))}
            suffix=""
            max={undefined}
            series={[{ key: 'occupied', label: 'واحدهای مستقر', color: 'var(--primary)' }, { key: 'vacant', label: 'واحدهای خالی', color: 'var(--warning)' }]}
            height={265}
          />
          <DataTable
            rows={occ.by_floor || []}
            columns={[
              { key: 'label', label: 'طبقه', render: (r) => <b>{r.label}</b> },
              { key: 'total', label: 'کل واحدها', render: (r) => toPersianDigits(r.total || 0) },
              { key: 'occupied', label: 'واحدهای مستقر', render: (r) => toPersianDigits(r.occupied || 0) },
                { key: 'vacant', label: 'واحدهای خالی', render: (r) => toPersianDigits(vacantUnits(r)) },
            ]}
          />
        </div>
      </SectionCard>
    </div>
  );
}

function collectionRate(fin) {
  try {
    return compareMoney(fin.total_charge || 0, 0) > 0
      ? divideMoney(multiplyMoney(fin.collected_total || 0, '100'), fin.total_charge, 0)
      : '0';
  } catch {
    return '0';
  }
}

function vacantUnits(row) {
  try {
    const vacant = sumMoney([row.total || 0, negateMoney(row.occupied || 0)]);
    return compareMoney(vacant, 0) > 0 ? vacant : '0';
  } catch {
    return '0';
  }
}

function moneyPlain(v) { return <span className="fw-700">{formatMoney(v || 0)}</span>; }
