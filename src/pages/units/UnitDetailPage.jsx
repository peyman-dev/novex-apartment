import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Building2, User, Phone, CreditCard, Landmark, Pencil, MailPlus, Trash2, Layers, Home, Plus, History } from 'lucide-react';
import { useQuery, useList, useData } from '../../contexts/DataContext.jsx';
import { useAuth } from '../../contexts/AuthContext.jsx';
import { PageHeader, SectionCard, Button, Badge, StatusBadge, DetailGrid, StatCard, Alert, Avatar } from '../../design-system/primitives.jsx';
import { Modal, useConfirm } from '../../design-system/overlays.jsx';
import { Tabs, DataTable } from '../../design-system/data.jsx';
import { useToast } from '../../design-system/toast.jsx';
import { SmartForm } from '../../components/SmartForm.jsx';
import { InfoFields, FormModal, moneyCell, dateCell } from '../../components/common.jsx';
import { formatMoney, toPersianDigits } from '../../utils/format.js';
import { statusLabel, roleLabel } from '../../utils/labels.js';
import { ROLE_OPTS, UNIT_STATUS_OPTS, ACTIVE_STATUS_OPTS } from '../../utils/options.js';

export default function UnitDetailPage() {
  const { unitId } = useParams();
  const navigate = useNavigate();
  const { effectiveRole } = useAuth();
  const data = useData();
  const toast = useToast();
  const confirm = useConfirm();

  const [tab, setTab] = useState('info');
  const [editUnitOpen, setEditUnitOpen] = useState(false);
  const [managerEditOpen, setManagerEditOpen] = useState(false);
  const [inviteOpen, setInviteOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [ledgerOpen, setLedgerOpen] = useState(false);

  const mainQ = useQuery('getunits_unit_id', { params: { unit_id: unitId } });
  const mgrQ = useQuery('getmanager_units_unit_id', { params: { unit_id: unitId }, enabled: effectiveRole === 'manager' || effectiveRole === 'super_admin' });
  const profileQ = useQuery('getunit_profiles_unit_id', { params: { unit_id: unitId } });
  const ledgerQ = useList('getunits_unit_id_ledger', { params: { unit_id: unitId }, enabled: tab === 'ledger' });
  const chargesQ = useList('getmanager_units_unit_id_charges', { params: { unit_id: unitId, page: 1, page_size: 50 }, enabled: tab === 'charges' && (effectiveRole === 'manager' || effectiveRole === 'super_admin') });
  const txQ = useList('getmanager_units_unit_id_transactions', { params: { unit_id: unitId, page: 1, page_size: 50 }, enabled: tab === 'tx' });

  const u = mainQ.data || mgrQ.data || {};
  const unitTitle = u.title || u.unit_title || `واحد ${u.code || ''}`;

  const refreshAll = () => { mainQ.refetch(); mgrQ.refetch(); profileQ.refetch(); data.invalidate(['Units', 'Manager dashboard', 'Assets']); };

  const deleteUnit = async () => {
    const ok = await confirm({ title: 'حذف واحد', message: `آیا از حذف «${unitTitle}» مطمئن هستید؟ این عملیات از فهرست واحدهای مدیریتی این واحد را حذف می‌کند.`, tone: 'danger' });
    if (!ok) return;
    try {
      await data.mutate('deletemanager_units_unit_id', { pathParams: { unit_id: unitId } });
      navigate('/units');
    } catch (e) { toast.error(e?.message || 'حذف انجام نشد.'); }
  };

  return (
    <div className="stack-lg">
      <PageHeader
        title={unitTitle}
        subtitle={`پرونده کامل واحد • طبقه ${toPersianDigits(u.floor ?? 0)} • ${toPersianDigits(u.area_sqm || u.area || 0)} متر مربع`}
        back onBack={() => navigate('/units')}
        badge={<StatusBadge status={u.status} label={statusLabel(u.status)} />}
        actions={<>
          <Button variant="soft" icon={MailPlus} onClick={() => setInviteOpen(true)}>دعوت / ثبت ساکن</Button>
          {(effectiveRole === 'manager' || effectiveRole === 'super_admin') && <Button variant="primary" icon={Pencil} onClick={() => setEditUnitOpen(true)}>ویرایش واحد و ساکن</Button>}
        </>}
      />

      <div className="layout-1-1">
        <div className="profile-cover-card card">
          <div className="profile-avatar-ring">
            <Avatar name={u.resident_name || u.owner_name || unitTitle} size="xl" className="w-full h-full" />
          </div>
          <div className="profile-person-name">{u.resident_name || 'واحد بدون ساکن'}</div>
          <div className="profile-unit-sub">{unitTitle} • {u.apartment_title || 'مجتمع مسکونی'}</div>
          <div className="profile-cta-row">
            <Button variant="dark" onClick={() => setEditUnitOpen(true)} icon={User}>مشخصات ساکن و مالک</Button>
            <Button variant="soft" onClick={() => setInviteOpen(true)} icon={MailPlus}>ارسال دعوت‌نامه</Button>
          </div>
        </div>

        <div>
          <div className="field-group-heading">اطلاعات کلیدی واحد <button type="button" className="link-btn" onClick={() => setProfileOpen(true)}>ویرایش مشخصات فیزیکی</button></div>
          <InfoFields data={u} items={[
            { key: 'title', label: 'نام واحد', value: unitTitle },
            { key: 'code', label: 'کد واحد', value: u.code },
            { key: 'floor', label: 'طبقه', value: u.floor !== undefined ? toPersianDigits(u.floor) : undefined },
            { key: 'area_sqm', label: 'متراژ (متر مربع)', value: u.area_sqm || u.area ? `${toPersianDigits(u.area_sqm || u.area)} متر` : undefined },
            { key: 'owner_name', label: 'نام مالک' },
            { key: 'owner_phone', label: 'شماره مالک', value: u.owner_phone ? <span className="ltr">{u.owner_phone}</span> : undefined },
            { key: 'resident_phone', label: 'شماره ساکن', value: u.resident_phone ? <span className="ltr">{u.resident_phone}</span> : undefined },
            { key: 'is_active', label: 'واحد فعال', value: u.is_active !== false },
          ]} />
        </div>
      </div>

      <Tabs
        value={tab}
        onChange={setTab}
        items={[
          { id: 'info', label: 'جزئیات و پروفایل', icon: Home },
          { id: 'charges', label: 'قبوض و شارژهای واحد', icon: Landmark },
          { id: 'ledger', label: 'گردش حساب واحد', icon: History },
          { id: 'tx', label: 'تراکنش‌ها و تسویه‌ها', icon: CreditCard },
        ]}
      />

      {tab === 'info' && (
        <div className="grid-2">
          <SectionCard title="اطلاعات کامل واحد (/units/{unit_id}/)" actions={<Button size="sm" variant="soft" onClick={() => setEditUnitOpen(true)}>ویرایش</Button>}>
            {mainQ.loading && !u.id ? <p className="muted">در حال بارگذاری...</p> : mainQ.error ? <Alert tone="danger">{mainQ.error.message}</Alert> : <DetailGrid data={u} fields={[
              { key: 'title', label: 'عنوان واحد' }, { key: 'code', label: 'کد واحد' },
              { key: 'floor', label: 'طبقه', render: (d) => toPersianDigits(d.floor ?? 0) },
              { key: 'area_sqm', label: 'متراژ', render: (d) => `${toPersianDigits(d.area_sqm || d.area || 0)} متر مربع` },
              { key: 'owner_name', label: 'نام مالک' }, { key: 'owner_phone', label: 'تلفن مالک' },
              { key: 'resident_name', label: 'نام ساکن' }, { key: 'resident_phone', label: 'تلفن ساکن' },
              { key: 'contract_end_date', label: 'پایان قرارداد', render: (d) => d.contract_end_date || '—' },
              { key: 'note', label: 'یادداشت', full: true, render: (d) => d.note || '—' },
            ]} />}
          </SectionCard>
          <SectionCard title="مشخصات پروفایل فیزیکی (/unit-profiles/{unit_id}/)" actions={<>
            <Button size="sm" variant="soft" onClick={() => setManagerEditOpen(true)}>ویرایش مدیریتی واحد</Button>
            <Button size="sm" variant="primary" onClick={() => setProfileOpen(true)}>ویرایش پروفایل</Button>
            {(effectiveRole === 'manager' || effectiveRole === 'super_admin') && <Button size="sm" variant="danger-soft" icon={Trash2} onClick={deleteUnit}>حذف</Button>}
          </>}>
            {profileQ.data ? <DetailGrid data={{ ...profileQ.data, ...u }} fields={[
              { key: 'code', label: 'کد پروفایل' }, { key: 'floor', label: 'طبقه پروفایل' },
              { key: 'area_sqm', label: 'متراژ ثبت‌شده (متر)' },
              { key: 'is_active', label: 'واحد فعال', render: (d) => d.is_active !== false },
            ]} /> : <p className="muted small">پروفایل جداگانه‌ای ثبت نشده یا در حال دریافت است.</p>}
          </SectionCard>
        </div>
      )}

      {tab === 'charges' && (
        <SectionCard title="شارژها و صورتحساب‌های واحد" subtitle="سرویس GET /manager/units/{unit_id}/charges/">
          <DataTable
            loading={chargesQ.loading}
            rows={chargesQ.items}
            emptyTitle="صورتحسابی برای این واحد ثبت نشده است"
            columns={[
              { key: 'title', label: 'عنوان' }, { key: 'code', label: 'کد قبض', render: (b) => <span className="ltr">{b.code}</span> },
              { key: 'amount', label: 'مبلغ', render: (b) => moneyCell(b.amount || b.total_amount) },
              { key: 'due_date', label: 'مهلت', render: (b) => dateCell(b.due_date) },
              { key: 'status', label: 'وضعیت', render: (b) => <StatusBadge status={b.status} label={statusLabel(b.status)} /> },
            ]}
          />
        </SectionCard>
      )}

      {tab === 'ledger' && (
        <SectionCard
          title="گردش حساب و دفتر واحد"
          subtitle="شامل قبوض و اسناد دستی (GET/POST /units/{unit_id}/ledger/)"
          icon={Landmark}
          actions={<Button size="sm" variant="primary" icon={Plus} onClick={() => setLedgerOpen(true)}>ثبت سند دستی حساب</Button>}
        >
          <DataTable
            loading={ledgerQ.loading}
            rows={ledgerQ.items}
            columns={[
              { key: 'title', label: 'عنوان / شرح', render: (r) => r.title || r.description || 'ردیف حساب' },
              { key: 'kind', label: 'نوع', render: (r) => <Badge tone={r.kind === 'credit' ? 'mint' : r.kind === 'debit' ? 'red' : 'blue'}>{r.kind === 'credit' ? 'واریز' : r.kind === 'debit' ? 'برداشت / بدهی' : 'شارژ دوره'}</Badge> },
              { key: 'value', label: 'مبلغ / ارزش', render: (r) => moneyCell(r.value ?? r.amount) },
              { key: 'happened_on', label: 'تاریخ', render: (r) => dateCell(r.happened_on || r.created_at) },
            ]}
          />
        </SectionCard>
      )}

      {tab === 'tx' && (
        <SectionCard title="تراکنش‌های مالی واحد" subtitle="سرویس GET /manager/units/{unit_id}/transactions/">
          <DataTable
            loading={txQ.loading}
            rows={txQ.items}
            columns={[
              { key: 'title', label: 'شرح', render: (r) => r.title || r.description || r.applies_to || 'تراکنش' },
              { key: 'amount', label: 'مبلغ', render: (r) => moneyCell(r.amount || r.value) },
              { key: 'method', label: 'روش پرداخت' },
              { key: 'created_at', label: 'تاریخ', render: (r) => dateCell(r.created_at || r.happened_on, true) },
            ]}
          />
        </SectionCard>
      )}

      {/* Edit Unit / PUT /units/{unit_id}/ */}
      <FormModal
        open={editUnitOpen} onClose={() => setEditUnitOpen(false)}
        title={`ویرایش ${unitTitle} (اطلاعات واحد و ساکن)`}
        description="سرویس رسمی PUT /units/{unit_id}/"
        operation="putunits_unit_id"
        pathParams={{ unit_id: unitId }}
        initialValues={{
          owner_name: u.owner_name, owner_phone: u.owner_phone, resident_name: u.resident_name, resident_phone: u.resident_phone,
          phone: u.phone || u.resident_phone, contract_end_date: u.contract_end_date || '', is_active: u.is_active !== false, status: u.status || 'occupied', note: u.note || '',
        }}
        fields={[
          { name: 'owner_name', label: 'نام مالک' }, { name: 'owner_phone', type: 'phone', phone: 'any', label: 'تلفن مالک' },
          { name: 'resident_name', label: 'نام ساکن' }, { name: 'resident_phone', type: 'phone', phone: 'any', label: 'شماره همراه ساکن' },
          { name: 'contract_end_date', type: 'date', label: 'تاریخ پایان قرارداد' },
          { name: 'status', type: 'select', label: 'وضعیت اشغال', options: UNIT_STATUS_OPTS },
          { name: 'is_active', type: 'switch', label: 'واحد فعال است' },
          { name: 'note', type: 'textarea', label: 'یادداشت', full: true },
        ]}
        onSuccess={() => { setEditUnitOpen(false); refreshAll(); }}
        columns={2}
      />

      {/* Manager unit PUT /manager/units/{unit_id}/ */}
      <FormModal
        open={managerEditOpen} onClose={() => setManagerEditOpen(false)}
        title="ویرایش مدیریتی واحد"
        description="سرویس رسمی PUT /manager/units/{unit_id}/"
        operation="putmanager_units_unit_id"
        pathParams={{ unit_id: unitId }}
        initialValues={{ title: u.title || unitTitle, area: u.area_sqm || u.area, status: u.status || 'occupied' }}
        fields={[
          { name: 'title', label: 'عنوان واحد', required: true },
          { name: 'area', type: 'number', label: 'متراژ (متر مربع)' },
          { name: 'status', type: 'select', label: 'وضعیت واحد', options: [{ value: 'occupied', label: 'مستقر' }, { value: 'vacant', label: 'خالی' }] },
        ]}
        onSuccess={() => { setManagerEditOpen(false); refreshAll(); }}
      />

      {/* Invite Resident POST /manager/units/{unit_id}/invitations/ */}
      <FormModal
        open={inviteOpen} onClose={() => setInviteOpen(false)}
        title="دعوت ساکن یا مالک به واحد"
        description="سرویس POST /manager/units/{unit_id}/invitations/ — ارسال پیامک دعوت یا ثبت مستقیم اطلاعات"
        operation="postmanager_units_unit_id_invitations"
        pathParams={{ unit_id: unitId }}
        initialValues={{ role: 'resident', send_invitation: true, phone_number: '' }}
        fields={[
          { name: 'first_name', label: 'نام فرد' }, { name: 'last_name', label: 'نام خانوادگی' },
          { name: 'phone_number', type: 'phone', label: 'شماره همراه', required: true, full: true },
          { name: 'role', type: 'select', label: 'نقش فرد در واحد', options: [{ value: 'resident', label: 'ساکن' }, { value: 'owner', label: 'مالک' }] },
          { name: 'send_invitation', type: 'switch', label: 'ارسال پیامک دعوت‌نامه', hint: 'در صورت خاموش بودن فقط اطلاعات ثبت می‌شود.' },
        ]}
        onSuccess={() => { setInviteOpen(false); refreshAll(); }}
      />

      {/* Unit profile PUT /unit-profiles/{unit_id}/ */}
      <FormModal
        open={profileOpen} onClose={() => setProfileOpen(false)}
        title="مشخصات فیزیکی واحد (Unit Profile)"
        description="سرویس PUT /unit-profiles/{unit_id}/"
        operation="putunit_profiles_unit_id"
        pathParams={{ unit_id: unitId }}
        initialValues={{ code: u.code || profileQ.data?.code || '', floor: profileQ.data?.floor ?? u.floor ?? 0, area_sqm: profileQ.data?.area_sqm || u.area_sqm || 100 }}
        fields={[
          { name: 'code', label: 'کد پروفایل واحد', required: true },
          { name: 'floor', type: 'number', label: 'شماره طبقه', required: true },
          { name: 'area_sqm', type: 'number', label: 'متراژ (متر مربع)', required: true, full: true },
        ]}
        onSuccess={() => { setProfileOpen(false); refreshAll(); }}
      />

      {/* Ledger entry POST /units/{unit_id}/ledger/ */}
      <FormModal
        open={ledgerOpen} onClose={() => setLedgerOpen(false)}
        title="ثبت سند دستی در گردش حساب واحد"
        description="سرویس POST /units/{unit_id}/ledger/"
        operation="postunits_unit_id_ledger"
        pathParams={{ unit_id: unitId }}
        fields={[
          { name: 'title', label: 'عنوان سند', required: true, full: true },
          { name: 'kind', type: 'select', label: 'نوع سند', options: [{ value: 'credit', label: 'واریز / بستانکار' }, { value: 'debit', label: 'برداشت / بدهی' }, { value: 'charge', label: 'شارژ' }], required: true },
          { name: 'value', type: 'money', label: 'مبلغ (به ریال)', required: true },
          { name: 'description', label: 'شرح سند', full: true },
        ]}
        valuesBodyBuilder={(vals) => ({ kind: vals.kind || 'credit', title: vals.title, value: String(vals.value || '0'), description: vals.description || '' })}
        onSuccess={() => { setLedgerOpen(false); ledgerQ.refetch(); }}
      />
    </div>
  );
}
