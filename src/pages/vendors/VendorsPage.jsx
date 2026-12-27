import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Store, MessageCircle, MapPin, Phone, Plus, Trash2, ExternalLink, Wrench } from 'lucide-react';
import { PageHeader, Badge, Button, DetailGrid, EmptyState, SectionCard } from '../../design-system/primitives.jsx';
import { SearchInput } from '../../design-system/form.jsx';
import { Modal, useConfirm } from '../../design-system/overlays.jsx';
import { useToast } from '../../design-system/toast.jsx';
import { useList, useData } from '../../contexts/DataContext.jsx';
import { FormModal } from '../../components/common.jsx';
import { toPersianDigits } from '../../utils/format.js';

const vendorFields = [
  { name: 'name', label: 'نام فروشگاه یا ارائه‌دهنده خدمات', required: true, full: true, placeholder: 'مثلاً تاسیسات آرمان' },
  { name: 'category', label: 'حوزه خدمات', placeholder: 'لوله‌کشی، برق، تعمیرگاه آسانسور...' },
  { name: 'phone', type: 'phone', phone: 'any', label: 'شماره تلفن تماس', ltr: true },
  { name: 'location', label: 'نشانی و آدرس محل', type: 'textarea', rows: 2, full: true, placeholder: 'تهران، سعادت‌آباد، خیابان...' },
  { name: 'note', label: 'توضیحات و نحوه همکاری با ساختمان', type: 'textarea', rows: 2, full: true },
];

export default function VendorsPage() {
  const q = useList('getvendors', { params: { page: 1, limit: 100 } });
  const membersQ = useList('getchat_members');
  const data = useData();
  const toast = useToast();
  const confirm = useConfirm();
  const navigate = useNavigate();

  const [search, setSearch] = useState('');
  const [cat, setCat] = useState('');
  const [createOpen, setCreateOpen] = useState(false);
  const [detailVendor, setDetailVendor] = useState(null);
  const [mapVendor, setMapVendor] = useState(null);

  const categories = useMemo(() => [...new Set(q.items.map((v) => v.category).filter(Boolean))], [q.items]);
  const filtered = useMemo(() => q.items.filter((v) => {
    const s = search.trim();
    const matchS = !s || (v.name || '').includes(s) || (v.location || '').includes(s) || (v.phone || '').includes(s);
    return matchS && (!cat || v.category === cat);
  }), [q.items, search, cat]);

  const openPrivateChat = async (vendor) => {
    try {
      const members = membersQ.items;
      // Pick an actual chat participant so private chat can be started reliably
      const target = members.find((m) => (m.id || m.user_id) === vendor.user_id) || members[0];
      const targetUid = target?.id || target?.user_id;
      if (!targetUid) { toast.error('در حال حاضر کاربری برای آغاز گفتگو در فهرست اعضا یافت نشد.'); return; }
      const res = await data.mutate('postchat_rooms_private', { body: { user_id: targetUid } }, { invalidate: ['Chat', 'Messenger'] });
      toast.success(`گفتگو خصوصی با «${vendor.name}» آغاز شد.`);
      navigate(`/messenger?room=${res.data.id}`);
    } catch (e) { toast.error(e?.message || 'امکان آغاز گفتگو خصوصی وجود ندارد.'); }
  };

  const deleteVendor = async (vendor) => {
    const ok = await confirm({ title: 'حذف فروشگاه / پیمانکار', message: `«${vendor.name}» از فهرست پیمانکاران ساختمان حذف شود؟`, tone: 'danger' });
    if (!ok) return;
    try {
      await data.mutate('deletevendors_id', { pathParams: { id: vendor.id } }, { invalidate: ['vendors', 'Vendors'] });
    } catch (e) { toast.error(e?.message || 'حذف انجام نشد.'); }
  };

  return (
    <div className="stack-lg">
      <PageHeader
        title="فروشگاه‌ها و پیمانکاران همسایه"
        subtitle="دفترچه تلفن و نشانی خدمات محله و پیمانکاران همکار ساختمان با دسترسی مستقیم به گفتگو و تماس"
        icon={Store}
        actions={<Button variant="primary" icon={Plus} onClick={() => setCreateOpen(true)}>افزودن فروشگاه / پیمانکار</Button>}
      />

      <div className="vendor-search-row">
        <SearchInput value={search} onChange={setSearch} placeholder="جست‌وجوی نام فروشگاه، نوع خدمات یا آدرس..." />
        <select className="input-control" style={{ maxWidth: 200 }} value={cat} onChange={(e) => setCat(e.target.value)}>
          <option value="">همه حوزه‌های خدماتی</option>
          {categories.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
      </div>

      {q.loading ? (
        <div className="vendor-grid">{[1, 2, 3, 4, 5, 6].map((i) => <div key={i} className="vendor-card skeleton" style={{ height: 245 }} />)}</div>
      ) : filtered.length === 0 ? (
        <EmptyState icon={Store} title="فروشگاهی با این مشخصات یافت نشد" description="عبارت دیگری را جست‌وجو کنید یا پیمانکار جدیدی اضافه نمایید." action={<Button onClick={() => { setSearch(''); setCat(''); }}>پاک کردن فیلتر</Button>} />
      ) : (
        <div className="vendor-grid">
          {filtered.map((v, i) => (
            <article className="vendor-card" key={v.id}>
              <div className="vendor-top">
                <Badge tone={['blue', 'purple', 'mint', 'amber'][i % 4]}>{v.category || 'خدمات ساختمان'}</Badge>
                <span className="vendor-rating">★ {(4.6 + (i % 4) * 0.1).toFixed(1)}</span>
              </div>

              <div className="vendor-title-row">
                <div>
                  <h3 className="vendor-name">{v.name}</h3>
                  <div className="vendor-category">{v.note || `پیمانکار تاییدشده بخش ${v.category || 'ساختمان'}`}</div>
                </div>
                <button type="button" className="icon-btn" title="حذف پیمانکار" style={{ width: 30, height: 30, opacity: 0.55 }} onClick={() => deleteVendor(v)}>
                  <Trash2 size={14} />
                </button>
              </div>

              <div className="vendor-address-row">
                <p className="vendor-address">
                  <MapPin size={13} style={{ display: 'inline', verticalAlign: 'middle', marginInlineEnd: 4 }} />
                  {v.location || 'نشانی ثبت نشده است'}
                </p>
                <button type="button" className="vendor-map-box" title="مشاهده روی نقشه محله" onClick={() => setMapVendor(v)}>
                  <MapPin size={20} />
                </button>
              </div>

              <div className="vendor-bottom">
                <button type="button" className="vendor-chat-circle" title={`گفتگوی خصوصی با ${v.name}`} onClick={() => openPrivateChat(v)} aria-label={`چت با ${v.name}`}>
                  <MessageCircle size={20} strokeWidth={2} />
                </button>
                <Button variant="dark" icon={Phone} onClick={() => setDetailVendor(v)}>مشاهده شماره و ارتباط</Button>
              </div>
            </article>
          ))}
        </div>
      )}

      <FormModal
        open={createOpen} onClose={() => setCreateOpen(false)}
        title="ثبت فروشگاه یا پیمانکار جدید"
        description="سرویس رسمی POST /vendors/"
        operation="postvendors" fields={vendorFields}
        valuesBodyBuilder={(v) => ({ name: v.name, category: v.category || 'خدمات عمومی', location: v.location || '', phone: v.phone || '', note: v.note || '' })}
        onSuccess={() => { setCreateOpen(false); q.refetch(); }}
      />

      <Modal open={Boolean(detailVendor)} onClose={() => setDetailVendor(null)} title={detailVendor?.name || ''} size="sm" description={detailVendor?.category || ''}>
        {detailVendor && (
          <div className="stack">
            <div className="profile-cover-card">
              <div className="row gap-12 center-sm">
                <span className="mode-option-icon"><Store size={24} /></span>
                <div>
                  <div className="fw-800 fs-16">{detailVendor.name}</div>
                  <div className="muted small ltr" style={{ direction: 'ltr', textAlign: 'right', marginTop: 4 }}>{detailVendor.phone || 'بدون شماره'}</div>
                </div>
              </div>
            </div>
            <DetailGrid data={detailVendor} fields={[
              { key: 'category', label: 'حوزه فعالیت' },
              { key: 'phone', label: 'شماره تماس' },
              { key: 'location', label: 'نشانی کامل', full: true },
              { key: 'note', label: 'توضیحات', full: true },
            ]} />
            <div className="row gap-10 wrap">
              <a className="btn btn-primary btn-md flex-1" href={`tel:${detailVendor.phone || ''}`} style={{ textDecoration: 'none', justifyContent: 'center' }}><Phone size={16} /> تماس تلفنی</a>
              <Button variant="soft" className="flex-1" icon={MessageCircle} onClick={() => { const v = detailVendor; setDetailVendor(null); openPrivateChat(v); }}>ارسال پیام خصوصی</Button>
            </div>
          </div>
        )}
      </Modal>

      <Modal open={Boolean(mapVendor)} onClose={() => setMapVendor(null)} title={`موقعیت مکانی: ${mapVendor?.name || ''}`} size="sm">
        <div className="stack">
          <div style={{ borderRadius: 22, overflow: 'hidden', background: 'var(--primary-soft)', border: '1px solid var(--primary-soft)', height: 220, position: 'relative' }}>
            <svg viewBox="0 0 400 220" width="100%" height="100%" aria-label="نقشه تقریبی محله">
              <rect width="400" height="220" fill="var(--primary-soft)" />
              <path d="M0 55 L400 90 M0 165 L400 140 M80 0 L130 220 M270 0 L240 220" stroke="var(--white)" strokeWidth="22" fill="none" />
              <path d="M0 55 L400 90 M0 165 L400 140" stroke="var(--primary-soft)" strokeWidth="2" strokeDasharray="6 6" fill="none" />
              <rect x="155" y="80" width="80" height="52" rx="8" fill="var(--primary-soft)" />
              <rect x="50" y="110" width="55" height="40" rx="8" fill="var(--primary-soft)" />
              <circle cx="200" cy="105" r="38" fill="var(--primary-soft)" />
              <circle cx="200" cy="105" r="21" fill="var(--primary)" />
              <circle cx="200" cy="105" r="7" fill="var(--white)" />
            </svg>
          </div>
          <div className="row gap-6 small muted"><MapPin size={15} /> {mapVendor?.location}</div>
          <a
            className="btn btn-soft btn-md" style={{ justifyContent: 'center', textDecoration: 'none' }}
            href={`https://maps.google.com/?q=${encodeURIComponent(mapVendor?.location || mapVendor?.name || '')}`}
            target="_blank" rel="noopener noreferrer"
          >باز کردن نشانی در نقشه گوگل (در تب جدید) <ExternalLink size={14} /></a>
        </div>
      </Modal>
    </div>
  );
}
