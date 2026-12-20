import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Vote, Plus, Clock, Users, CheckCircle2, Pencil, Trash2, BarChart3, Shield } from 'lucide-react';
import { PageHeader, SectionCard, Button, Badge, StatusBadge, DetailGrid, EmptyState } from '../../design-system/primitives.jsx';
import { Modal, useConfirm } from '../../design-system/overlays.jsx';
import { useList, useQuery, useData } from '../../contexts/DataContext.jsx';
import { useToast } from '../../design-system/toast.jsx';
import { SmartForm } from '../../components/SmartForm.jsx';
import { FormModal } from '../../components/common.jsx';
import { toPersianDigits } from '../../utils/format.js';
import { addDaysIso } from '../../utils/format.js';

const pollFields = [
  { name: 'title', label: 'عنوان نظرسنجی', required: true, full: true, placeholder: 'مثلاً انتخاب رنگ نمای ساختمان' },
  { name: 'description', label: 'شرح و توضیحات رأی‌گیری', type: 'textarea', rows: 3, full: true },
  { name: 'category_id', type: 'entity', entity: 'pollCategories', label: 'دسته‌بندی نظرسنجی' },
  { name: 'options', type: 'tags', label: 'گزینه‌های رأی (حداقل ۲ گزینه با Enter وارد کنید)', required: true, full: true, placeholder: 'گزینه اول را بنویسید و Enter بزنید...' },
  { name: 'start_date', type: 'date', label: 'تاریخ شروع' },
  { name: 'end_date', type: 'date', label: 'تاریخ پایان و مهلت رأی‌گیری' },
  { name: 'audience_type', type: 'select', label: 'افراد واجد شرایط رأی', options: [{ value: 'all', label: 'همه ساکنین و مالکین' }, { value: 'resident', label: 'فقط ساکنین' }, { value: 'owner', label: 'فقط مالکین' }], defaultValue: 'all' },
  { name: 'vote_type', type: 'select', label: 'نوع رأی‌گیری', options: [{ value: 'single', label: 'انتخاب تکی' }, { value: 'multiple', label: 'انتخاب چندتایی (در صورت مجاز بودن)' }], defaultValue: 'single' },
  { name: 'selected_units', type: 'entityMulti', entity: 'units', label: 'واحدهای منتخب (اختیاری)' },
  { name: 'is_secret', type: 'switch', label: 'رأی‌گیری مخفی (ناشناس)' },
  { name: 'allow_change_vote', type: 'switch', label: 'امکان تغییر رأی تا پایان مهلت', defaultValue: true },
  { name: 'notify_start', type: 'switch', label: 'اعلان شروع نظرسنجی', defaultValue: true },
  { name: 'notify_reminder', type: 'switch', label: 'یادآوری پایان مهلت' },
  { name: 'notify_result', type: 'switch', label: 'اطلاع‌رسانی نتیجه نهایی', defaultValue: true },
];

export default function PollsPage() {
  const [params, setParams] = useSearchParams();
  const [createOpen, setCreateOpen] = useState(params.get('create') === '1');
  const [editPoll, setEditPoll] = useState(null);
  const [votePoll, setVotePoll] = useState(null);
  const [resultsPoll, setResultsPoll] = useState(null);
  const [catFilter, setCatFilter] = useState('');
  const [unitsOpen, setUnitsOpen] = useState(false);
  const data = useData();
  const toast = useToast();
  const confirm = useConfirm();

  const catsQ = useList('getpolls_categories', { params: { page: 1, page_size: 50 } });
  const pollsQ = useList('getpolls', { params: { page: 1, page_size: 100 } });

  useEffect(() => {
    if (params.get('create') === '1') {
      setCreateOpen(true);
      const next = new URLSearchParams(params); next.delete('create');
      setParams(next, { replace: true });
    }
  }, [params, setParams]);

  const filteredPolls = catFilter
    ? pollsQ.items.filter((p) => p.category?.id === catFilter || (p.category?.name === catsQ.items.find((c) => c.id === catFilter)?.name))
    : pollsQ.items;

  const deletePoll = async (p) => {
    const ok = await confirm({ title: 'حذف نظرسنجی', message: `نظرسنجی «${p.title}» به‌همراه رأی‌های آن حذف شود؟`, tone: 'danger' });
    if (!ok) return;
    try { await data.mutate('deletepolls_id', { pathParams: { id: p.id } }); } catch (e) { toast.error(e?.message || 'حذف انجام نشد.'); }
  };

  return (
    <div className="stack-lg">
      <PageHeader
        title="نظرسنجی‌ها و تصمیم‌گیری‌های مشترک"
        subtitle="شرکت در رأی‌گیری‌های ساختمان، مشاهده نتایج به‌صورت شفاف و تعریف نظرسنجی جدید"
        icon={Vote}
        actions={<>
          <Button variant="outline" icon={Users} onClick={() => setUnitsOpen(true)}>واحدهای واجد شرایط (/polls/units/)</Button>
          <Button variant="primary" icon={Plus} onClick={() => setCreateOpen(true)}>ساخت نظرسنجی جدید</Button>
        </>}
      />

      <div className="row wrap gap-8">
        <Button size="sm" variant={!catFilter ? 'primary' : 'soft'} onClick={() => setCatFilter('')}>همه دسته‌ها</Button>
        {catsQ.items.map((c) => (
          <Button key={c.id} size="sm" variant={catFilter === c.id ? 'primary' : 'soft'} onClick={() => setCatFilter(c.id)}>{c.name}</Button>
        ))}
      </div>

      {pollsQ.loading ? (
        <div className="poll-grid">{[1, 2, 3, 4].map((i) => <div key={i} className="poll-card skeleton" style={{ height: 270 }} />)}</div>
      ) : filteredPolls.length === 0 ? (
        <EmptyState icon={Vote} title="نظرسنجی‌ای در این دسته یافت نشد" />
      ) : (
        <div className="poll-grid">
          {filteredPolls.map((p) => (
            <article className="poll-card stack" key={p.id}>
              <div className="between wrap gap-8">
                <div className="row gap-6 wrap">
                  {p.category?.name && <Badge tone="purple">{p.category.name}</Badge>}
                  <Badge tone={p.status === 'active' ? 'mint' : 'gray'}>{p.status === 'active' ? 'فعال و در حال رأی‌گیری' : p.status}</Badge>
                  {p.is_secret && <Badge tone="amber"><Shield size={11} /> مخفی</Badge>}
                </div>
                <div className="row gap-4">
                  <button type="button" className="icon-btn" style={{ width: 30, height: 30 }} title="ویرایش نظرسنجی" onClick={() => setEditPoll(p)}><Pencil size={14} /></button>
                  <button type="button" className="icon-btn" style={{ width: 30, height: 30 }} title="حذف نظرسنجی" onClick={() => deletePoll(p)}><Trash2 size={14} /></button>
                </div>
              </div>

              <div>
                <h3 className="fw-800 fs-18">{p.title}</h3>
                <p className="muted small mt-6" style={{ lineHeight: 1.85 }}>{p.description}</p>
              </div>

              <div className="stack">
                {(p.options || []).slice(0, 4).map((opt) => (
                  <div className="poll-option" key={opt.id} style={{ cursor: 'default' }}>
                    <span className="poll-option-bar" style={{ width: `${opt.percent || 0}%` }} />
                    <span>{opt.option}</span>
                    <span className="fw-700">{toPersianDigits(opt.percent || 0)}٪</span>
                  </div>
                ))}
              </div>

              <div className="between small muted wrap">
                <span className="row gap-4"><Clock size={14} /> {p.remaining_time_text || '—'}</span>
                <span>تا مهلت: {p.deadline_jalali || p.deadline || '—'}</span>
              </div>

              <div className="row gap-8 wrap">
                <Button size="sm" variant="primary" icon={Vote} onClick={() => setVotePoll(p)}>{p.is_voted ? 'مشاهده / تغییر رأی' : 'شرکت در رأی‌گیری'}</Button>
                <Button size="sm" variant="soft" icon={BarChart3} onClick={() => setResultsPoll(p)}>نتایج کامل ({toPersianDigits(p.results_summary?.total_votes || 0)} رأی)</Button>
              </div>
            </article>
          ))}
        </div>
      )}

      <FormModal
        open={createOpen} onClose={() => setCreateOpen(false)}
        title="ایجاد نظرسنجی جدید" size="lg"
        description="سرویس POST /polls/ — گزینه‌ها را با فشردن Enter اضافه کنید (حداقل ۲ گزینه الزامی است)."
        operation="postpolls" fields={pollFields} initialValues={{ end_date: addDaysIso(7) }}
        onSuccess={() => setCreateOpen(false)}
      />

      <FormModal
        open={Boolean(editPoll)} onClose={() => setEditPoll(null)}
        title={`ویرایش نظرسنجی: ${editPoll?.title || ''}`}
        operation="putpolls_id" pathParams={{ id: editPoll?.id }} size="lg"
        initialValues={editPoll ? { title: editPoll.title, description: editPoll.description, end_date: editPoll.deadline, allow_change_vote: editPoll.allow_change_vote, is_secret: editPoll.is_secret, options: (editPoll.options || []).map((o) => o.option) } : {}}
        fields={pollFields.filter((f) => ['title', 'description', 'end_date', 'allow_change_vote', 'is_secret', 'options'].includes(f.name))}
        onSuccess={() => setEditPoll(null)}
      />

      <Modal open={Boolean(votePoll)} onClose={() => setVotePoll(null)} title={`رأی‌گیری: ${votePoll?.title || ''}`} description="دریافت گزینه‌های به‌روز از GET /polls/{id}/ و ارسال رأی با POST /polls/{id}/votes/">
        {votePoll && <VoteBox pollId={votePoll.id} onClose={() => setVotePoll(null)} />}
      </Modal>

      <Modal open={Boolean(resultsPoll)} onClose={() => setResultsPoll(null)} title={`نتایج نظرسنجی: ${resultsPoll?.title || ''}`} description="سرویس رسمی GET /polls/{id}/results/">
        {resultsPoll && <ResultsBox pollId={resultsPoll.id} />}
      </Modal>

      <Modal open={unitsOpen} onClose={() => setUnitsOpen(false)} title="واحدهای واجد شرایط شرکت در نظرسنجی" size="lg">
        <UnitsEligibleList />
      </Modal>
    </div>
  );
}

function VoteBox({ pollId, onClose }) {
  const q = useQuery('getpolls_id', { params: { id: pollId }, ttl: 0 });
  const data = useData();
  const toast = useToast();
  const [selected, setSelected] = useState([]);
  const [busy, setBusy] = useState(false);

  const p = q.data || {};
  const multi = p.vote_type === 'multiple';
  const opts = p.options || [];

  const toggle = (optId) => {
    if (multi) setSelected((prev) => prev.includes(optId) ? prev.filter((x) => x !== optId) : [...prev, optId]);
    else setSelected([optId]);
  };

  const submitVote = async () => {
    if (!selected.length) { toast.error('لطفاً ابتدا یک گزینه را انتخاب کنید.'); return; }
    setBusy(true);
    try {
      await data.mutate('postpolls_id_votes', { pathParams: { id: pollId }, body: { option_ids: selected } });
      onClose();
    } catch (e) { toast.error(e?.fieldErrors?.option_ids?.[0] || e?.message || 'ثبت رأی انجام نشد.'); }
    finally { setBusy(false); }
  };

  if (q.loading && !q.data) return <p className="muted">در حال بارگذاری گزینه‌ها...</p>;
  return (
    <div className="stack">
      <p className="muted small">{p.description}</p>
      {opts.map((opt) => (
        <button key={opt.id} type="button" className={`poll-option ${selected.includes(opt.id) ? 'selected' : ''}`} onClick={() => toggle(opt.id)}>
          <span>{opt.option}</span>
          <span>{selected.includes(opt.id) ? '✓ انتخاب شد' : 'انتخاب'}</span>
        </button>
      ))}
      <div className="row justify-between small muted">
        <span>{p.remaining_time_text || ''}</span>
        <span>{p.allow_change_vote === false ? 'امکان تغییر رأی وجود ندارد' : 'امکان تغییر رأی فعال است'}</span>
      </div>
      <Button variant="primary" fullWidth loading={busy} onClick={submitVote} icon={CheckCircle2}>ثبت رأی من</Button>
    </div>
  );
}

function ResultsBox({ pollId }) {
  const q = useQuery('getpolls_id_results', { params: { id: pollId }, ttl: 0 });
  const p = q.data || {};
  return (
    <div className="stack">
      <DetailGrid data={p} fields={[{ key: 'title', label: 'عنوان نظرسنجی' }]} />
      {(p.options || []).map((opt) => (
        <div key={opt.id} className="poll-option" style={{ cursor: 'default' }}>
          <span className="poll-option-bar" style={{ width: `${opt.percent || 0}%` }} />
          <span>{opt.option}</span>
          <span className="fw-800">{toPersianDigits(opt.percent || 0)}٪</span>
        </div>
      ))}
      <p className="muted small">مجموع رأی‌های ثبت‌شده: {toPersianDigits(p.results_summary?.total_votes || 0)}</p>
    </div>
  );
}

function UnitsEligibleList() {
  const q = useList('getpolls_units', { params: { page: 1, page_size: 100 } });
  return (
    <div className="row wrap gap-8">
      {q.items.map((u) => <Badge key={u.id} tone="blue">{u.title}</Badge>)}
    </div>
  );
}
