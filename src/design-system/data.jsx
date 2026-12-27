import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight, ChevronLeft, ChevronDown, ArrowUpDown, Download, RotateCcw, Search } from 'lucide-react';
import { cx, EmptyState, ErrorState, Skeleton, Badge, StatusBadge } from './primitives.jsx';
import { toArray, paginationInfo, formatNumber, formatMoney, formatDate, formatDateTime, toPersianDigits } from '../utils/format.js';
import { fieldLabel, statusLabel } from '../utils/labels.js';

export function Tabs({ items = [], value, active, onChange, className, variant = 'line' }) {
  const selected = value ?? active ?? items[0]?.id;
  return (
    <div className={cx('tabs', `tabs-${variant}`, className)} role="tablist" onKeyDown={(event) => {
      if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
      event.preventDefault();
      const tabs = [...event.currentTarget.querySelectorAll('[role="tab"]:not(:disabled)')];
      if (!tabs.length) return;
      const current = tabs.indexOf(document.activeElement);
      const rtl = document.documentElement.dir === 'rtl';
      const start = current < 0 ? 0 : current;
      let next = start;
      if (event.key === 'Home') next = 0;
      else if (event.key === 'End') next = tabs.length - 1;
      else next = (start + (event.key === 'ArrowRight' ? (rtl ? -1 : 1) : (rtl ? 1 : -1)) + tabs.length) % tabs.length;
      tabs[next]?.focus();
      tabs[next]?.click();
    }}>
      {items.map((item) => {
        const Icon = item.icon;
        const isActive = selected === item.id || String(selected) === String(item.id);
        return (
          <button type="button" role="tab" aria-selected={isActive} tabIndex={isActive ? 0 : -1} key={item.id} className={cx('tab-btn', isActive && 'active')} onClick={() => onChange?.(item.id)}>
            {Icon && <Icon size={16} />}<span>{item.label}</span>{item.count !== undefined && item.count !== null && <span className="tab-count">{formatNumber(item.count)}</span>}
          </button>
        );
      })}
    </div>
  );
}

export function SegmentedControl({ options = [], value, onChange, className }) {
  return (
    <div className={cx('segmented', className)} role="group">
      {options.map((o) => <button type="button" key={o.value ?? o.id} aria-pressed={(o.value ?? o.id) === value} className={cx((o.value ?? o.id) === value && 'active')} onClick={() => onChange?.(o.value ?? o.id)}>{o.label}</button>)}
    </div>
  );
}

export function FilterChips({ items = [], value, onChange, className }) {
  return (
    <div className={cx('filter-chips', className)}>
      {items.map((item) => {
        const v = typeof item === 'string' ? item : item.value ?? item.id;
        const label = typeof item === 'string' ? item : item.label ?? item.title;
        return <button type="button" key={v} aria-pressed={value === v} className={cx('filter-chip', value === v && 'active')} onClick={() => onChange?.(v)}>{label}{typeof item === 'object' && item.count !== undefined && <small>{formatNumber(item.count)}</small>}</button>;
      })}
    </div>
  );
}

export function Breadcrumbs({ items = [] }) {
  if (!items.length) return null;
  return (
    <nav className="breadcrumbs" aria-label="مسیر صفحه">
      {items.map((it, i) => <React.Fragment key={`${it.label}-${i}`}>{i > 0 && <ChevronLeft size={13} className="crumb-sep" />}{it.to ? <Link to={it.to}>{it.label}</Link> : <span className={i === items.length - 1 ? 'current' : ''}>{it.label}</span>}</React.Fragment>)}
    </nav>
  );
}

export function Pagination({ data, page, pages, count, limit, onChange, compact = false }) {
  const info = data ? paginationInfo(data) : { page: Number(page || 1), pages: Number(pages || 1), count: count ?? 0, limit: limit || 20 };
  const curPage = Number(page ?? info.page ?? 1);
  const totalPages = Math.max(1, Number(pages ?? info.pages ?? 1));
  const total = Number(count ?? info.count ?? 0);
  if (totalPages <= 1 && total <= info.limit) {
    return total > 0 ? <div className="pagination pagination-single">نمایش {formatNumber(total)} رکورد</div> : null;
  }
  const go = (p) => { if (p >= 1 && p <= totalPages && p !== curPage) onChange?.(p); };
  const nums = [];
  for (let p = Math.max(1, curPage - 1); p <= Math.min(totalPages, curPage + 1); p += 1) nums.push(p);
  return (
    <nav className={cx('pagination', compact && 'pagination-compact')} aria-label="صفحه‌بندی">
      <span className="pagination-info">مجموع {formatNumber(total)} رکورد</span>
      <div className="pagination-buttons">
        <button type="button" className="page-btn" disabled={curPage <= 1} onClick={() => go(curPage - 1)} aria-label="صفحه قبل"><ChevronRight size={17} /></button>
        {nums[0] > 1 && <span className="page-ellipsis">…</span>}
        {nums.map((n) => <button type="button" key={n} aria-current={n === curPage ? 'page' : undefined} className={cx('page-btn', n === curPage && 'active')} onClick={() => go(n)}>{formatNumber(n)}</button>)}
        {nums[nums.length - 1] < totalPages && <span className="page-ellipsis">…</span>}
        <button type="button" className="page-btn" disabled={curPage >= totalPages} onClick={() => go(curPage + 1)} aria-label="صفحه بعد"><ChevronLeft size={17} /></button>
      </div>
    </nav>
  );
}

export function autoCell(value, field = '') {
  if (value === null || value === undefined || value === '') return <span className="muted">—</span>;
  if (typeof value === 'boolean') return value ? <Badge tone="mint">بله</Badge> : <Badge tone="gray">خیر</Badge>;
  if (typeof value === 'object') {
    if (Array.isArray(value)) return `${formatNumber(value.length)} مورد`;
    return value.name || value.title || value.full_name || value.option || JSON.stringify(value).slice(0, 50);
  }
  if (/status/.test(field)) return <StatusBadge status={value} />;
  if (field === 'role') return statusLabel(value) || value;
  if (/^(_|\b)/.test('') && false) return value;
  return String(value);
}

export function DataTable({ columns = [], rows = [], data, loading = false, error = null, onRetry, rowKey, onRowClick, emptyTitle, emptyDescription, emptyAction, mobileCard, sortable = false, className, footer }) {
  const source = useMemo(() => data !== undefined ? toArray(data) : (Array.isArray(rows) ? rows : toArray(rows)), [data, rows]);
  const [sort, setSort] = useState({ key: null, dir: 1 });
  const sorted = useMemo(() => {
    if (!sortable || !sort.key) return source;
    const col = columns.find((c) => c.key === sort.key);
    return [...source].sort((a, b) => {
      const av = col?.sortValue ? col.sortValue(a) : a[sort.key];
      const bv = col?.sortValue ? col.sortValue(b) : b[sort.key];
      if (av === bv) return 0;
      if (av === undefined || av === null) return 1;
      if (bv === undefined || bv === null) return -1;
      return (typeof av === 'number' && typeof bv === 'number' ? av - bv : String(av).localeCompare(String(bv), 'fa')) * sort.dir;
    });
  }, [source, sort, sortable, columns]);

  if (loading) {
    return <div className="table-wrap" role="status" aria-label="در حال بارگذاری اطلاعات"><div className="skeleton-table">{Array.from({ length: 6 }, (_, i) => <div className="skeleton-row" key={i}><Skeleton width={40} height={40} radius={12} /><Skeleton width={`${42 + (i % 3) * 15}%`} height={14} /><Skeleton width={90} height={26} radius={20} /></div>)}</div></div>;
  }
  if (error) return <ErrorState error={error} onRetry={onRetry} compact />;
  if (!source.length) return <EmptyState title={emptyTitle || 'رکوردی ثبت نشده است'} description={emptyDescription || 'با ثبت اولین مورد، اطلاعات این بخش به‌صورت خودکار به‌روزرسانی می‌شود.'} action={emptyAction} />;

  const getKey = (row, i) => rowKey ? (typeof rowKey === 'function' ? rowKey(row, i) : row[rowKey]) : (row.id ?? row.unit_id ?? i);
  const rowKeyDown = (row) => (event) => {
    if (event.target !== event.currentTarget) return;
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      onRowClick?.(row);
    }
  };
  const clickableProps = (row) => onRowClick ? { tabIndex: 0, onKeyDown: rowKeyDown(row) } : {};
  const cellOf = (col, row, i) => {
    if (col.render) return col.render(row, i);
    const v = col.key.includes('.') ? col.key.split('.').reduce((o, k) => o?.[k], row) : row[col.key];
    return autoCell(v, col.key);
  };

  return (
    <div className={cx('data-table-host', className)}>
      <div className="table-wrap desktop-table">
        <table className="data-table">
          <thead>
            <tr>
              {columns.map((col, ci) => (
                <th key={col.key || ci} aria-sort={sortable && sort.key === col.key ? (sort.dir === 1 ? 'ascending' : 'descending') : undefined} style={{ width: col.width, textAlign: col.align || 'start' }}>
                  {sortable && col.key && col.key !== '__actions' && col.sortable !== false ? (
                    <button type="button" className="th-sort" onClick={() => setSort((s) => ({ key: col.key, dir: s.key === col.key ? -s.dir : 1 }))}>{col.label}<ArrowUpDown size={13} /></button>
                  ) : col.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {sorted.map((row, i) => (
              <tr key={getKey(row, i)} className={onRowClick ? 'clickable-row' : ''} onClick={onRowClick ? () => onRowClick(row) : undefined} {...clickableProps(row)}>
                {columns.map((col, ci) => <td key={col.key || ci} style={{ textAlign: col.align || 'start' }} className={col.className}>{cellOf(col, row, i)}</td>)}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="mobile-cards">
        {sorted.map((row, i) => {
          if (mobileCard) return <div key={getKey(row, i)} className={cx('m-card-wrap', onRowClick && 'clickable-card')} onClick={onRowClick ? () => onRowClick(row) : undefined} {...(onRowClick ? { role: 'button', tabIndex: 0, onKeyDown: rowKeyDown(row) } : {})}>{mobileCard(row, i)}</div>;
          const mainCol = columns[0] || { label: 'مورد', key: 'id' };
          return (
            <div key={getKey(row, i)} className={cx('m-record-card', onRowClick && 'clickable-card')} onClick={onRowClick ? () => onRowClick(row) : undefined} {...(onRowClick ? { role: 'button', tabIndex: 0, onKeyDown: rowKeyDown(row) } : {})}>
              <div className="m-record-head">
                <span className="m-record-title">{cellOf(mainCol, row, i)}</span>
                {columns.length > 1 && <span className="m-record-chevron"><ChevronLeft size={17} /></span>}
              </div>
              <div className="m-record-fields">
                {columns.slice(1).filter((c) => !c.hideMobile).map((col, ci) => (
                  <div className={cx('m-record-field', col.key === '__actions' && 'm-record-actions-field')} key={col.key || ci}><span>{col.label}</span><strong>{cellOf(col, row, i)}</strong></div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
      {footer}
    </div>
  );
}

export function FilterToolbar({ search, onSearch, placeholder = 'جست‌وجو در نام، شماره یا وضعیت...', filters, children, actions, resultCount }) {
  return (
    <div className="filter-toolbar">
      <div className="filter-toolbar-main">
        {onSearch && (
          <div className="filter-search">
            <Search size={16} />
            <input value={search ?? ''} onChange={(e) => onSearch(e.target.value)} placeholder={placeholder} aria-label={placeholder} />
            {search && <button type="button" className="link-btn" onClick={() => onSearch('')}>پاک‌کردن</button>}
          </div>
        )}
        {filters}
        {children}
        {resultCount !== undefined && <span className="filter-result-count">{formatNumber(resultCount)} مورد</span>}
      </div>
      {actions && <div className="filter-toolbar-actions">{actions}</div>}
    </div>
  );
}

export function ExportButton({ filename = 'parteman-report.csv', columns, rows = [] }) {
  const exportNow = async () => {
    const { downloadCsv } = await import('../utils/format.js');
    downloadCsv(filename, columns.map((c) => ({ label: c.label, value: (r) => { const v = c.render ? c.render(r) : r[c.key]; return typeof v === 'object' && v !== null ? (v.props ? '' : JSON.stringify(v)) : v; } })), rows);
  };
  return <button type="button" className="btn btn-outline btn-sm" onClick={exportNow} disabled={!rows.length}><Download size={15} /> خروجی CSV</button>;
}
