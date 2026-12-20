import React, { Suspense, useEffect, useMemo, useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard, Building2, Wallet, Users, Settings, Bell, Search, Menu, Plus,
  MessageCircle, ReceiptText, ChevronDown, ChevronLeft, LogOut, UserCircle2,
  Landmark, Wrench, Vote, Sparkles, Megaphone, Building, CreditCard, HandCoins,
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext.jsx';
import { useQuery, useData } from '../contexts/DataContext.jsx';
import { Avatar, Button, IconButton, RoleBadge, Badge, EmptyState } from '../design-system/primitives.jsx';
import { Modal, Drawer, Dropdown } from '../design-system/overlays.jsx';
import { useToast } from '../design-system/toast.jsx';
import { formatNumber, toPersianDigits, itemTitle } from '../utils/format.js';
import { roleLabel } from '../utils/labels.js';
import { useDebounced } from '../hooks/useDebounced.js';

const ALL_ROLES = ['manager', 'owner', 'resident', 'super_admin'];
const MGR = ['manager', 'super_admin'];

export const NAV_GROUPS = [
  {
    id: 'main', label: 'داشبورد و واحدها', icon: LayoutDashboard,
    items: [
      { to: '/dashboard', label: 'داشبورد من', icon: LayoutDashboard, roles: ALL_ROLES, end: true },
      { to: '/units', label: 'واحدها و ساکنین', icon: Users, roles: MGR },
      { to: '/apartments', label: 'ساختمان‌ها', icon: Building, roles: MGR },
      { to: '/owner', label: 'پنل مالک', icon: HandCoins, roles: ['owner'] },
    ],
  },
  {
    id: 'finance', label: 'مالی و شارژ', icon: Wallet,
    items: [
      { to: '/bills', label: 'قبوض و صورتحساب', icon: ReceiptText, roles: ALL_ROLES },
      { to: '/charges', label: 'شارژها و تسهیم', icon: Landmark, roles: ALL_ROLES },
      { to: '/wallet', label: 'کیف پول', icon: Wallet, roles: ALL_ROLES },
      { to: '/funds', label: 'صندوق‌های مالی', icon: Landmark, roles: MGR },
      { to: '/ledger', label: 'درآمد و هزینه', icon: CreditCard, roles: MGR },
      { to: '/policies', label: 'سیاست‌های پرداخت', icon: ReceiptText, roles: MGR },
      { to: '/settlements', label: 'تسویه‌ها', icon: CreditCard, roles: ['manager', 'owner', 'super_admin'] },
      { to: '/finance-settings', label: 'تنظیمات مالی', icon: Settings, roles: MGR },
      { to: '/reports', label: 'گزارش‌ها و تحلیل', icon: LayoutDashboard, roles: ['manager', 'owner', 'super_admin'] },
    ],
  },
  {
    id: 'building', label: 'امکانات و خدمات ساختمان', icon: Building2,
    items: [
      { to: '/amenities', label: 'امکانات و رزرو', icon: Sparkles, roles: ALL_ROLES },
      { to: '/maintenance', label: 'تعمیرات و خدمات', icon: Wrench, roles: ALL_ROLES },
      { to: '/vendors', label: 'پیمانکاران و فروشندگان', icon: Users, roles: ALL_ROLES },
      { to: '/building-life', label: 'امور ساختمان', icon: Building2, roles: ALL_ROLES },
      { to: '/assets', label: 'پارکینگ و انباری', icon: Building, roles: ALL_ROLES },
      { to: '/access', label: 'تردد و کنترل دسترسی', icon: Settings, roles: ALL_ROLES },
    ],
  },
  {
    id: 'community', label: 'هیئت‌مدیره و همسایگان', icon: Users,
    items: [
      { to: '/organisation', label: 'تشکیلات و اطلاعیه‌ها', icon: Megaphone, roles: ALL_ROLES },
      { to: '/rules', label: 'آیین‌نامه ساختمان', icon: Landmark, roles: ALL_ROLES },
      { to: '/polls', label: 'نظرسنجی‌ها', icon: Vote, roles: ALL_ROLES },
      { to: '/messenger', label: 'پیام‌رسان', icon: MessageCircle, roles: ALL_ROLES },
    ],
  },
  {
    id: 'system', label: 'سامانه و حساب', icon: Settings,
    items: [
      { to: '/notifications', label: 'اعلان‌ها', icon: Bell, roles: ALL_ROLES },
      { to: '/users', label: 'کاربران و نقش‌ها', icon: Users, roles: MGR },
      { to: '/profile', label: 'پروفایل و امنیت', icon: UserCircle2, roles: ALL_ROLES },
      { to: '/settings', label: 'تنظیمات و اتصال سرور', icon: Settings, roles: ALL_ROLES },
      { to: '/admin', label: 'مدیریت کل پلتفرم', icon: Landmark, roles: ['super_admin'] },
    ],
  },
];

function SidebarInner({ effectiveRole, onNavigate, notifCount }) {
  const { activeContext, contexts, user } = useAuth();
  const location = useLocation();
  const groups = useMemo(() => NAV_GROUPS
    .map((g) => ({ ...g, items: g.items.filter((it) => it.roles.includes(effectiveRole)) }))
    .filter((g) => g.items.length), [effectiveRole]);

  const initialOpen = useMemo(() => {
    const s = {};
    for (const g of groups) {
      s[g.id] = g.items.some((it) => it.end ? location.pathname === it.to : location.pathname.startsWith(it.to));
    }
    s.main = true;
    return s;
  }, [groups, location.pathname]);

  const [openMap, setOpenMap] = useState(initialOpen);
  useEffect(() => { setOpenMap((prev) => ({ ...prev, ...Object.fromEntries(Object.entries(initialOpen).filter(([, v]) => v)) })); }, [initialOpen]);
  const [ctxModalOpen, setCtxModalOpen] = useState(false);
  const navigate = useNavigate();

  return (
    <>
      <div className="sidebar-brand">
        <div className="brand-mark"><Building2 size={26} strokeWidth={2.2} /></div>
        <div>
          <div className="brand-title">پارتمان</div>
          <div className="brand-sub">مدیریت هوشمند ساختمان و مجتمع</div>
        </div>
      </div>

      <div className="sidebar-context-wrap">
        <button type="button" className="context-switcher-btn" onClick={() => setCtxModalOpen(true)}>
          <span className="context-bldg-icon"><Building size={19} /></span>
          <span className="context-copy">
            <span className="context-title">{activeContext?.title || 'حساب و ساختمان من'}</span>
            <span className="context-sub">{roleLabel(effectiveRole)}{activeContext?.unit_title ? ` • ${activeContext.unit_title}` : ''}</span>
          </span>
          <ChevronDown size={16} className="muted" />
        </button>
      </div>

      <nav className="sidebar-nav" aria-label="منوی اصلی پارتمان">
        {groups.map((group) => {
          const GIcon = group.icon;
          const isOpen = openMap[group.id] !== false;
          const activeInGroup = group.items.some((it) => it.end ? location.pathname === it.to : location.pathname.startsWith(it.to));
          return (
            <div className="nav-group" key={group.id}>
              <button type="button" className={`nav-group-trigger ${isOpen ? 'open' : ''} ${activeInGroup ? 'active-group' : ''}`} onClick={() => setOpenMap((m) => ({ ...m, [group.id]: !isOpen }))}>
                <GIcon size={17} className="grp-icon" />
                <span>{group.label}</span>
                <ChevronDown size={15} className="group-chevron" />
              </button>
              {isOpen && (
                <div className="nav-group-items">
                  {group.items.map((it) => {
                    const ItIcon = it.icon;
                    return (
                      <NavLink
                        key={it.to}
                        to={it.to}
                        end={it.end}
                        className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
                        onClick={() => onNavigate?.()}
                      >
                        <ItIcon size={17} />
                        <span>{it.label}</span>
                        {it.to === '/notifications' && notifCount > 0 && <span className="nav-count">{formatNumber(notifCount)}</span>}
                      </NavLink>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </nav>

      <div className="sidebar-footer">
        <div className="sidebar-user">
          <Avatar name={`${user?.first_name || ''} ${user?.last_name || ''}`} src={user?.avatar} size="sm" status />
          <div className="sidebar-user-info">
            <div className="sidebar-user-name">{[user?.first_name, user?.last_name].filter(Boolean).join(' ') || user?.phone_number || 'کاربر پارتمان'}</div>
            <div className="sidebar-user-role">{user?.phone_number || roleLabel(effectiveRole)}</div>
          </div>
          <ChevronLeft size={16} className="muted" style={{ cursor: 'pointer' }} onClick={() => navigate('/profile')} />
        </div>
      </div>
      <ContextModal open={ctxModalOpen} onClose={() => setCtxModalOpen(false)} />
    </>
  );
}

export function ContextModal({ open, onClose }) {
  const { contexts, activeContext, switchContext, effectiveRole, refreshContextFromAccounts } = useAuth();
  const { isMock } = useAuth();
  const toast = useToast();
  const data = useData();
  const navigate = useNavigate();
  const [busyKey, setBusyKey] = useState('');

  const doSwitch = async (ctx) => {
    const key = `${ctx.role}:${ctx.apartment_id || ''}:${ctx.unit_id || ''}`;
    setBusyKey(key);
    try {
      await switchContext(ctx);
      data.invalidate(['*']);
      toast.success(`حساب فعال به نقش «${roleLabel(ctx.role)}» تغییر کرد.`);
      onClose?.();
      navigate('/dashboard');
    } catch (err) {
      toast.error(err?.message || 'تغییر زمینه حساب انجام نشد.');
    } finally {
      setBusyKey('');
    }
  };

  const presentRoles = new Set(contexts.map((c) => c.role));
  const missingRoles = ['manager', 'owner', 'resident', 'super_admin'].filter((r) => !presentRoles.has(r));

  return (
    <Modal open={open} onClose={onClose} title="انتخاب حساب و نقش فعال" description="با تغییر زمینه، نشست JWT با نقش (role)، ساختمان (apartment_id) و واحد (unit_id) جدید از سرویس رسمی صادر می‌شود." size="md">
      <div className="stack">
        {(contexts.length ? contexts : [{ role: effectiveRole, title: 'زمینه فعلی' }]).map((ctx, idx) => {
          const key = `${ctx.role}:${ctx.apartment_id || ''}:${ctx.unit_id || ''}`;
          const selected = ctx.role === effectiveRole && (ctx.apartment_id || null) === (activeContext?.apartment_id || null);
          return (
            <button type="button" className={`context-option ${selected ? 'selected' : ''}`} key={`${key}-${idx}`} disabled={Boolean(busyKey)} onClick={() => doSwitch(ctx)}>
              <span className="context-bldg-icon"><Building size={19} /></span>
              <span className="context-copy">
                <span className="context-title">{ctx.title || 'مدیریت کل پلتفرم'}{ctx.unit_title ? ` — ${ctx.unit_title}` : ''}</span>
                <span className="context-sub">{roleLabel(ctx.role)}{ctx.address ? ` • ${ctx.address}` : ''}</span>
              </span>
              <div className="row gap-8">
                <RoleBadge role={ctx.role} />
                {selected && <Badge tone="mint">فعال</Badge>}
              </div>
            </button>
          );
        })}
        {missingRoles.length > 0 && isMock && (
          <div>
            <div className="context-group-title">ورود نمایشی سریع به نقش‌های دیگر (محیط آزمایشی)</div>
            <div className="row wrap gap-8">
              {missingRoles.map((r) => <Button key={r} variant="soft" size="sm" onClick={() => doSwitch({ role: r })}>نقش {roleLabel(r)}</Button>)}
            </div>
          </div>
        )}
      </div>
    </Modal>
  );
}

function GlobalSearchModal({ open, onClose }) {
  const [q, setQ] = useState('');
  const dq = useDebounced(q, 320);
  const navigate = useNavigate();
  const sq = useQuery('getsearch', { params: { q: dq.trim() }, enabled: Boolean(open && dq.trim().length >= 2), ttl: 10000 });

  useEffect(() => { if (!open) setQ(''); }, [open]);
  const data = sq.data && typeof sq.data === 'object' ? sq.data : {};
  const groups = [
    { key: 'units', label: 'واحدها', icon: Building2, to: (x) => `/units/${x.id || x.unit_id}` },
    { key: 'bills', label: 'قبوض و صورتحساب‌ها', icon: ReceiptText, to: () => '/bills' },
    { key: 'charges', label: 'شارژها', icon: Landmark, to: () => '/charges' },
    { key: 'services', label: 'خدمات و پیمانکاران', icon: Wrench, to: () => '/maintenance' },
  ];
  const totalFound = groups.reduce((s, g) => s + (Array.isArray(data[g.key]) ? data[g.key].length : 0), 0);
  const quickLinks = [
    { to: '/bills', label: 'قبض‌ها و استعلام شارژ', icon: ReceiptText },
    { to: '/maintenance', label: 'ثبت و پیگیری درخواست تعمیر', icon: Wrench },
    { to: '/polls', label: 'نظرسنجی‌های ساختمان', icon: Vote },
    { to: '/messenger', label: 'گفتگو با همسایه‌ها و مدیریت', icon: MessageCircle },
    { to: '/amenities', label: 'رزرو امکانات رفاهی', icon: Sparkles },
  ];

  return (
    <Modal open={open} onClose={onClose} title="جست‌وجوی یکپارچه پارتمان" description="جست‌وجو در واحدها، قبض‌ها، شارژها و خدمات ساختمان از طریق سرویس Search." size="md">
      <div className="command-search-box">
        <Search size={19} className="muted" />
        <input autoFocus value={q} onChange={(e) => setQ(e.target.value)} placeholder="مثلاً: واحد ۱۲، شارژ آذر، آسانسور..." />
      </div>
      <div className="command-results">
        {dq.trim().length < 2 && (
          <div>
            <div className="command-group-label">دسترسی سریع به بخش‌ها</div>
            {quickLinks.map((l) => (
              <button type="button" className="command-item" key={l.to} onClick={() => { onClose(); navigate(l.to); }}>
                <l.icon size={18} className="muted" /><span className="command-item-title">{l.label}</span>
              </button>
            ))}
          </div>
        )}
        {dq.trim().length >= 2 && sq.loading && <p className="muted small text-center" style={{ padding: 24 }}>در حال جست‌وجو در سرور...</p>}
        {dq.trim().length >= 2 && !sq.loading && totalFound === 0 && (
          <EmptyState compact title={`موردی برای «${dq.trim()}» پیدا نشد`} description="عبارت دیگری مانند شماره واحد یا عنوان قبض را امتحان کنید." />
        )}
        {dq.trim().length >= 2 && groups.map((g) => {
          const list = Array.isArray(data[g.key]) ? data[g.key] : [];
          if (!list.length) return null;
          const Icon = g.icon;
          return (
            <div key={g.key}>
              <div className="command-group-label">{g.label} ({formatNumber(list.length)})</div>
              {list.map((item, i) => (
                <button type="button" key={item.id || i} className="command-item" onClick={() => { onClose(); navigate(g.to(item)); }}>
                  <Icon size={17} className="muted" />
                  <div className="min-w-0">
                    <div className="command-item-title">{item.title || item.name || [item.first_name, item.last_name].filter(Boolean).join(' ') || item.code}</div>
                    {(item.unit_title || item.description || item.code) && <div className="command-item-sub">{[item.unit_title, item.description].filter(Boolean).join(' • ') || item.code}</div>}
                  </div>
                </button>
              ))}
            </div>
          );
        })}
      </div>
    </Modal>
  );
}

function QuickActionsModal({ open, onClose }) {
  const navigate = useNavigate();
  const items = [
    { label: 'ثبت درخواست تعمیر', desc: 'گزارش مشکل فنی و پیگیری پیمانکار', to: '/maintenance?create=1', icon: Wrench },
    { label: 'رزرو امکان رفاهی', desc: 'سالن، استخر و فضاهای مشترک', to: '/amenities?tab=bookings&create=1', icon: Sparkles },
    { label: 'پرداخت از کیف پول', desc: 'شارژ یا انتقال وجه کیف پول', to: '/wallet', icon: Wallet },
    { label: 'نظرسنجی جدید', desc: 'رأی‌گیری بین ساکنین ساختمان', to: '/polls?create=1', icon: Vote },
    { label: 'مشاهده قبض من', desc: 'قبوض شارژ و تاریخچه پرداخت', to: '/bills', icon: ReceiptText },
    { label: 'گفتگو با همسایه', desc: 'شروع پیام خصوصی یا گروهی', to: '/messenger', icon: MessageCircle },
  ];
  return (
    <Modal open={open} onClose={onClose} title="چه کاری می‌خواهید انجام دهید؟" description="دسترسی سریع به پرکاربردترین عملیات ساختمان" size="md">
      <div className="quick-grid">
        {items.map((it) => (
          <button type="button" className="quick-card" key={it.label} onClick={() => { onClose(); navigate(it.to); }}>
            <span className="quick-icon"><it.icon size={20} /></span>
            <div><strong>{it.label}</strong><small style={{ display: 'block' }}>{it.desc}</small></div>
          </button>
        ))}
      </div>
    </Modal>
  );
}

export default function MainLayout() {
  const { user, effectiveRole, isMock, logout, switchToLive, loginAsDemoRole } = useAuth();
  const location = useLocation();
  const [demoBusy, setDemoBusy] = useState(false);
  const data = useData();
  const toast = useToast();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [quickOpen, setQuickOpen] = useState(false);

  const nq = useQuery('getnotifications', { ttl: 20000 });
  const notifications = useMemo(() => (Array.isArray(nq.data) ? nq.data : (nq.data?.items || nq.data?.results || [])), [nq.data]);
  const unread = notifications.filter((n) => !n.is_read).length;

  useEffect(() => {
    const onKey = (e) => {
      if ((e.ctrlKey || e.metaKey) && (e.key.toLowerCase() === 'k' || e.code === 'KeyK')) {
        e.preventDefault(); setSearchOpen(true);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const markRead = async (n) => {
    try { await data.mutate('postnotifications_id_read', { pathParams: { id: n.id }, body: {} }); } catch (err) { toast.error(err?.message || 'ثبت اعلان انجام نشد.'); }
  };

  const fullName = [user?.first_name, user?.last_name].filter(Boolean).join(' ') || user?.phone_number || 'کاربر پارتمان';
  const notifItems = [
    ...notifications.slice(0, 5).map((n) => ({
      label: `${n.is_read ? '' : '• '}${n.title || 'اعلان جدید'}`.slice(0, 48),
      icon: Bell,
      onClick: () => { markRead(n); navigate('/notifications'); },
    })),
    ...(notifications.length === 0 ? [{ label: 'اعلان جدیدی نیست', icon: Bell, onClick: () => navigate('/notifications') }] : []),
    { divider: true },
    { label: 'مشاهده همه اعلان‌ها', icon: ChevronLeft, onClick: () => navigate('/notifications') },
  ];

  return (
    <div className="app-shell">
      <aside className="app-sidebar" aria-label="نوار کناری">
        <SidebarInner effectiveRole={effectiveRole} notifCount={unread} />
      </aside>

      <Drawer open={mobileMenuOpen} onClose={() => setMobileMenuOpen(false)} title={null} side="right" className="mobile-nav-drawer">
        <div className="sidebar-drawer-body">
          <SidebarInner effectiveRole={effectiveRole} notifCount={unread} onNavigate={() => setMobileMenuOpen(false)} />
        </div>
      </Drawer>

      <div className="main-shell">
        <header className="topbar">
          <div className="topbar-start">
            <IconButton icon={Menu} variant="white" label="باز کردن منو" className="mobile-menu-trigger" onClick={() => setMobileMenuOpen(true)} />
            <span className="topbar-mobile-logo hide-desktop">پارتمان</span>
            <div className="topbar-greeting">
              <strong>سلام، {(user?.first_name || 'همراه پارتمان')}</strong>
              <span>{roleLabel(effectiveRole)}</span>
            </div>
          </div>

          <div className="topbar-end">
            <button type="button" className="topbar-search-trigger" onClick={() => setSearchOpen(true)} aria-label="جست‌وجو">
              <Search size={17} />
              <span>جست‌وجو در واحدها و قبض‌ها...</span>
              <span className="kbd-hint">Ctrl K</span>
            </button>
            <button type="button" className={`topbar-mode-chip ${isMock ? '' : 'live'}`} onClick={() => navigate('/settings')} title="تغییر حالت اتصال">
              <span>{isMock ? '●' : '●'}</span>
              <span className="lbl">{isMock ? 'آزمایشی' : 'متصل به سرور'}</span>
            </button>

            <Dropdown align="left" trigger={
              <div style={{ position: 'relative' }}>
                <IconButton icon={Bell} variant="white" label="اعلان‌ها" badge={unread || null} onClick={() => {}} />
              </div>
            } items={notifItems} />

            <Dropdown align="left" trigger={<div><Avatar name={fullName} src={user?.avatar} size="sm" /></div>} items={[
              { label: 'پروفایل و اطلاعات من', icon: UserCircle2, onClick: () => navigate('/profile') },
              { label: 'تنظیمات و اتصال سرور', icon: Settings, onClick: () => navigate('/settings') },
              { divider: true },
              { label: 'خروج از حساب کاربری', icon: LogOut, danger: true, onClick: () => logout() },
            ]} />
          </div>
        </header>

        {isMock && (
          <div className="demo-strip" style={{ maxWidth: 1380, marginLeft: 'auto', marginRight: 'auto' }}>
            <div>
              <strong>حالت موقت آزمایشی فعال است</strong> — پاسخ‌ها بر اساس قرارداد <span className="ltr">openapi.yml</span> و حافظهٔ مرورگر تولید می‌شوند.
            </div>
            <div className="demo-strip-actions">
              {effectiveRole !== 'super_admin' && (
                <Button size="xs" variant="white" onClick={async () => { setDemoBusy(true); try { await loginAsDemoRole('super_admin'); } finally { setDemoBusy(false); } }} loading={demoBusy}>
                  ورود آزمایشی مدیر کل
                </Button>
              )}
              <Button size="xs" variant="dark" onClick={() => switchToLive()}>اتصال به سرور اصلی</Button>
            </div>
          </div>
        )}
        <main className="content-wrap page-transition" key={location.pathname}>
          <Suspense fallback={<div className="stack"><div className="skeleton" style={{ height: 110, borderRadius: 24 }} /><div className="skeleton" style={{ height: 320, borderRadius: 24 }} /></div>}>
            <Outlet />
          </Suspense>
        </main>
      </div>

      <nav className="mobile-bottom-nav" aria-label="ناوبری موبایل">
        <NavLink to="/dashboard" className={({ isActive }) => `bn-item ${isActive ? 'active' : ''}`}>
          <LayoutDashboard size={20} /><span>خانه</span>
        </NavLink>
        <NavLink to="/bills" className={({ isActive }) => `bn-item ${isActive ? 'active' : ''}`}>
          <ReceiptText size={20} /><span>قبوض</span>
        </NavLink>
        <button type="button" className="bn-item bn-fab-wrap" style={{ background: 'transparent' }} onClick={() => setQuickOpen(true)}>
          <span className="bn-fab"><Plus size={24} /></span>
          <small>سریع</small>
        </button>
        <NavLink to="/messenger" className={({ isActive }) => `bn-item ${isActive ? 'active' : ''}`}>
          <MessageCircle size={20} /><span>پیام‌ها</span>
        </NavLink>
        <button type="button" className="bn-item" onClick={() => setMobileMenuOpen(true)}>
          <Menu size={21} /><span>منو</span>
        </button>
      </nav>

      <GlobalSearchModal open={searchOpen} onClose={() => setSearchOpen(false)} />
      <QuickActionsModal open={quickOpen} onClose={() => setQuickOpen(false)} />
    </div>
  );
}
