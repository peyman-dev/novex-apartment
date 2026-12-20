import React, { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Scale, ScrollText, Plus } from 'lucide-react';
import { PageHeader } from '../../design-system/primitives.jsx';
import { CrudSection } from '../../components/CrudSection.jsx';
import { formatDate } from '../../utils/format.js';

export default function RulesPage() {
  return (
    <div className="stack-lg">
      <PageHeader
        title="آیین‌نامه ساختمان"
        subtitle="قوانین و مقررات مصوب ساختمان و مجتمع — قابل مشاهده و استناد برای تمام ساکنین و مدیران"
        icon={Scale}
      />
      <CrudSection
        listOp="getrules" searchPlaceholder="جست‌وجو در عنوان یا متن آیین‌نامه..."
        createOp="postrules" createLabel="افزودن ماده آیین‌نامه"
        createFields={[
          { name: 'title', label: 'عنوان ماده / قانون', required: true, full: true },
          { name: 'description', label: 'متن کامل قانون', type: 'textarea', required: true, rows: 4, full: true },
        ]}
        editOp="putrules_id" editPathParam="id" editLabel="ویرایش قانون"
        editFields={[
          { name: 'title', label: 'عنوان ماده / قانون', required: true, full: true },
          { name: 'description', label: 'متن کامل قانون', type: 'textarea', required: true, rows: 5, full: true },
        ]}
        deleteOp="deleterules_id" deleteConfirmMessage="آیا از حذف این ماده از آیین‌نامه مطمئن هستید؟"
        detailOp="getrules_id" detailParam="id"
        detailFields={[{ key: 'title', label: 'عنوان' }, { key: 'description', label: 'متن کامل قانون' }, { key: 'apartment_id', label: 'ساختمان (شناسه)' }]}
        columns={[
          { key: 'title', label: 'عنوان قانون', render: (r) => (
            <div className="row gap-10"><span className="activity-icon" style={{ width: 34, height: 34 }}><ScrollText size={17} /></span><span className="fw-800 fs-14">{r.title}</span></div>
          ) },
          { key: 'description', label: 'خلاصه', render: (r) => <span className="muted fs-13" style={{ display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>{r.description}</span> },
        ]}
      />
    </div>
  );
}
