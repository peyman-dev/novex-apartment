import React, { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Wrench, Plus, LayoutGrid, Table2, MessageSquare, Paperclip, Send, Tag, User, AlertTriangle } from 'lucide-react';
import { PageHeader, SectionCard, Button, Badge, StatusBadge, Avatar, DetailGrid, EmptyState } from '../../design-system/primitives.jsx';
import { Tabs, SegmentedControl, DataTable, FilterToolbar } from '../../design-system/data.jsx';
import { SearchInput } from '../../design-system/form.jsx';
import { Modal } from '../../design-system/overlays.jsx';
import { useList, useQuery, useData } from '../../contexts/DataContext.jsx';
import { SmartForm } from '../../components/SmartForm.jsx';
import { FormModal, moneyCell, dateCell } from '../../components/common.jsx';
import { formatMoney, formatDateTime, toPersianDigits, fileToDataUrl } from '../../utils/format.js';
import { TICKET_STATUS_OPTS, PRIORITY_OPTS, valueLabel } from '../../utils/options.js';
import { statusLabel } from '../../utils/labels.js';
import { resolveMediaUrl } from '../../api/client.js';

const ticketFields = [
  { name: 'title', label: 'عنوان مشکل / خرابی', required: true, full: true, placeholder: 'مثلاً آب‌بندی شیر اصلی موتورخانه' },
  { name: 'category_id', type: 'entity', entity: 'categories', label: 'دسته‌بندی خرابی' },
  { name: 'unit_id', type: 'entity', entity: 'units', label: 'واحد متاثر (در صورت مربوط به فضای مشترک خالی بگذارید)' },
  { name: 'priority', type: 'select', label: 'درجه اهمیت', options: PRIORITY_OPTS, defaultValue: 'medium' },
  { name: 'description', type: 'textarea', label: 'شرح دقیق مشکل', rows: 4, full: true, required: true },
];

export default function MaintenancePage() {
  const [params, setParams] = useSearchParams();
  const [createOpen, setCreateOpen] = useState(params.get('create') === '1');
  const [viewMode, setViewMode] = useState('board');
  const [selectedId, setSelectedId] = useState(null);

  useEffect(() => {
    if (params.get('create') === '1') {
      setCreateOpen(true);
      const next = new URLSearchParams(params); next.delete('create');
      setParams(next, { replace: true });
    }
  }, [params, setParams]);

  return (
    <div className="stack-lg">
      <PageHeader
        title="تیکت‌های تعمیرات و نگهداری"
        subtitle="مدیریت درخواست‌های فنی، پیگیری وضعیت بر اساس اولویت، ثبت یادداشت و ضمیمه تصویر خرابی"
        icon={Wrench}
        actions={<Button variant="primary" icon={Plus} onClick={() => setCreateOpen(true)}>ثبت تیکت خرابی جدید</Button>}
      />

      <div className="between wrap mb-12">
        <SegmentedControl
          options={[{ value: 'board', label: 'تابلوی کاری', icon: LayoutGrid }, { value: 'table', label: 'نمایش جدولی', icon: Table2 }]}
          value={viewMode} onChange={setViewMode}
        />
      </div>

      {viewMode === 'board' ? <TicketBoard onOpen={(t) => setSelectedId(t.id)} /> : <TicketTable onOpen={(t) => setSelectedId(t.id)} />}

      <SectionCard title="دسته‌بندی‌های فنی تعمیرات" subtitle="دسته‌بندی خدمات فنی ساختمان">
        <MaintenanceCategoriesBox />
      </SectionCard>

      <FormModal
        open={createOpen} onClose={() => setCreateOpen(false)}
        title="ثبت درخواست تعمیرات جدید"
        description="تیکت پس از ثبت با وضعیت «باز» وارد تابلو می‌شود."
        operation="postmaintenance_tickets" fields={ticketFields} size="lg"        onSuccess={() => setCreateOpen(false)}
      />

      <Modal open={Boolean(selectedId)} onClose={() => setSelectedId(null)} title="جزئیات و پیگیری تیکت تعمیرات" size="lg">
        {selectedId && <TicketDetailModal ticketId={selectedId} />}
      </Modal>
    </div>
  );
}

function TicketBoard({ onOpen }) {
  const q = useList('getmaintenance_tickets', { params: { page: 1, limit: 100 } });
  const catsQ = useList('getmaintenance_categories', { params: { page: 1, limit: 100 } });
  const [search, setSearch] = useState('');
  const [catFilter, setCatFilter] = useState('');

  const catMap = useMemo(() => {
    const m = {};
    for (const c of catsQ.items) m[c.id] = c.name;
    return m;
  }, [catsQ.items]);

  const filtered = useMemo(() => q.items.filter((t) => {
    if (search && !(t.title || '').includes(search) && !(t.description || '').includes(search)) return false;
    if (catFilter && t.category_id !== catFilter) return false;
    return true;
  }), [q.items, search, catFilter]);

  const lanes = ['open', 'in_progress', 'waiting', 'resolved'];

  return (
    <div className="stack">
      <div className="row wrap gap-10 mb-12">
        <SearchInput value={search} onChange={setSearch} placeholder="فیلتر سریع تیکت‌ها..." style={{ flex: 1, maxWidth: 360 }} />
        <select className="input-control" style={{ maxWidth: 230 }} value={catFilter} onChange={(e) => setCatFilter(e.target.value)}>
          <option value="">همه دسته‌بندی‌ها</option>
          {catsQ.items.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
      </div>
      <div className="ticket-board">
        {lanes.map((status, idx) => {
          const items = filtered.filter((t) => status === 'open' ? ['open', 'pending'].includes(t.status) : t.status === status);
          const opts = TICKET_STATUS_OPTS.find((o) => o.value === status);
          return (
            <div className="ticket-lane" key={status}>
              <div className="ticket-lane-head">
                <span>{opts?.label || status}</span>
                <Badge tone={idx === 0 ? 'blue' : idx === 1 ? 'amber' : idx === 2 ? 'purple' : 'mint'}>{toPersianDigits(items.length)}</Badge>
              </div>
              {items.length === 0 ? <p className="muted small text-center" style={{ padding: 14 }}>موردی نیست</p> : items.map((t) => (
                <div key={t.id} className="ticket-mini-card" onClick={() => onOpen(t)}>
                  <div className={`priority-strip priority-${t.priority || 'medium'}`} />
                  <div className="between small muted">
                    <span>{t.category_name || catMap[t.category_id] || t.category || 'فنی'}</span>
                    <Badge tone={t.priority === 'high' || t.priority === 'urgent' ? 'red' : 'blue'}>{valueLabel(t.priority)}</Badge>
                  </div>
                  <div className="ticket-mini-title">{t.title}</div>
                  <div className="muted small" style={{ fontSize: 11 }}>{t.unit_title || 'فضای مشترک'}</div>
                  <div className="between mt-8 small muted" style={{ fontSize: 10.5 }}>
                    <span className="row gap-4"><MessageSquare size={12} /> {toPersianDigits((t.comments || []).length)}</span>
                    <span>{toPersianDigits(formatDateTime(t.created_at).slice(0, 12))}</span>
                  </div>
                </div>
              ))}
            </div>
          );
        })}
      </div>
    </div>
  );
}

function TicketTable({ onOpen }) {
  return (
    <CrudSectionInline onOpen={onOpen} />
  );
}

function CrudSectionInline({ onOpen }) {
  return (
    <SectionCard title="جدول درخواست‌های تعمیرات">
      <DataTableOp onOpen={onOpen} />
    </SectionCard>
  );
}

function DataTableOp({ onOpen }) {
  const q = useList('getmaintenance_tickets', { params: { page: 1, limit: 100 } });
  return (
    <DataTable
      loading={q.loading}
      rows={q.items}
      onRowClick={onOpen}
      columns={[
        { key: 'title', label: 'عنوان', render: (t) => <span className="fw-700">{t.title}</span> },
        { key: 'unit_title', label: 'واحد', render: (t) => t.unit_title || 'فضای مشترک' },
        { key: 'priority', label: 'اولویت', render: (t) => <Badge tone={t.priority === 'high' || t.priority === 'urgent' ? 'red' : 'amber'}>{valueLabel(t.priority)}</Badge> },
        { key: 'status', label: 'وضعیت', render: (t) => <StatusBadge status={t.status} label={statusLabel(t.status)} /> },
        { key: 'cost', label: 'هزینه تعمیر', render: (t) => t.cost ? moneyCell(t.cost) : '—' },
      ]}
    />
  );
}

function MaintenanceCategoriesBox() {
  const [open, setOpen] = useState(false);
  const q = useList('getmaintenance_categories', { params: { page: 1, limit: 100 } });
  return (
    <div className="stack">
      <div className="between wrap">
        <div className="row wrap gap-8">
          {q.items.map((c) => <Badge key={c.id} tone="blue">{c.name}</Badge>)}
        </div>
        <Button size="sm" variant="soft" icon={Tag} onClick={() => setOpen(true)}>افزودن دسته فنی</Button>
      </div>
      <FormModal
        open={open} onClose={() => setOpen(false)} title="افزودن دسته‌بندی تعمیرات"
        operation="postmaintenance_categories"
        fields={[{ name: 'name', label: 'نام دسته', required: true }, { name: 'description', label: 'توضیحات', full: true }]}
        onSuccess={() => { setOpen(false); q.refetch(); }}
      />
    </div>
  );
}

function TicketDetailModal({ ticketId }) {
  const data = useData();
  const toast = useToastHook();
  const detailQ = useQuery('getmaintenance_tickets_id', { params: { id: ticketId } });
  const [comment, setComment] = useState('');
  const [busy, setBusy] = useState(false);
  const [uploadBusy, setUploadBusy] = useState(false);
  const t = detailQ.data || {};
  const comments = t.comments || [];
  const attachments = t.attachments || [];

  const addComment = async () => {
    if (!comment.trim()) return;
    setBusy(true);
    try {
      await data.mutate('postmaintenance_tickets_id_comments', { pathParams: { id: ticketId }, body: { body: comment.trim() } }, { invalidate: ['Maintenance', 'maintenance'] });
      setComment('');
      detailQ.refetch();
    } catch (e) { toast.error(e?.message || 'ثبت پیام انجام نشد.'); }
    finally { setBusy(false); }
  };

  const onPickFile = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) { toast.error('حجم فایل باید کمتر از ۲ مگابایت باشد.'); return; }
    setUploadBusy(true);
    try {
      const dataUrl = await fileToDataUrl(file);
      await data.mutate('postmaintenance_tickets_id_attachments', { pathParams: { id: ticketId }, body: { attachments: [dataUrl] } }, { invalidate: ['Maintenance'] });
      detailQ.refetch();
    } catch (err) { toast.error(err?.message || 'آپلود پیوست انجام نشد.'); }
    finally { setUploadBusy(false); e.target.value = ''; }
  };

  return (
    <div className="stack">
      <div className="between wrap gap-8">
        <div className="row gap-8 wrap">
          <StatusBadge status={t.status} label={statusLabel(t.status)} />
          <Badge tone="blue">اولویت: {valueLabel(t.priority)}</Badge>
        </div>
        <span className="muted small">{formatDateTime(t.created_at)}</span>
      </div>

      <DetailGrid data={t} fields={[
        { key: 'title', label: 'عنوان' }, { key: 'unit_title', label: 'واحد' },
        { key: 'cost', label: 'هزینه تعمیر', render: (d) => moneyCell(d.cost || 0) },
      ]} />
      <p className="text-main fs-13" style={{ lineHeight: 1.9 }}>{t.description}</p>

      <SectionCard title="تغییر وضعیت یا ویرایش تیکت" icon={Wrench} style={{ background: '#fafbff' }}>
        <SmartForm
          operation="putmaintenance_tickets_id" pathParams={{ id: ticketId }}
          key={t.updated_at || ticketId + String(t.status) + String(t.cost)}
          initialValues={{ title: t.title || '', description: t.description || '', status: t.status || 'open', priority: t.priority || 'medium', cost: t.cost || 0, category_id: t.category_id || '' }}
          fields={[
            { name: 'status', type: 'select', label: 'وضعیت پیگیری', options: TICKET_STATUS_OPTS },
            { name: 'priority', type: 'select', label: 'اولویت', options: PRIORITY_OPTS },
            { name: 'cost', type: 'money', label: 'هزینه تمام‌شده تعمیر (ریال)', full: false },
            { name: 'description', label: 'شرح', type: 'textarea', rows: 2 },
          ]}
          onSuccess={() => detailQ.refetch()}
          submitText="به‌روزرسانی تیکت"
          columns={3}
        />
      </SectionCard>

      <div>
        <h4 className="fw-800 fs-14 mb-12">پیام‌ها و یادداشت‌های پیگیری ({toPersianDigits(comments.length)})</h4>
        <div className="stack mb-12" style={{ maxHeight: 210, overflowY: 'auto' }}>
          {comments.length === 0 ? <p className="muted small">هنوز پیامی ثبت نشده است.</p> : comments.map((c, i) => (
            <div key={i} className="card card-padded small" style={{ background: '#f8f9ff', borderRadius: 14 }}>
              {typeof c === 'string' ? c : (c.body || c.text || c.content || c.title || c.message || 'پیام بدون متن')}
            </div>
          ))}
        </div>
        <div className="row gap-8 align-end">
          <textarea className="input-control" style={{ minHeight: 44, height: 44 }} placeholder="نظر یا نتیجه بررسی خود را بنویسید..." value={comment} onChange={(e) => setComment(e.target.value)} />
          <Button variant="primary" icon={Send} loading={busy} onClick={addComment}>ارسال</Button>
        </div>
      </div>

      <div>
        <div className="between wrap mb-8">
          <h4 className="fw-800 fs-14">پیوست‌ها و تصاویر خرابی ({toPersianDigits(attachments.length)})</h4>
          <label className="btn btn-soft btn-sm" style={{ cursor: 'pointer' }}>
            <Paperclip size={14} /> {uploadBusy ? 'در حال آپلود...' : 'افزودن تصویر / فایل'}
            <input type="file" accept="image/*" hidden onChange={onPickFile} disabled={uploadBusy} />
          </label>
        </div>
        {attachments.length > 0 && (
          <div className="row wrap gap-8">
            {attachments.map((a, i) => {
              const resolved = resolveMediaUrl(typeof a === 'string' ? a : (a?.url || a?.file || a?.attachment || ''));
              const isImage = Boolean(resolved) && (/^data:image\//i.test(resolved) || /^blob:/i.test(resolved) || /\.(png|jpe?g|gif|webp|bmp|svg)(\?|$)/i.test(resolved) || resolved.includes('/media/'));
              return isImage
                ? <a key={i} href={resolved} target="_blank" rel="noreferrer"><img src={resolved} alt="پیوست" style={{ width: 110, height: 90, objectFit: 'cover', borderRadius: 12, border: '1px solid #e7e9f7' }} /></a>
                : resolved
                  ? <a key={i} href={resolved} target="_blank" rel="noreferrer" style={{ textDecoration: 'none' }}><Badge tone="gray">فایل ضمیمه {toPersianDigits(i + 1)}</Badge></a>
                  : <Badge key={i} tone="gray">فایل ضمیمه {toPersianDigits(i + 1)}</Badge>;
            })}
          </div>
        )}
      </div>
    </div>
  );
}

import { useToast as useToastHook } from '../../design-system/toast.jsx';
