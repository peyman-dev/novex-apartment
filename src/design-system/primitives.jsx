import React, { useId } from 'react';
import { Loader2, AlertCircle, Inbox, Lock, SearchX, RefreshCw, ChevronLeft } from 'lucide-react';
import { initials, formatMoney, formatNumber, formatDateTime, toPersianDigits, isUuid, cleanDisplayText, displayPhone } from '../utils/format.js';
import { fieldLabel, roleLabel } from '../utils/labels.js';
import { valueLabel } from '../utils/options.js';

export const cx = (...parts) => parts.flatMap((x) => (Array.isArray(x) ? x : x ? [x] : [])).filter(Boolean).join(' ');

export function Spinner({ size = 20, className }) {
  return <Loader2 size={size} className={cx('spin', className)} aria-hidden="true" />;
}

export function Button({
  variant = 'primary', size = 'md', icon: Icon, iconPosition = 'start', loading = false,
  fullWidth = false, block = false, className, children, disabled, href, target, onClick, type = 'button', ...rest
}) {
  const classes = cx('btn', `btn-${variant}`, `btn-${size}`, (fullWidth || block) && 'w-full', loading && 'is-loading', className);
  const content = (
    <>
      {loading ? <Spinner size={size === 'xs' || size === 'sm' ? 15 : 18} /> : Icon && iconPosition === 'start' ? <Icon size={size === 'xs' ? 14 : size === 'sm' ? 16 : 19} strokeWidth={2} /> : null}
      {children && <span className="btn-label">{children}</span>}
      {!loading && Icon && iconPosition === 'end' ? <Icon size={size === 'xs' ? 14 : size === 'sm' ? 16 : 19} strokeWidth={2} /> : null}
    </>
  );
  if (href) return <a href={href} target={target} className={classes} onClick={onClick} {...rest}>{content}</a>;
  return <button type={type} className={classes} disabled={disabled || loading} onClick={onClick} {...rest}>{content}</button>;
}

export function IconButton({ icon: Icon, label, size = 'md', variant = 'white', className, children, badge, ...rest }) {
  return (
    <button type="button" className={cx('icon-btn', `icon-btn-${variant}`, `icon-btn-${size}`, className)} aria-label={label} title={label} {...rest}>
      {Icon ? <Icon size={size === 'sm' ? 17 : size === 'lg' ? 23 : 20} strokeWidth={2} /> : children}
      {badge ? <span className="icon-btn-badge">{toPersianDigits(badge > 99 ? '99+' : badge)}</span> : null}
    </button>
  );
}

export function Badge({ tone = 'gray', children, dot = false, className, icon: Icon, soft = true }) {
  return <span className={cx('badge', `badge-${tone}`, soft && 'badge-soft', className)}>{dot && <i className="badge-dot" />}{Icon && <Icon size={13} />}{children}</span>;
}

export function StatusBadge({ status, value, label }) {
  const v = String(value ?? status ?? '').toLowerCase();
  const raw = value ?? status;
  let tone = 'gray';
  if (['active', 'paid', 'success', 'approved', 'occupied', 'resolved', 'delivered', 'available', 'completed', 'unlocked'].some((s) => v.includes(s))) tone = 'mint';
  else if (['pending', 'unpaid', 'waiting', 'medium', 'received'].some((s) => v.includes(s)) || raw === 'PENDING') tone = 'amber';
  else if (['overdue', 'failed', 'rejected', 'locked', 'urgent', 'denied'].some((s) => v.includes(s)) || raw === 'FAILED') tone = 'red';
  else if (['in_progress', 'open', 'new', 'high'].some((s) => v.includes(s))) tone = 'blue';
  else if (['sent', 'issued'].some((s) => v.includes(s))) tone = 'purple';
  const text = label ?? (raw === null || raw === undefined || raw === '' ? 'نامشخص' : valueLabel(raw));
  return <Badge tone={tone} dot>{text}</Badge>;
}

export function RoleBadge({ role }) {
  const tones = { manager: 'blue', owner: 'amber', resident: 'mint', super_admin: 'dark' };
  return <Badge tone={tones[role] || 'gray'}>{roleLabel(role)}</Badge>;
}

const AVATAR_GRADIENTS = [
  'linear-gradient(135deg,#5b72ff,#3f52d9)', 'linear-gradient(135deg,#26b99a,#12836e)',
  'linear-gradient(135deg,#f5a524,#d97706)', 'linear-gradient(135deg,#9c6bff,#6a3de8)',
  'linear-gradient(135deg,#ef6b7d,#c83d57)', 'linear-gradient(135deg,#3798f5,#2463c7)',
];
export function Avatar({ name = '', src, size = 'md', className, status = false }) {
  const displayName = cleanDisplayText(name, '');
  const hash = displayName.split('').reduce((a, c) => a + c.charCodeAt(0), 0);
  return (
    <span className={cx('avatar', `avatar-${size}`, className)}>
      {src ? <img src={src} alt={displayName || 'تصویر پروفایل'} /> : <span className="avatar-initials" style={{ background: AVATAR_GRADIENTS[hash % AVATAR_GRADIENTS.length] }}>{initials(displayName)}</span>}
      {status && <i className="avatar-online" />}
    </span>
  );
}

export function Card({ children, className, padded = true, flat = false, hover = false, onClick, ...rest }) {
  return <div className={cx('card', padded && 'card-padded', flat && 'card-flat', hover && 'card-hover', className)} onClick={onClick} {...rest}>{children}</div>;
}

export function SectionCard({ title, subtitle, icon: Icon, actions, children, className, bodyClassName, padded = true, badge }) {
  return (
    <section className={cx('card section-card', className)}>
      {(title || actions) && (
        <header className="section-card-head">
          <div className="section-card-title-wrap">
            {Icon && <span className="section-icon"><Icon size={19} /></span>}
            <div>
              <div className="row gap-8 align-center">
                <h3 className="section-title">{title}</h3>
                {badge}
              </div>
              {subtitle && <p className="section-subtitle">{subtitle}</p>}
            </div>
          </div>
          {actions && <div className="section-actions">{actions}</div>}
        </header>
      )}
      <div className={cx(padded ? 'section-body' : 'section-body-flush', bodyClassName)}>{children}</div>
    </section>
  );
}

export function StatCard({ icon: Icon, label, value, denominator, meta, tone = 'blue', className, onClick, trend, compact = false }) {
  return (
    <button type="button" className={cx('stat-card', `stat-tone-${tone}`, compact && 'stat-compact', onClick && 'stat-clickable', className)} onClick={onClick} disabled={!onClick} style={onClick ? {} : { cursor: 'default' }}>
      <div className="stat-top">
        <span className="stat-icon">{Icon && <Icon size={21} strokeWidth={2} />}</span>
        {trend !== undefined && trend !== null && <span className={cx('stat-trend', Number(trend) >= 0 ? 'up' : 'down')} dir="ltr">{Number(trend) > 0 ? '+' : ''}{trend}%</span>}
      </div>
      <div className="stat-label">{label}</div>
      <div className="stat-value-row">
        <strong className="stat-value">{value ?? '—'}</strong>
        {denominator !== undefined && denominator !== null && <span className="stat-denominator">/{denominator}</span>}
      </div>
      {meta && <div className="stat-meta">{meta}</div>}
    </button>
  );
}

export function ProgressBar({ value = 0, max = 100, tone = 'blue', height = 8, label, showValue = false }) {
  const pct = Math.max(0, Math.min(100, max ? (Number(value) / Number(max)) * 100 : 0));
  return (
    <div className="progress-wrap">
      {(label || showValue) && <div className="progress-labels"><span>{label}</span>{showValue && <span>{toPersianDigits(Math.round(pct))}٪</span>}</div>}
      <div className={cx('progress-track', `progress-${tone}`)} style={{ height }} role="progressbar" aria-valuenow={Math.round(pct)} aria-valuemin={0} aria-valuemax={100}>
        <div className="progress-fill" style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}

export function Tooltip({ text, children, position = 'top' }) {
  if (!text) return children;
  return <span className={cx('tooltip-host', `tooltip-${position}`)} tabIndex={0}>{children}<span className="tooltip-bubble" role="tooltip">{text}</span></span>;
}

export function PageHeader({ title, subtitle, eyebrow, icon: Icon, actions, back, onBack, badge, className }) {
  return (
    <div className={cx('page-header', className)}>
      <div className="page-header-main">
        {back && <IconButton icon={requireArrowIcon()} variant="white" label="بازگشت" onClick={onBack} className="page-back-btn" />}
        {Icon && !back && <span className="page-header-icon"><Icon size={23} /></span>}
        <div className="min-w-0">
          {eyebrow && <div className="page-eyebrow">{eyebrow}</div>}
          <div className="row align-center gap-10 wrap">
            <h1 className="page-title">{title}</h1>
            {badge}
          </div>
          {subtitle && <p className="page-subtitle">{subtitle}</p>}
        </div>
      </div>
      {actions && <div className="page-actions">{actions}</div>}
    </div>
  );
}
import { ArrowRight } from 'lucide-react';
function requireArrowIcon() { return ArrowRight; }

export function Alert({ tone = 'info', title, children, icon: Icon, action, className }) {
  const DefaultIcon = tone === 'danger' ? AlertCircle : AlertCircle;
  const I = Icon || DefaultIcon;
  return (
    <div className={cx('alert', `alert-${tone}`, className)} role={tone === 'danger' ? 'alert' : 'status'}>
      <I size={19} className="alert-icon" />
      <div className="alert-body">
        {title && <div className="alert-title">{title}</div>}
        {children && <div className="alert-text">{children}</div>}
      </div>
      {action && <div className="alert-action">{action}</div>}
    </div>
  );
}

export function EmptyState({ title = 'داده‌ای برای نمایش وجود ندارد', description, icon: Icon = Inbox, action, secondary, compact = false }) {
  return (
    <div className={cx('empty-state', compact && 'empty-compact')}>
      <div className="empty-illustration"><span className="empty-halo h1" /><span className="empty-halo h2" /><Icon size={compact ? 24 : 30} /></div>
      <h3>{title}</h3>
      {description && <p>{description}</p>}
      {(action || secondary) && <div className="empty-actions">{action}{secondary}</div>}
    </div>
  );
}

export function ErrorState({ error, title, onRetry, compact = false, action }) {
  const status = error?.status;
  const Icon = status === 403 ? Lock : status === 404 ? SearchX : AlertCircle;
  const heading = title || (status === 403 ? 'دسترسی به این بخش محدود است' : status === 404 ? 'موردی پیدا نشد' : error?.isNetwork ? 'ارتباط برقرار نشد' : 'مشکل در دریافت اطلاعات');
  const description = error?.message || (status === 403 ? 'نقش فعال حساب شما اجازه مشاهده این بخش را ندارد. از بالای صفحه نقش یا ساختمان دیگری را انتخاب کنید.' : 'دریافت اطلاعات با خطا مواجه شد. لطفاً دوباره تلاش کنید.');
  return (
    <div className={cx('error-state', compact && 'empty-compact')}>
      <div className={cx('error-icon', status === 403 ? 'warn' : '')}><Icon size={26} /></div>
      <h3>{heading}</h3>
      <p>{description}</p>
      {(onRetry || action) && <div className="empty-actions">{onRetry && <Button variant="soft" icon={RefreshCw} onClick={onRetry}>تلاش دوباره</Button>}{action}</div>}
    </div>
  );
}

export function Skeleton({ width = '100%', height = 16, radius = 10, className, style }) {
  return <span className={cx('skeleton', className)} style={{ width, height, borderRadius: radius, ...style }} aria-hidden="true" />;
}

export function SkeletonCards({ count = 4, height = 112 }) {
  return <div className="grid-4 gap-16">{Array.from({ length: count }, (_, i) => <div className="card card-padded" key={i}><Skeleton width="42%" height={12} /><Skeleton width="68%" height={height > 100 ? 26 : 20} style={{ marginTop: 18 }} /><Skeleton width="80%" height={10} style={{ marginTop: 12 }} /></div>)}</div>;
}

export function SkeletonList({ count = 5 }) {
  return <div className="skeleton-list">{Array.from({ length: count }, (_, i) => <div className="skeleton-row" key={i}><Skeleton width={42} height={42} radius={14} /><div className="flex-1"><Skeleton width="42%" height={13} /><Skeleton width="68%" height={10} style={{ marginTop: 8 }} /></div><Skeleton width={74} height={26} radius={20} /></div>)}</div>;
}

function formatCell(value, key = '') {
  if (value === null || value === undefined || value === '') return '—';
  if (typeof value === 'string' && /^(?:null|undefined)(?:\s+(?:null|undefined))*$/i.test(value.trim())) return '—';
  if (typeof value === 'boolean') return value ? 'بله' : 'خیر';
  if (/(^|_)status_code$/.test(key)) return '—';
  if (typeof value !== 'object' && /(^|_)(phone|mobile|phone_number)$/.test(key)) return displayPhone(value) || '—';
  if (typeof value === 'number') return formatNumber(value);
  if (typeof value === 'string' && /^\d+(?:\.\d+)?$/.test(value) && /(^|_)(amount|balance|total_amount|opening_balance|cost|fee|fee_amount|price|value|amount_paid|monthly_charge|collected_amount|income_total|expense_total|total_charge|late_penalty_fixed_amount)$/.test(key)) return formatNumber(value);
  if (isUuid(value)) return '—';
  if (typeof value === 'object') return Array.isArray(value) ? `${toPersianDigits(value.length)} مورد` : cleanDisplayText(value.name || value.title || value.label || value.option, 'جزئیات');
  if (typeof value === 'string' && /(^|_)(status|state|role|priority|type|kind|direction|method|channel|audience|payer|shift|frequency|entry)$/.test(key)) {
    return valueLabel(value);
  }
  return String(value);
}

export function DetailGrid({ data, fields, columns = 2, emptyText = 'اطلاعاتی ثبت نشده است' }) {
  if (!data || typeof data !== 'object') return <EmptyState compact title="اطلاعاتی دریافت نشد" description={typeof data === 'string' || typeof data === 'number' ? String(data) : emptyText} />;
  const list = fields || Object.entries(data).filter(([k, v]) => !k.startsWith('_') && k !== 'raw' && !['created_by_password', 'password'].includes(k) && !/(^|_)status_code$/.test(k)).map(([key, value]) => ({ key, label: fieldLabel(key), value }));
  if (!list.length) return <EmptyState compact title="اطلاعاتی دریافت نشد" />;
  return (
    <dl className={cx('detail-grid', `detail-cols-${columns}`)}>
      {list.map((f) => {
        const value = f.render ? f.render(data, f) : f.value !== undefined && typeof f.value !== 'function' ? f.value : data[f.key];
        const isComplex = value && typeof value === 'object' && !React.isValidElement(value);
        const isDate = /(_at|_on|_date|date|time)$/.test(f.key || '') && typeof value === 'string' && !Number.isNaN(new Date(value).getTime());
        return (
          <div className={cx('detail-item', f.full && 'span-full')} key={f.key || f.label}>
            <dt>{f.label || fieldLabel(f.key)}</dt>
            <dd className={cx(isComplex && 'detail-json')}>
              {React.isValidElement(value) ? value : isComplex ? formatCell(value) : isDate ? formatDateTime(value) : f.key && /iban|code|phone|identifier|tracking/i.test(f.key) ? <span className="ltr">{formatCell(value, f.key)}</span> : formatCell(value, f.key)}
            </dd>
          </div>
        );
      })}
    </dl>
  );
}

export function JsonPreview({ data, maxHeight = 320 }) {
  const [open, setOpen] = React.useState(false);
  return (
    <div className="json-preview">
      <button type="button" className="json-toggle" onClick={() => setOpen((o) => !o)}>{open ? 'بستن جزئیات' : 'مشاهده جزئیات'} <ChevronLeft size={14} className={open ? 'rotate-90' : ''} /></button>
      {open && <div style={{ maxHeight, overflow: 'auto' }}><DetailGrid data={data} /></div>}
    </div>
  );
}

export function Divider() { return <hr className="divider" />; }
export function moneyOrNumber(value, currency) { return typeof value === 'string' && !/^\d+$/.test(value) ? value : formatMoney(value, currency || 'IRR'); }
