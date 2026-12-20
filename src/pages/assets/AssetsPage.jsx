import React, { useState } from 'react';
import { Car, Box, Link2, FileBox, Pencil, Building } from 'lucide-react';
import { PageHeader, Badge, StatusBadge, SectionCard } from '../../design-system/primitives.jsx';
import { Tabs, SegmentedControl } from '../../design-system/data.jsx';
import { CrudSection } from '../../components/CrudSection.jsx';
import { dateCell } from '../../components/common.jsx';
import { toPersianDigits } from '../../utils/format.js';
import { valueLabel } from '../../utils/options.js';

export default function AssetsPage() {
  const [tab, setTab] = useState('parking');
  const [viewMode, setViewMode] = useState('table');

  return (
    <div className="stack-lg">
      <PageHeader
        title="جایگاه پارکینگ، انباری و اموال واحدها"
        subtitle="ثبت پارکینگ و انباری، تخصیص و آزادسازی جایگاه برای واحدها و مدیریت پروفایل فیزیکی"
        icon={Car}
      />
      <Tabs value={tab} onChange={setTab} items={[
        { id: 'parking', label: 'جایگاه‌های پارکینگ', icon: Car },
        { id: 'storage', label: 'انباری‌ها و باکس‌ها', icon: Box },
        { id: 'assign', label: 'تخصیص اموال به واحدها', icon: Link2 },
        { id: 'profiles', label: 'مشخصات پروفایل واحدها', icon: FileBox },
      ]} />

      {tab === 'parking' && (
        <SectionCard padded={false} title={null} className="no-head-card">
          <div style={{ padding: 18, paddingBottom: 0 }}><SegmentedControl options={[{ value: 'table', label: 'نمایش جدول' }, { value: 'cards', label: 'نمایش کارتی' }]} value={viewMode} onChange={setViewMode} /></div>
          <div style={{ paddingTop: viewMode === 'cards' ? 14 : 0, paddingBottom: viewMode === 'cards' ? 0 : 0 }}>
            {viewMode === 'table' ? <ParkingCrud /> : <ParkingCards />}
          </div>
        </SectionCard>
      )}

      {tab === 'storage' && (
        <CrudSection
          title="انباری‌ها و باکس‌های ساختمان" subtitle="فهرست از GET /storage-units/ — ثبت و ویرایش و حذف نرم انباری"
          listOp="getstorage_units" params={{ page: 1, limit: 100 }}
          createOp="poststorage_units" createLabel="ثبت انباری جدید"
          createFields={storageFields()}
          editOp="putstorage_units_id" editFields={storageFields()} editInitialValues={(r) => ({ ...r, code: r.code || '' })}
          deleteOp="deletestorage_units_id" deleteConfirmMessage="انباری برای همیشه از لیست فعال ساختمان خارج شود؟"
          columns={storageColumns()}
        />
      )}

      {tab === 'assign' && (
        <CrudSection
          title="تخصیص پارکینگ و انباری به واحدها" subtitle="بر اساس OpenAPI این بخش فقط عملیات ثبت (تخصیص) و حذف (آزادسازی) دارد و ویرایش ندارد."
          listOp="getasset_assignments" params={{ page: 1, limit: 100 }}
          createOp="postasset_assignments" createLabel="تخصیص جدید به واحد"
          createFields={[
            { name: 'unit_id', type: 'entity', entity: 'units', label: 'واحد گیرنده', required: true, full: true },
            { name: 'parking_id', type: 'entity', entity: 'parking', label: 'جایگاه پارکینگ' },
            { name: 'storage_id', type: 'entity', entity: 'storage', label: 'انباری' },
            { name: 'assigned_to_role', type: 'select', label: 'نقش دریافت‌کننده', options: [{ value: 'owner', label: 'مالک' }, { value: 'resident', label: 'ساکن' }] },
            { name: 'spot_type', type: 'select', label: 'نوع تخصیص جایگاه', options: [{ value: 'standard', label: 'استاندارد' }, { value: 'parking', label: 'پارکینگ اختصاصی' }, { value: 'storage', label: 'انباری' }] },
            { name: 'starts_on', type: 'date', label: 'تاریخ شروع تخصیص' },
            { name: 'ends_on', type: 'date', label: 'تاریخ پایان تخصیص (اختیاری)' },
          ]}
          deleteOp="deleteasset_assignments_id" deleteConfirmMessage="تخصیص این اموال به واحد پایان یافته و آزاد شود؟"
          columns={[
            { key: 'unit_title', label: 'واحد', render: (r) => <span className="fw-700">{r.unit_title || r.unit_id || '—'}</span> },
            { key: 'parking_code', label: 'پارکینگ', render: (r) => r.parking_code || <span className="muted">—</span> },
            { key: 'storage_code', label: 'انباری', render: (r) => r.storage_code || <span className="muted">—</span> },
            { key: 'assigned_to_role', label: 'نقش', render: (r) => valueLabel(r.assigned_to_role) },
            { key: 'starts_on', label: 'شروع', render: (r) => dateCell(r.starts_on) },
            { key: 'ends_on', label: 'پایان', render: (r) => dateCell(r.ends_on) },
          ]}
        />
      )}

      {tab === 'profiles' && (
        <CrudSection
          title="مشخصات پروفایل فیزیکی واحدها (/unit-profiles/)" subtitle="مشاهده متراژ و طبقه پروفایل هر واحد و ویرایش مشخصات پروفایل (PUT /unit-profiles/{unit_id}/)"
          icon={FileBox}
          listOp="getunit_profiles" params={{ page: 1, limit: 100 }}
          editOp="putunit_profiles_unit_id" editPathParam="unit_id"
          editPathFromRow={(r) => ({ unit_id: r.unit_id || r.id })}
          editFields={[
            { name: 'code', label: 'کد واحد', required: true }, { name: 'floor', type: 'number', label: 'طبقه' },
            { name: 'area_sqm', type: 'number', label: 'متراژ (متر مربع)', required: true },
          ]}
          columns={[
            { key: 'title', label: 'عنوان واحد', render: (r) => <span className="fw-700">{r.title || `واحد ${r.code}`}</span> },
            { key: 'code', label: 'کد', render: (r) => <span className="ltr">{r.code}</span> },
            { key: 'floor', label: 'طبقه', render: (r) => toPersianDigits(r.floor ?? 0) },
            { key: 'area_sqm', label: 'متراژ پروفایل', render: (r) => `${toPersianDigits(r.area_sqm || 0)} متر مربع` },
          ]}
        />
      )}
    </div>
  );
}

function parkingFields() {
  return [
    { name: 'code', label: 'کد / شماره جایگاه پارکینگ', required: true },
    { name: 'spot_type', type: 'select', label: 'نوع جایگاه', options: [{ value: 'standard', label: 'استاندارد' }, { value: 'parking', label: 'مسقف / باکس' }] },
    { name: 'floor', type: 'number', label: 'طبقه (مثلاً -1 برای منفی یک)' },
    { name: 'area_sqm', type: 'number', label: 'مساحت (متر مربع)' },
  ];
}
function storageFields() {
  return [
    { name: 'code', label: 'کد انباری / باکس', required: true },
    { name: 'floor', type: 'number', label: 'طبقه قرارگیری' },
    { name: 'area_sqm', type: 'number', label: 'مساحت (متر مربع)' },
  ];
}
function parkingColumns() {
  return [
    { key: 'code', label: 'شماره جایگاه', render: (p) => <div className="row gap-8"><span className="badge badge-blue">{p.code}</span></div> },
    { key: 'floor', label: 'طبقه', render: (p) => toPersianDigits(p.floor ?? 0) },
    { key: 'area_sqm', label: 'متراژ', render: (p) => `${toPersianDigits(p.area_sqm || 0)} متر مربع` },
    { key: 'unit_title', label: 'واحد مرتبط', render: (p) => p.unit_title || <Badge tone="gray">آزاد</Badge> },
  ];
}
function storageColumns() {
  return [
    { key: 'code', label: 'شماره انباری', render: (p) => <Badge tone="purple">{p.code}</Badge> },
    { key: 'floor', label: 'طبقه', render: (p) => toPersianDigits(p.floor ?? 0) },
    { key: 'area_sqm', label: 'متراژ', render: (p) => `${toPersianDigits(p.area_sqm || 0)} متر مربع` },
    { key: 'unit_title', label: 'واحد مرتبط', render: (p) => p.unit_title || <Badge tone="gray">تخصیص نیافته</Badge> },
  ];
}

function ParkingCrud() {
  return (
    <CrudSection
      bare
      listOp="getparking_spots" params={{ page: 1, limit: 100 }}
      createOp="postparking_spots" createLabel="ثبت جایگاه پارکینگ" createFields={parkingFields()}
      editOp="putparking_spots_id" editFields={parkingFields()}
      deleteOp="deleteparking_spots_id" deleteConfirmMessage="جایگاه پارکینگ غیرفعال (حذف نرم) شود؟"
      columns={parkingColumns()}
    />
  );
}
function ParkingCards() {
  // Uses the exact same create/edit/delete ops via CrudSection mobile view or card list — we reuse CrudSection mobileCard for rich layout.
  return (
    <CrudSection
      bare
      listOp="getparking_spots" params={{ page: 1, limit: 100 }}
      createOp="postparking_spots" createLabel="ثبت جایگاه پارکینگ" createFields={parkingFields()}
      editOp="putparking_spots_id" editFields={parkingFields()}
      deleteOp="deleteparking_spots_id"
      columns={parkingColumns()}
    />
  );
}
