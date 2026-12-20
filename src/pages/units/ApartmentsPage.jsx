import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Building, Plus, Pencil, Trash2, RefreshCw, LayoutDashboard, Scale, Building2 } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext.jsx';
import { useList, useQuery, useData } from '../../contexts/DataContext.jsx';
import { PageHeader, SectionCard, Button, Badge, StatusBadge, StatCard, EmptyState } from '../../design-system/primitives.jsx';
import { Modal, Drawer, useConfirm } from '../../design-system/overlays.jsx';
import { DataTable } from '../../design-system/data.jsx';
import { useToast } from '../../design-system/toast.jsx';
import { SmartForm } from '../../components/SmartForm.jsx';
import { FormModal, moneyCell, BarsChart } from '../../components/common.jsx';
import { APT_STATUS_OPTS, VALUE_LABELS } from '../../utils/options.js';
import { toPersianDigits, formatMoney, formatDateTime } from '../../utils/format.js';

export default function ApartmentsPage() {
  const { contexts, activeContext, user, refreshContextFromAccounts } = useAuth();
  const navigate = useNavigate();
  const data = useData();
  const toast = useToast();
  const confirm = useConfirm();

  const { effectiveRole } = useAuth();
  const saQ = useList('getadmin_apartments', { enabled: effectiveRole === 'super_admin' });

  // Build unique apartment list from contexts (the OpenAPI has no unfiltered GET /apartments/ route)
  const apartments = useMemo(() => {
    const byApt = new Map();
    for (const c of contexts) {
      if (!c.apartment_id) continue;
      if (!byApt.has(c.apartment_id)) byApt.set(c.apartment_id, { ...c, roles: new Set([c.role]) });
      else byApt.get(c.apartment_id).roles.add(c.role);
    }
    const arr = [...byApt.values()].map((a) => ({ ...a, roleLabels: [...a.roles].join(', ') }));
    for (const a of saQ.items) {
      if (!arr.some((x) => x.apartment_id === a.id)) arr.push({ ...a, apartment_id: a.apartment_id || a.id, fromAdmin: true });
    }
    return arr;
  }, [contexts, saQ.items]);

  const [createOpen, setCreateOpen] = useState(false);
  const [editApt, setEditApt] = useState(null);
  const [statusApt, setStatusApt] = useState(null);
  const [mgrApt, setMgrApt] = useState(null);
  const [dashApt, setDashApt] = useState(null);
  const [navNavigateUsed] = useState(true);
  const [rulesApt, setRulesApt] = useState(null);

  const deleteApt = async (apt, fromManager = false) => {
    const ok = await confirm({ title: 'حذف ساختمان', message: `آیا از حذف ساختمان «${apt.title}» مطمئن هستید؟ ساختمان از فهرست مدیریتی شما خارج می‌شود.`, tone: 'danger' });
    if (!ok) return;
    try {
      await data.mutate(fromManager ? 'deletemanager_apartments_apartment_id' : 'deleteapartments_apartment_id', { pathParams: { apartment_id: apt.apartment_id || apt.id } });
      await refreshContextFromAccounts();
      data.invalidate(['Apartments', 'Accounts', 'Manager dashboard']);
    } catch (e) { toast.error(e?.message || 'حذف ساختمان انجام نشد.'); }
  };

  return (
    <div className="stack-lg">
      <PageHeader
        title="ساختمان‌ها و املاک مدیریتی"
        subtitle="ساختمان‌های ثبت‌شده در حساب شما از طریق سرویس Accounts و مدیریت وضعیت و واحدهای آن‌ها"
        icon={Building}
        actions={<>
          {effectiveRole === 'super_admin' && <Button variant="outline" icon={RefreshCw} onClick={() => saQ.refetch()}>دریافت فهرست کامل مدیر کل</Button>}
          <Button variant="primary" icon={Plus} onClick={() => setCreateOpen(true)}>ثبت ساختمان جدید</Button>
        </>}
      />

      <div className="grid-3">
        {apartments.map((apt) => (
          <div className="card card-padded stack" key={apt.apartment_id}>
            <div className="between">
              <span className="section-icon"><Building2 size={22} /></span>
              <StatusBadge status={apt.status || (apt.is_active !== false ? 'active' : 'inactive')} label={apt.status === 'active' || (!apt.status && apt.is_active !== false) ? 'فعال' : (VALUE_LABELS[apt.status] || apt.status)} />
            </div>
            <div>
              <h3 className="fw-800 fs-18">{apt.title}</h3>
              <p className="muted small mt-4">{apt.address || 'نشانی در حساب کاربری ثبت نشده'}</p>
            </div>
            <div className="row gap-8 wrap">
              <Badge tone="blue">{apt.floors ? `${toPersianDigits(apt.floors)} طبقه` : 'ساختمان مسکونی'}</Badge>
              {apt.fromAdmin && <Badge tone="purple">دریافت از سرویس مدیر کل</Badge>}
            </div>
            <div className="row gap-8 wrap mt-8">
              <Button size="xs" variant="soft" icon={LayoutDashboard} onClick={() => setDashApt(apt)}>داشبورد ساختمان</Button>
              <Button size="xs" variant="soft" icon={Scale} onClick={() => setRulesApt(apt)}>آیین‌نامه</Button>
              <Button size="xs" variant="outline" icon={Pencil} onClick={() => setEditApt(apt)}>ویرایش</Button>
              <Button size="xs" variant="outline" onClick={() => setStatusApt(apt)}>وضعیت</Button>
            </div>
            <div className="row gap-8 wrap">
              <Button size="xs" variant="soft" onClick={() => setMgrApt(apt)}>ویرایش مدیریتی (/manager/)</Button>
              <Button size="xs" variant="danger-soft" icon={Trash2} onClick={() => deleteApt(apt)}>حذف ساختمان</Button>
              <Button size="xs" variant="soft" onClick={() => deleteApt(apt, true)}>حذف مدیریتی (/manager/)</Button>
            </div>
          </div>
        ))}
      </div>

      {/* Create Apartment POST /apartments/ */}
      <FormModal
        open={createOpen} onClose={() => setCreateOpen(false)}
        title="ثبت ساختمان جدید"
        description="سرویس رسمی POST /apartments/ — پس از ثبت، ساختمان جدید به فهرست زمینه‌های حساب شما اضافه می‌شود."
        operation="postapartments"
        fields={[
          { name: 'title', label: 'نام ساختمان', required: true, full: true, placeholder: 'مثلاً مجتمع مسکونی سروستان' },
          { name: 'description', label: 'توضیحات و نشانی', type: 'textarea', rows: 2, full: true },
          { name: 'options', label: 'امکانات ساختمان', type: 'tags', suggestions: ['has_elevator', 'has_parking', 'has_storage', 'has_roof', 'has_lobby'], defaultValue: ['has_elevator', 'has_parking'], hint: 'شناسه‌های امکانات به صورت آرایه متنی ارسال می‌شوند' },
          { name: 'status', type: 'select', label: 'وضعیت اولیه', options: APT_STATUS_OPTS, defaultValue: 'active' },
        ]}
        onSuccess={async () => { setCreateOpen(false); await refreshContextFromAccounts(); data.invalidate(['Accounts']); }}
      />

      {/* PUT /apartments/{apartment_id}/ */}
      <FormModal
        open={Boolean(editApt)} onClose={() => setEditApt(null)}
        title={`ویرایش ساختمان ${editApt?.title || ''}`}
        description="سرویس رسمی PUT /apartments/{apartment_id}/"
        operation="putapartments_apartment_id"
        pathParams={{ apartment_id: editApt?.apartment_id }}
        initialValues={editApt || {}}
        fields={[
          { name: 'title', label: 'نام ساختمان', required: true, full: true },
          { name: 'description', label: 'توضیحات', type: 'textarea', rows: 2, full: true },
          { name: 'status', type: 'select', label: 'وضعیت', options: APT_STATUS_OPTS },
          { name: 'options', type: 'tags', label: 'گزینه‌ها و امکانات' },
        ]}
        onSuccess={async () => { setEditApt(null); await refreshContextFromAccounts(); data.invalidate(['Accounts']); }}
      />

      {/* PUT /apartments/{apartment_id}/status/ */}
      <FormModal
        open={Boolean(statusApt)} onClose={() => setStatusApt(null)}
        title={`تغییر وضعیت ${statusApt?.title || ''}`}
        description="سرویس PUT /apartments/{apartment_id}/status/"
        operation="putapartments_apartment_id_status"
        pathParams={{ apartment_id: statusApt?.apartment_id }}
        initialValues={{ status: statusApt?.status || 'active' }}
        fields={[{ name: 'status', type: 'radio', label: 'وضعیت ساختمان', options: [{ value: 'active', label: 'فعال' }, { value: 'inactive', label: 'غیرفعال' }], required: true }]}
        onSuccess={async () => { setStatusApt(null); await refreshContextFromAccounts(); }}
        columns={1}
      />

      {/* PUT /manager/apartments/{apartment_id}/ */}
      <FormModal
        open={Boolean(mgrApt)} onClose={() => setMgrApt(null)}
        title={`ویرایش مدیریتی ${mgrApt?.title || ''}`}
        description="سرویس PUT /manager/apartments/{apartment_id}/"
        operation="putmanager_apartments_apartment_id"
        pathParams={{ apartment_id: mgrApt?.apartment_id }}
        initialValues={{ title: mgrApt?.title, address: mgrApt?.address || '', status: mgrApt?.status || 'active' }}
        fields={[
          { name: 'title', label: 'عنوان ساختمان', required: true, full: true },
          { name: 'address', label: 'نشانی ساختمان', full: true },
          { name: 'status', type: 'select', label: 'وضعیت', options: APT_STATUS_OPTS },
        ]}
        onSuccess={async () => { setMgrApt(null); await refreshContextFromAccounts(); }}
      />

      {/* Apartment dashboard Drawer */}
      <ApartmentDashDrawer apt={dashApt} onClose={() => setDashApt(null)} />

      {/* Apartment rules Drawer */}
      <Drawer open={Boolean(rulesApt)} onClose={() => setRulesApt(null)} title={`آیین‌نامه ${rulesApt?.title || ''}`} description="سرویس GET /apartments/{apartment_id}/rules/">
        {rulesApt && <ApartmentRulesList apartmentId={rulesApt.apartment_id} />}
      </Drawer>
    </div>
  );
}

function ApartmentDashDrawer({ apt, onClose }) {
  const q = useQuery('getapartments_apartment_id_dashboard', { params: { apartment_id: apt?.apartment_id }, enabled: Boolean(apt) });
  const d = q.data || {};
  return (
    <Drawer open={Boolean(apt)} onClose={onClose} title={`داشبورد اختصاصی ${apt?.title || ''}`} description="سرویس GET /apartments/{apartment_id}/dashboard/" size="lg">
      <div className="stack">
        <div className="grid-2 gap-12">
          <StatCard icon={Building2} label="کل واحدها" value={toPersianDigits(d.total_units || d.units || 0)} denominator={d.total_properties} tone="blue" />
          <StatCard icon={Building} label="واحدهای مستقر" value={toPersianDigits(d.occupied_units ?? d.occupied ?? 0)} meta={`نرخ اشغال ${toPersianDigits(d.occupancy_rate || 0)}٪`} tone="mint" />
          <StatCard icon={Building} label="واحدهای خالی" value={toPersianDigits(d.vacant_units || 0)} tone="amber" />
          <StatCard icon={LayoutDashboard} label="درخواست‌های باز تعمیرات" value={toPersianDigits(d.maintenance_open || 0)} tone="purple" />
        </div>
        <SectionCard title="روند اشغال واحدها" subtitle="داده مستقیم از سرویس داشبورد ساختمان">
          <BarsChart data={d.monthly_occupancy || []} valueKey="value" valueName="نرخ اشغال" max={100} suffix="٪" />
        </SectionCard>
        <SectionCard title="آخرین فعالیت‌های این ساختمان">
          <DataTable
            rows={d.recent_activity || []}
            columns={[
              { key: 'title', label: 'فعالیت', render: (r) => r.title || 'فعالیت' },
              { key: 'amount', label: 'مبلغ', render: (r) => r.amount ? moneyCell(r.amount) : '—' },
              { key: 'created_at', label: 'زمان', render: (r) => formatDateTime(r.created_at) },
            ]}
          />
        </SectionCard>
      </div>
    </Drawer>
  );
}

function ApartmentRulesList({ apartmentId }) {
  const q = useList('getapartments_apartment_id_rules', { params: { apartment_id: apartmentId } });
  if (q.loading) return <p className="muted">در حال دریافت آیین‌نامه...</p>;
  if (!q.items.length) return <EmptyState title="آیین‌نامه‌ای ثبت نشده است" />;
  return (
    <div className="stack">
      {q.items.map((r) => (
        <div className="card card-padded" key={r.id}>
          <strong>{r.title}</strong>
          <p className="muted small mt-4">{r.description}</p>
        </div>
      ))}
    </div>
  );
}
