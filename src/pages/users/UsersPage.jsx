import React, { useState } from 'react';
import { Shield, Users, UserCog, Plus, UserPlus, KeyRound, ArrowLeftRight } from 'lucide-react';
import { PageHeader, SectionCard, Button, Badge, Avatar, DetailGrid, Alert } from '../../design-system/primitives.jsx';
import { Tabs } from '../../design-system/data.jsx';
import { Modal } from '../../design-system/overlays.jsx';
import { useList, useQuery, useData } from '../../contexts/DataContext.jsx';
import { useToast } from '../../design-system/toast.jsx';
import { CrudSection } from '../../components/CrudSection.jsx';
import { SmartForm } from '../../components/SmartForm.jsx';
import { FormModal } from '../../components/common.jsx';

export default function UsersPage() {
  const [tab, setTab] = useState('assign');
  return (
    <div className="stack-lg">
      <PageHeader
        title="کاربران و نقش‌های دسترسی"
        subtitle="مدیریت نقش‌های سیستمی، تخصیص و مشاهده نقش کاربران پلتفرم و انتقال مدیریت ساختمان"
        icon={UserCog}
      />
      <Tabs value={tab} onChange={setTab} items={[
        { id: 'assign', label: 'نقش‌های کاربران', icon: Users },
        { id: 'roles', label: 'تعریف نقش‌ها (/roles/)', icon: Shield },
      ]} />
      {tab === 'assign' && <UserRoleAssignment />}
      {tab === 'roles' && <RolesCrud />}
    </div>
  );
}

function RolesCrud() {
  return (
    <CrudSection
      title="نقش‌های تعریف‌شده در سیستم" subtitle="سرویس GET و POST /roles/"
      icon={Shield}
      listOp="getroles"
      createOp="postroles" createLabel="تعریف نقش جدید"
      createFields={[
        { name: 'name', label: 'نام یکتای نقش (انگلیسی یا فارسی)', required: true, ltr: true, placeholder: 'مثلاً accountant یا حسابدار' },
        { name: 'description', label: 'شرح دسترسی‌های نقش', type: 'textarea', rows: 2, full: true },
      ]}
      columns={[
        { key: 'name', label: 'نام نقش', render: (r) => <Badge tone="purple">{r.name}</Badge> },
        { key: 'description', label: 'توضیحات', render: (r) => r.description || 'نقش استاندارد پلتفرم' },
      ]}
    />
  );
}

function UserRoleAssignment() {
  const [selectedUser, setSelectedUser] = useState(null);
  const [transferOpen, setTransferOpen] = useState(false);
  const membersQ = useList('getchat_members');

  return (
    <div className="stack-lg">
      <Alert tone="info">فهرست زیر از کاربران فعال قابل دسترس در سامانه تهیه شده است. برای مشاهده یا افزودن نقش یک کاربر روی دکمه «مدیریت نقش» کلیک کنید.</Alert>
      <SectionCard
        title="فهرست کاربران حسابداری‌شده در ساختمان" subtitle="تخصیص نقش‌های دلخواه از طریق سرویس GET و POST /users/{uid}/roles/"
        icon={Users}
        actions={<Button variant="dark" icon={ArrowLeftRight} onClick={() => setTransferOpen(true)}>انتقال مدیریت به کاربر دیگر</Button>}
      >
        <div className="grid-3">
          {membersQ.items.map((m) => (
            <div className="card card-padded row between wrap" key={m.id}>
              <div className="row gap-10">
                <Avatar name={m.name || `${m.first_name} ${m.last_name}`} />
                <div>
                  <div className="fw-800">{m.name || m.full_name}</div>
                  <div className="muted small ltr">{m.phone_number}</div>
                </div>
              </div>
              <Button size="sm" variant="soft" icon={Shield} onClick={() => setSelectedUser(m)}>نقش‌ها</Button>
            </div>
          ))}
        </div>
      </SectionCard>

      <Modal open={Boolean(selectedUser)} onClose={() => setSelectedUser(null)} title={`مدیریت نقش‌های ${selectedUser?.name || ''}`} description="سرویس GET /users/{uid}/roles/ و POST /users/{uid}/roles/ (path param: uid)">
        {selectedUser && <UserRolesBox uid={selectedUser.id} />}
      </Modal>

      <FormModal
        open={transferOpen} onClose={() => setTransferOpen(false)}
        title="انتقال مدیریت ساختمان" size="sm"
        description="سرویس رسمی POST /manager/transfer/ — ثبت درخواست انتقال مدیریت به مدیر جدید"
        operation="postmanager_transfer"
        fields={[
          { name: 'phone_number', type: 'phone', label: 'شماره همراه مدیر جدید', required: true, full: true },
          { name: 'full_name', label: 'نام و نام خانوادگی مدیر جدید', full: true },
        ]}
        valuesBodyBuilder={(v) => ({ phone_number: v.phone_number, full_name: v.full_name || undefined, role: 'manager' })}
        onSuccess={() => setTransferOpen(false)}
      />
    </div>
  );
}

function UserRolesBox({ uid }) {
  const rolesQ = useQuery('getusers_uid_roles', { params: { uid } });
  return (
    <div className="stack">
      <div>
        <h4 className="fw-700 fs-13 mb-8">نقش‌های فعلی کاربر</h4>
        <div className="row wrap gap-6">
          {(rolesQ.data || []).map((r) => <Badge key={r.id} tone="mint">{r.name}</Badge>)}
          {!(rolesQ.data || []).length && <span className="muted small">هنوز نقش اضافه‌ای به این کاربر تخصیص داده نشده است.</span>}
        </div>
      </div>
      <SmartForm
        operation="postusers_uid_roles"
        pathParams={{ uid }}
        fields={[{ name: 'role_id', type: 'entity', entity: 'roles', label: 'انتخاب نقش برای تخصیص', required: true, full: true }]}
        onSuccess={() => rolesQ.refetch()}
        submitText="تخصیص نقش به کاربر"
      />
    </div>
  );
}
