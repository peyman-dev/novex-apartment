import React, { Suspense, lazy, useEffect } from 'react';
import { Routes, Route, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { Building2 } from 'lucide-react';
import { useAuth } from './contexts/AuthContext.jsx';
import { applyUiScale, getUiScale } from './utils/uiScale.js';
import AuthLayout from './layouts/AuthLayout.jsx';
import MainLayout from './layouts/MainLayout.jsx';
import LoginPage from './pages/auth/LoginPage.jsx';

// Code-split all main pages so MainLayout stays mounted and page chunks load on demand.
const DashboardPage = lazy(() => import('./pages/dashboard/DashboardPage.jsx'));
const UnitsPage = lazy(() => import('./pages/units/UnitsPage.jsx'));
const UnitDetailPage = lazy(() => import('./pages/units/UnitDetailPage.jsx'));
const ApartmentsPage = lazy(() => import('./pages/units/ApartmentsPage.jsx'));
const OwnerPage = lazy(() => import('./pages/owner/OwnerPage.jsx'));
const BillsPage = lazy(() => import('./pages/finance/BillsPage.jsx'));
const ChargesPage = lazy(() => import('./pages/finance/ChargesPage.jsx'));
const WalletPage = lazy(() => import('./pages/wallet/WalletPage.jsx'));
const FundsPage = lazy(() => import('./pages/finance/FundsPage.jsx'));
const LedgerPage = lazy(() => import('./pages/finance/LedgerPage.jsx'));
const ChargePoliciesPage = lazy(() => import('./pages/finance/ChargePoliciesPage.jsx'));
const SettlementsPage = lazy(() => import('./pages/finance/SettlementsPage.jsx'));
const FinanceSettingsPage = lazy(() => import('./pages/finance/FinanceSettingsPage.jsx'));
const ReportsPage = lazy(() => import('./pages/reports/ReportsPage.jsx'));
const AmenitiesPage = lazy(() => import('./pages/amenities/AmenitiesPage.jsx'));
const MaintenancePage = lazy(() => import('./pages/maintenance/MaintenancePage.jsx'));
const VendorsPage = lazy(() => import('./pages/vendors/VendorsPage.jsx'));
const BuildingLifePage = lazy(() => import('./pages/building-life/BuildingLifePage.jsx'));
const AssetsPage = lazy(() => import('./pages/assets/AssetsPage.jsx'));
const AccessPage = lazy(() => import('./pages/access/AccessPage.jsx'));
const OrganisationPage = lazy(() => import('./pages/organisation/OrganisationPage.jsx'));
const RulesPage = lazy(() => import('./pages/rules/RulesPage.jsx'));
const PollsPage = lazy(() => import('./pages/polls/PollsPage.jsx'));
const MessengerPage = lazy(() => import('./pages/messenger/MessengerPage.jsx'));
const NotificationsPage = lazy(() => import('./pages/notifications/NotificationsPage.jsx'));
const UsersPage = lazy(() => import('./pages/users/UsersPage.jsx'));
const SettingsPage = lazy(() => import('./pages/settings/SettingsPage.jsx'));
const AdminPage = lazy(() => import('./pages/admin/AdminPage.jsx'));
const HealthPage = lazy(() => import('./pages/health/HealthPage.jsx'));
const SearchPage = lazy(() => import('./pages/search/SearchPage.jsx'));

function BootScreen({ label = 'در حال آماده‌سازی سامانه پارتمان...' }) {
  return (
    <div className="boot-screen">
      <div style={{ width: 64, height: 64, borderRadius: 20, background: 'linear-gradient(135deg,#4e63f5,#6c80ff)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', boxShadow: '0 16px 40px rgba(78,99,245,.3)' }}>
        <Building2 size={32} />
      </div>
      <div>
        <div style={{ fontWeight: 900, fontSize: 20, color: '#232946' }}>پارتمان</div>
        <p className="muted small" style={{ marginTop: 6 }}>{label}</p>
      </div>
      <div style={{ width: 34, height: 34, borderRadius: '50%', border: '3px solid rgba(78,99,245,.16)', borderTopColor: '#4e63f5', animation: 'spin .8s linear infinite' }} />
    </div>
  );
}

function RequireAuth({ children }) {
  const { isAuthenticated, booting } = useAuth();
  const location = useLocation();
  if (booting) return <BootScreen />;
  if (!isAuthenticated) return <Navigate to="/login" state={{ from: location }} replace />;
  return children;
}

function LoginRoute() {
  const { booting } = useAuth();
  if (booting) return <BootScreen />;
  return <LoginPage />;
}

function NotFoundPage() {
  const navigate = useNavigate();
  return (
    <div className="card card-padded stack text-center" style={{ alignItems: 'center', padding: 48 }}>
      <h2 className="fw-800 fs-20">صفحه موردنظر یافت نشد (۴۰۴)</h2>
      <p className="muted small">نشانی واردشده در بخش‌های ساختمان وجود ندارد.</p>
      <button type="button" className="btn btn-primary btn-md" onClick={() => navigate('/dashboard')}>بازگشت به داشبورد</button>
    </div>
  );
}

const LazyWrap = ({ children }) => (
  <Suspense fallback={<div className="stack"><div className="skeleton" style={{ height: 100, borderRadius: 24 }} /><div className="skeleton" style={{ height: 300, borderRadius: 24 }} /></div>}>{children}</Suspense>
);

export default function App() {
  // اعمال مقیاس رابط کاربری ذخیره‌شده در مرورگر، هنگام راه‌اندازی برنامه
  useEffect(() => { applyUiScale(getUiScale()); }, []);

  return (
    <Routes>
      <Route path="/login" element={<AuthLayout />}>
        <Route index element={<LoginRoute />} />
      </Route>

      <Route path="/" element={<RequireAuth><MainLayout /></RequireAuth>}>
        <Route index element={<Navigate to="/dashboard" replace />} />
        <Route path="dashboard" element={<LazyWrap><DashboardPage /></LazyWrap>} />
        <Route path="units" element={<LazyWrap><UnitsPage /></LazyWrap>} />
        <Route path="units/:unitId" element={<LazyWrap><UnitDetailPage /></LazyWrap>} />
        <Route path="apartments" element={<LazyWrap><ApartmentsPage /></LazyWrap>} />
        <Route path="owner" element={<LazyWrap><OwnerPage /></LazyWrap>} />
        <Route path="bills" element={<LazyWrap><BillsPage /></LazyWrap>} />
        <Route path="resident/history" element={<Navigate to="/bills?tab=history" replace />} />
        <Route path="charges" element={<LazyWrap><ChargesPage /></LazyWrap>} />
        <Route path="wallet" element={<LazyWrap><WalletPage /></LazyWrap>} />
        <Route path="funds" element={<LazyWrap><FundsPage /></LazyWrap>} />
        <Route path="ledger" element={<LazyWrap><LedgerPage /></LazyWrap>} />
        <Route path="policies" element={<LazyWrap><ChargePoliciesPage /></LazyWrap>} />
        <Route path="settlements" element={<LazyWrap><SettlementsPage /></LazyWrap>} />
        <Route path="finance-settings" element={<LazyWrap><FinanceSettingsPage /></LazyWrap>} />
        <Route path="reports" element={<LazyWrap><ReportsPage /></LazyWrap>} />
        <Route path="amenities" element={<LazyWrap><AmenitiesPage /></LazyWrap>} />
        <Route path="maintenance" element={<LazyWrap><MaintenancePage /></LazyWrap>} />
        <Route path="vendors" element={<LazyWrap><VendorsPage /></LazyWrap>} />
        <Route path="building-life" element={<LazyWrap><BuildingLifePage /></LazyWrap>} />
        <Route path="assets" element={<LazyWrap><AssetsPage /></LazyWrap>} />
        <Route path="access" element={<LazyWrap><AccessPage /></LazyWrap>} />
        <Route path="organisation" element={<LazyWrap><OrganisationPage /></LazyWrap>} />
        <Route path="rules" element={<LazyWrap><RulesPage /></LazyWrap>} />
        <Route path="polls" element={<LazyWrap><PollsPage /></LazyWrap>} />
        <Route path="messenger" element={<LazyWrap><MessengerPage /></LazyWrap>} />
        <Route path="chat" element={<Navigate to="/messenger" replace />} />
        <Route path="notifications" element={<LazyWrap><NotificationsPage /></LazyWrap>} />
        <Route path="users" element={<LazyWrap><UsersPage /></LazyWrap>} />
        <Route path="profile" element={<LazyWrap><SettingsPage /></LazyWrap>} />
        <Route path="settings" element={<LazyWrap><SettingsPage /></LazyWrap>} />
        <Route path="admin" element={<LazyWrap><AdminPage /></LazyWrap>} />
        <Route path="health" element={<LazyWrap><HealthPage /></LazyWrap>} />
        <Route path="search" element={<LazyWrap><SearchPage /></LazyWrap>} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>

      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
}
