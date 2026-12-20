import React, { useMemo, useState } from 'react';
import { Plus, Pencil, Trash2, Eye, RotateCw } from 'lucide-react';
import { SectionCard, Button, IconButton, ErrorState, DetailGrid } from '../design-system/primitives.jsx';
import { DataTable, FilterToolbar, Pagination } from '../design-system/data.jsx';
import { Modal, Drawer, useConfirm } from '../design-system/overlays.jsx';
import { useToast } from '../design-system/toast.jsx';
import { useList, useQuery, useData } from '../contexts/DataContext.jsx';
import { SmartForm } from './SmartForm.jsx';
import { operationMap } from '../api/client.js';
import { useDebounced } from '../hooks/useDebounced.js';
import { matchesQuery } from '../utils/format.js';

export function CrudSection(props) {
  const {
    title, subtitle, icon, bare = false,
    sectionActions, extraSectionActions,
    listOp, searchOp, params = {}, enabled = true, pageSize = 10,
    searchable = true, searchPlaceholder = 'جست‌وجو در فهرست...',
    statusOptions, filterField = 'status', filterLabelsMap,
    extraFilters, toolbarExtra, filterFn, listFilter,
    columns = [], mobileCard, rowKey, sortable = true, emptyTitle, emptyDescription,
    createOp, createLabel = 'افزودن', createFields = [], createInitialValues = {}, createPathParams = {},
    createValuesBodyBuilder, createTitle, createDescription, createSubmitText = 'ثبت و ذخیره',
    createColumns = 2, createSize = 'md', createSuccessMessage, createInvalidate = [],
    editOp, editFields = [], editPathParam = 'id', editPathFromRow, editInitialValues,
    editValuesBodyBuilder, editTitle, editLabel = 'ویرایش', editColumns = 2, editSize = 'md', editInvalidate = [],
    deleteOp, deletePathParam = 'id', deletePathFromRow, deleteConfirmMessage,
    detailOp, detailParam = 'id', detailValueFromRow, detailTitle, detailFields, detailFieldsFn,
    renderDetailExtra, detailSize = 'lg',
    rowActions, onRowClick, idKey = 'id', initialCreateOpen = false,
  } = props;

  const data = useData();
  const toast = useToast();
  const confirm = useConfirm();

  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebounced(search, 300);
  const [statusFilter, setStatusFilter] = useState('');

  const activeListOp = (searchOp && debouncedSearch.trim()) ? searchOp : listOp;
  const activeOp = operationMap[activeListOp];
  const supportsQ = Boolean(activeOp?.queryParams?.some((p) => p.name === 'q'));
  const supportsPage = Boolean(activeOp?.queryParams?.some((p) => p.name === 'page'));
  const pageLimitKey = activeOp?.queryParams?.some((p) => p.name === 'limit') ? 'limit' : 'page_size';

  const queryParams = useMemo(() => ({
    ...params,
    ...(supportsPage ? { page, [pageLimitKey]: pageSize } : {}),
    ...(supportsQ && debouncedSearch.trim() ? { q: debouncedSearch.trim() } : {}),
  }), [JSON.stringify(params), supportsPage, supportsQ, page, pageLimitKey, pageSize, debouncedSearch]);

  const q = useList(activeListOp, { params: queryParams, enabled });

  const allItems = useMemo(() => {
    let arr = q.items || [];
    if (!supportsQ && debouncedSearch.trim()) arr = arr.filter((row) => matchesQuery(row, debouncedSearch));
    if (statusFilter && filterField) arr = arr.filter((row) => String(row?.[filterField]) === String(statusFilter));
    if (listFilter) arr = arr.filter((row, idx) => listFilter(row, idx, q.items));
    if (filterFn) arr = arr.filter(filterFn);
    return arr;
  }, [q.items, supportsQ, debouncedSearch, statusFilter, filterField, listFilter, filterFn]);

  const serverPaged = Boolean(
    supportsPage && q.data && typeof q.data === 'object' && !Array.isArray(q.data)
    && (q.data.pagination || q.data.results) && q.items.length <= pageSize && !statusFilter && !filterFn && !listFilter
  );
  const displayItems = serverPaged ? allItems : allItems.slice((page - 1) * pageSize, page * pageSize);
  const displayCount = serverPaged ? Math.max(q.count || 0, allItems.length) : allItems.length;
  const displayPages = serverPaged
    ? Math.max(1, q.pages || 1, Math.ceil((q.count || allItems.length) / pageSize))
    : Math.max(1, Math.ceil(allItems.length / pageSize));
  const effectivePage = Math.min(page, Math.max(1, displayPages));

  const [detailRow, setDetailRow] = useState(null);
  const canOpenDetail = Boolean(detailOp || detailFields || renderDetailExtra);
  const detailPathId = detailRow ? (detailValueFromRow ? detailValueFromRow(detailRow) : (detailRow[detailParam] ?? detailRow[idKey] ?? detailRow.id)) : null;
  const dq = useQuery(detailOp || null, {
    params: detailRow && detailPathId !== undefined ? { [detailParam]: detailPathId } : {},
    enabled: Boolean(detailOp && detailRow && detailPathId !== null && detailPathId !== undefined && detailPathId !== ''),
    ttl: 15000,
  });
  const detailData = detailOp ? (dq.data || detailRow) : detailRow;

  const [createOpen, setCreateOpen] = useState(Boolean(initialCreateOpen));
  React.useEffect(() => { if (initialCreateOpen) setCreateOpen(true); }, [initialCreateOpen]);
  const [createPre, setCreatePre] = useState({});
  const [editRow, setEditRow] = useState(null);

  const idOf = (row) => row?.[idKey] || row?.id;
  const openCreate = (pre = {}) => { setCreatePre(pre || {}); setCreateOpen(true); };
  const runAction = async (opId, args = {}, opts = {}) => {
    try { return await data.mutate(opId, args, opts); }
    catch (err) { toast.error(err?.message || 'عملیات ناموفق بود.'); return null; }
  };
  const helpers = { openCreate, openEdit: (r) => setEditRow(r), openDetail: (r) => setDetailRow(r), refetch: q.refetch, items: allItems, rows: displayItems, runAction };
  const renderMaybeFn = (val) => (typeof val === 'function' ? val(helpers) : val);

  const handleDelete = async (row) => {
    const ok = await confirm({
      title: 'تأیید حذف',
      message: typeof deleteConfirmMessage === 'function' ? deleteConfirmMessage(row) : (deleteConfirmMessage || 'آیا از حذف این رکورد مطمئن هستید؟'),
      tone: 'danger', confirmText: 'بله، حذف شود',
    });
    if (!ok) return;
    const pp = deletePathFromRow ? deletePathFromRow(row) : { [deletePathParam]: row[deletePathParam] ?? idOf(row) };
    await runAction(deleteOp, { pathParams: pp });
  };

  const hasActions = Boolean((editOp && editFields.length) || deleteOp || rowActions || canOpenDetail);
  const finalColumns = useMemo(() => {
    if (!hasActions) return columns;
    return [...columns, {
      key: '__actions', label: 'عملیات', align: 'right',
      render: (row) => (
        <div className="actions-cell" onClick={(e) => e.stopPropagation()}>
          {rowActions ? rowActions(row, helpers) : null}
          {canOpenDetail && <IconButton icon={Eye} size="sm" variant="soft" label="مشاهده جزئیات" onClick={() => setDetailRow(row)} />}
          {editOp && editFields.length > 0 && <IconButton icon={Pencil} size="sm" variant="soft" label={editLabel} onClick={() => setEditRow(row)} />}
          {deleteOp && <IconButton icon={Trash2} size="sm" variant="danger" label="حذف" onClick={() => handleDelete(row)} />}
        </div>
      ),
    }];
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [columns, hasActions, rowActions, canOpenDetail, editOp, editFields, deleteOp, detailFields]);

  const defaultDetailTitle = detailRow ? (detailRow.title || detailRow.name || detailRow.full_name || detailRow.code || detailRow.label) : '';
  const resolvedDetailTitle = detailRow
    ? (typeof detailTitle === 'function' ? detailTitle(detailRow, detailData) : (detailTitle || defaultDetailTitle || 'جزئیات رکورد'))
    : 'جزئیات';
  const detailListFields = typeof detailFieldsFn === 'function' ? detailFieldsFn(detailData || {}) : detailFields;

  const createBtn = createOp ? <Button variant="primary" icon={Plus} onClick={() => openCreate()}>{createLabel}</Button> : null;
  const headerRight = (sectionActions || createBtn) ? (
    <div className="row gap-8 wrap justify-end">
      {renderMaybeFn(sectionActions)}
      {createBtn}
    </div>
  ) : null;

  const content = (
    <>
      <FilterToolbar
        search={search}
        onSearch={searchable ? (v) => { setSearch(v); setPage(1); } : undefined}
        placeholder={searchPlaceholder}
        resultCount={displayCount}
        filters={statusOptions && statusOptions.length ? (
          <div className="crud-status-filter">
            <select className="input-control filter-select" value={statusFilter} onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }} aria-label="فیلتر وضعیت">
              <option value="">همه وضعیت‌ها</option>
              {statusOptions.map((s) => {
                const v = typeof s === 'string' ? s : s.value;
                const l = typeof s === 'string' ? (filterLabelsMap?.[s] || s) : s.label;
                return <option key={v} value={v}>{l}</option>;
              })}
            </select>
          </div>
        ) : null}
        actions={<>
          {renderMaybeFn(toolbarExtra)}
          <IconButton icon={RotateCw} variant="soft" size="md" label="بازخوانی فهرست" onClick={() => q.refetch()} />
        </>}
      >
        {renderMaybeFn(extraFilters)}
      </FilterToolbar>
      {q.error && q.items?.length > 0 && <div className="mb-12"><ErrorState error={q.error} onRetry={q.refetch} compact /></div>}
      <DataTable
        columns={finalColumns}
        rows={displayItems}
        loading={q.loading && q.data === undefined}
        error={q.data === undefined ? q.error : null}
        onRetry={q.refetch}
        rowKey={rowKey || ((r, i) => r.id || r.unit_id || i)}
        onRowClick={onRowClick || (canOpenDetail ? (row) => setDetailRow(row) : undefined)}
        mobileCard={mobileCard}
        sortable={sortable}
        emptyTitle={emptyTitle}
        emptyDescription={emptyDescription}
        emptyAction={createOp ? createBtn : null}
      />
      <div className="mt-12">
        <Pagination page={effectivePage} pages={Math.max(1, displayPages)} count={displayCount} limit={pageSize} onChange={(p) => setPage(p)} />
      </div>
    </>
  );

  return (
    <>
      {bare ? content : <SectionCard title={title} subtitle={subtitle} icon={icon} actions={headerRight}>{content}</SectionCard>}

      <Modal open={createOpen && Boolean(createOp)} onClose={() => setCreateOpen(false)} title={createTitle || createLabel} description={createDescription} size={createSize}>
        {createOpen && createOp && (
          <SmartForm
            fields={createFields}
            operation={createOp}
            pathParams={typeof createPathParams === 'function' ? createPathParams() : createPathParams}
            initialValues={{ ...(typeof createInitialValues === 'function' ? createInitialValues() : createInitialValues), ...createPre }}
            onSuccess={() => setCreateOpen(false)}
            onCancel={() => setCreateOpen(false)}
            submitText={createSubmitText}
            valuesBodyBuilder={createValuesBodyBuilder}
            columns={createColumns}
            successMessage={createSuccessMessage}
            invalidate={createInvalidate}
          />
        )}
      </Modal>

      <Modal open={Boolean(editRow)} onClose={() => setEditRow(null)} title={editRow ? (typeof editTitle === 'function' ? editTitle(editRow) : (editTitle || editLabel)) : editLabel} size={editSize}>
        {editRow && editOp && (
          <SmartForm
            key={String(editRow[idKey] || editRow.id || editRow.unit_id)}
            fields={editFields}
            operation={editOp}
            pathParams={editPathFromRow ? editPathFromRow(editRow) : { [editPathParam]: editRow[editPathParam] ?? idOf(editRow) }}
            initialValues={editInitialValues ? editInitialValues(editRow) : editRow}
            onSuccess={() => { setEditRow(null); q.refetch(); }}
            onCancel={() => setEditRow(null)}
            valuesBodyBuilder={editValuesBodyBuilder}
            columns={editColumns}
            invalidate={editInvalidate}
          />
        )}
      </Modal>

      <Drawer open={Boolean(detailRow)} onClose={() => setDetailRow(null)} title={resolvedDetailTitle} size={detailSize}>
        {detailRow && (
          <div className="stack">
            {detailOp && dq.loading && !dq.data && <p className="muted small text-center">در حال دریافت جزئیات از سرور...</p>}
            {detailOp && dq.error && !dq.data && <ErrorState error={dq.error} onRetry={dq.refetch} compact />}
            {detailData && typeof detailData === 'object' && detailFields !== null && (
              <DetailGrid data={detailData} fields={detailListFields} />
            )}
            {detailData && renderDetailExtra && renderDetailExtra(detailData, detailRow, { ...helpers, refreshDetail: dq.refetch, close: () => setDetailRow(null), editRow: editRow })}
          </div>
        )}
      </Drawer>
    </>
  );
}
