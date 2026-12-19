import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  CalendarRange,
  Copy,
  Download,
  Eye,
  Home,
  LayoutGrid,
  Lock,
  Paperclip,
  Pencil,
  Plus,
  ScanLine,
  Search,
  Table2,
  Trash2,
} from 'lucide-react';
import { ColumnDef, ModuleDef, RecordItem, Session, ViewMode } from '../types';
import { fmt, getFieldLabel } from '../config/modules';
import { canEditRecord, exportModuleCSV } from '../utils/storage';
import { ModuleIcon } from './ModuleIcon';

interface ModuleViewProps {
  module: ModuleDef;
  records: RecordItem[];
  viewMode: ViewMode;
  session: Session;
  onChangeView: (view: ViewMode) => void;
  onGoHome?: () => void;
  onAdd: () => void;
  onBatchCreate?: () => void;
  onQuickScan?: () => void;
  onView: (record: RecordItem) => void;
  onEdit: (record: RecordItem) => void;
  onDuplicate: (record: RecordItem) => void;
  onDelete: (record: RecordItem) => void;
}

function renderStatusText(value: string) {
  const isOk = /^(Đã|Hoàn|Giỏi|Khá|Đạt cấp)/.test(value);
  const isWa = /^(Chờ|Đang|Kết hợp|Đạt|Dự thảo|Mới tạo|Cần bổ sung)/.test(value);
  const isEr = /^(Chưa|Yếu)/.test(value);
  const color = isOk
    ? 'var(--ok)'
    : isWa
    ? 'var(--wa)'
    : isEr
    ? 'var(--er)'
    : 'var(--tx-2)';
  return (
    <span className="font-medium" style={{ color }}>
      {value}
    </span>
  );
}

export function ModuleView({
  module,
  records,
  viewMode,
  session,
  onChangeView,
  onGoHome,
  onAdd,
  onBatchCreate,
  onQuickScan,
  onView,
  onEdit,
  onDuplicate,
  onDelete,
}: ModuleViewProps) {
  const [query, setQuery] = useState('');
  const [scope, setScope] = useState<'all' | 'mine'>('all');
  const [filterVal, setFilterVal] = useState('');

  const filterFieldDef = module.filterField
    ? module.f.find((f) => f.k === module.filterField)
    : undefined;

  const totalAttachments = useMemo(
    () =>
      records.reduce(
        (sum, r) => sum + (Array.isArray(r.attachments) ? r.attachments.length : 0),
        0
      ),
    [records]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return [...records]
      .filter((r) => {
        if (scope === 'mine' && !canEditRecord('member', session.name, module, r)) {
          return false;
        }
        if (filterVal && filterFieldDef) {
          const rawVal = String(r[filterFieldDef.k] || '');
          if (filterFieldDef.k === 'ky') {
            if (rawVal) {
              if (rawVal !== filterVal) return false;
            } else {
              // Backwards compatibility for older generated records without `ky`
              const m = filterVal.match(/^T(\d+)\/L(\d+)$/);
              const title = String(r.ten || '');
              const legacyPattern = m ? `[T${m[1]} - Kỳ ${m[2]}]` : '';
              if (!legacyPattern || !title.includes(legacyPattern)) {
                return false;
              }
            }
          } else if (rawVal !== filterVal) {
            return false;
          }
        }
        if (q) {
          const attText = Array.isArray(r.attachments)
            ? r.attachments.map((a) => `${a.name} ${a.note || ''}`).join(' ')
            : '';
          const haystack = `${JSON.stringify({ ...r, attachments: undefined })} ${attText}`.toLowerCase();
          if (!haystack.includes(q)) return false;
        }
        return true;
      })
      .sort((a, b) => (b.ts || 0) - (a.ts || 0));
  }, [records, query, scope, filterVal, filterFieldDef, session.name, module]);

  const renderCell = (col: ColumnDef, r: RecordItem) => {
    if (typeof col !== 'string') {
      return <span className="tabular-nums">{col[1](r)}</span>;
    }
    const f = module.f.find((x) => x.k === col);
    const val = r[col];
    if (val === undefined || val === '' || Array.isArray(val)) {
      return <span style={{ color: 'var(--mut)' }}>—</span>;
    }
    if (col === 'ky') {
      return (
        <span className="font-data font-semibold whitespace-nowrap" style={{ color: 'var(--ac)' }}>
          {String(val)}
        </span>
      );
    }
    if (f?.t === 'date') {
      return <span className="tabular-nums">{fmt(val)}</span>;
    }
    if (f?.t === 'num') {
      return <span className="tabular-nums">{String(val)}</span>;
    }
    if (f?.t === 'sel') {
      return renderStatusText(String(val));
    }
    return <span>{String(val)}</span>;
  };

  const addButtonLabel =
    module.id === 'bb'
      ? 'Tạo biên bản'
      : module.id === 'mc'
      ? 'Thêm minh chứng'
      : module.id === 'kh'
      ? 'Tạo kế hoạch'
      : 'Thêm mới';

  return (
    <div className="space-y-5">
      {onGoHome && (
        <div>
          <button
            type="button"
            onClick={onGoHome}
            className="inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-1.5 rounded-lg cursor-pointer transition-colors"
            style={{
              backgroundColor: 'var(--surface)',
              border: '1px solid var(--bd)',
              color: 'var(--tx-2)',
            }}
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <Home className="w-3.5 h-3.5" />
            <span>Quay về màn hình chính</span>
          </button>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex items-start gap-3">
          <div
            className="w-10 h-10 rounded-lg flex items-center justify-center shrink-0 mt-0.5"
            style={{ backgroundColor: 'var(--ac-soft)', color: 'var(--ac)' }}
          >
            <ModuleIcon iconKey={module.iconKey} className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-2xl font-bold tracking-tight" style={{ color: 'var(--tx)' }}>
              {module.t}
            </h1>
            <p className="text-xs mt-1 tabular-nums" style={{ color: 'var(--mut)' }}>
              {module.g} · {filtered.length}/{records.length} hồ sơ · {totalAttachments} minh chứng
              {session.role === 'member' && ' · Thành viên sửa/xóa hồ sơ của mình'}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {onBatchCreate && (
            <button
              type="button"
              onClick={onBatchCreate}
              className="app-btn-secondary inline-flex items-center gap-1.5 whitespace-nowrap"
            >
              <CalendarRange className="w-4 h-4" />
              Tạo nhanh 18 kỳ / năm
            </button>
          )}
          {onQuickScan && (
            <button
              type="button"
              onClick={onQuickScan}
              className="app-btn-secondary inline-flex items-center gap-1.5 whitespace-nowrap"
            >
              <ScanLine className="w-4 h-4" />
              Quét ảnh (ScanPDF)
            </button>
          )}
          <button
            type="button"
            onClick={onAdd}
            className="app-btn-primary inline-flex items-center gap-1.5 whitespace-nowrap"
          >
            <Plus className="w-4 h-4" />
            {addButtonLabel}
          </button>
        </div>
      </div>

      {/* Toolbar */}
      <div className="flex flex-wrap items-center gap-2.5">
        <div className="relative flex-1 min-w-[200px] max-w-xs">
          <Search
            className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
            style={{ color: 'var(--mut)' }}
          />
          <input
            type="text"
            className="app-input pl-9 text-sm"
            placeholder="Tìm kiếm hồ sơ, minh chứng..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>

        {module.ownerField && (
          <div
            className="inline-flex p-0.5 rounded-lg"
            style={{ backgroundColor: 'var(--surface-2)', border: '1px solid var(--bd)' }}
          >
            <button
              type="button"
              onClick={() => setScope('all')}
              className="px-2.5 py-1 text-xs font-medium rounded-md cursor-pointer transition-colors whitespace-nowrap"
              style={{
                backgroundColor: scope === 'all' ? 'var(--surface)' : 'transparent',
                color: scope === 'all' ? 'var(--tx)' : 'var(--mut)',
              }}
            >
              Tất cả
            </button>
            <button
              type="button"
              onClick={() => setScope('mine')}
              className="px-2.5 py-1 text-xs font-medium rounded-md cursor-pointer transition-colors whitespace-nowrap"
              style={{
                backgroundColor: scope === 'mine' ? 'var(--surface)' : 'transparent',
                color: scope === 'mine' ? 'var(--tx)' : 'var(--mut)',
              }}
            >
              Của tôi
            </button>
          </div>
        )}

        {filterFieldDef?.o && (
          <select
            className="app-input w-auto text-xs py-2"
            value={filterVal}
            onChange={(e) => setFilterVal(e.target.value)}
            aria-label={`Lọc theo ${filterFieldDef.l}`}
          >
            <option value="">Tất cả {filterFieldDef.l.replace(/ ?\*$/, '').toLowerCase()}</option>
            {filterFieldDef.o.map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </select>
        )}

        <div className="flex-1" />

        {filtered.length > 0 && (
          <button
            type="button"
            onClick={() => exportModuleCSV(module, filtered)}
            className="app-btn-secondary inline-flex items-center gap-1.5 text-xs py-2"
          >
            <Download className="w-3.5 h-3.5" />
            Xuất CSV
          </button>
        )}

        <div
          className="inline-flex p-0.5 rounded-lg"
          style={{ backgroundColor: 'var(--surface-2)', border: '1px solid var(--bd)' }}
        >
          <button
            type="button"
            onClick={() => onChangeView('table')}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded-md cursor-pointer transition-colors whitespace-nowrap"
            style={{
              backgroundColor: viewMode === 'table' ? 'var(--surface)' : 'transparent',
              color: viewMode === 'table' ? 'var(--ac)' : 'var(--mut)',
            }}
          >
            <Table2 className="w-3.5 h-3.5" />
            Bảng
          </button>
          <button
            type="button"
            onClick={() => onChangeView('card')}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded-md cursor-pointer transition-colors whitespace-nowrap"
            style={{
              backgroundColor: viewMode === 'card' ? 'var(--surface)' : 'transparent',
              color: viewMode === 'card' ? 'var(--ac)' : 'var(--mut)',
            }}
          >
            <LayoutGrid className="w-3.5 h-3.5" />
            Thẻ
          </button>
        </div>
      </div>

      {/* Empty State */}
      {filtered.length === 0 ? (
        <div
          className="app-card-flat py-14 px-6 text-center"
          style={{ color: 'var(--mut)' }}
        >
          <div
            className="w-12 h-12 rounded-xl flex items-center justify-center mx-auto mb-3"
            style={{ backgroundColor: 'var(--surface-2)', color: 'var(--ac)' }}
          >
            <ModuleIcon iconKey={module.iconKey} className="w-6 h-6" />
          </div>
          <p className="text-sm font-medium" style={{ color: 'var(--tx-2)' }}>
            {query || filterVal || scope === 'mine'
              ? 'Không tìm thấy hồ sơ phù hợp với bộ lọc.'
              : 'Chưa có hồ sơ nào trong mục này.'}
          </p>
          <p className="text-xs mt-1 mb-4">
            {query || filterVal || scope === 'mine'
              ? 'Hãy thử xóa bộ lọc hoặc đổi từ khóa tìm kiếm.'
              : `Nhấn “${addButtonLabel}” để bắt đầu lưu trữ hồ sơ và minh chứng.`}
          </p>
          {!query && !filterVal && (
            <button type="button" onClick={onAdd} className="app-btn-primary text-xs">
              {addButtonLabel}
            </button>
          )}
        </div>
      ) : viewMode === 'card' ? (
        /* Card View */
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filtered.map((r) => {
            const allowed = canEditRecord(session.role, session.name, module, r);
            const attCount = Array.isArray(r.attachments) ? r.attachments.length : 0;
            return (
              <div
                key={r.id}
                className="app-card-flat flex flex-col"
                style={{ padding: 'var(--card-p)' }}
              >
                <div className="flex items-start justify-between gap-2 mb-3">
                  <button
                    type="button"
                    onClick={() => onView(r)}
                    className="font-semibold text-[15px] leading-snug text-left hover:underline cursor-pointer"
                    style={{ color: 'var(--tx)' }}
                  >
                    {module.ti(r) || '(Chưa đặt tên)'}
                  </button>
                  {attCount > 0 && (
                    <span
                      className="inline-flex items-center gap-1 text-xs tabular-nums shrink-0 mt-0.5"
                      style={{ color: 'var(--ac)' }}
                      title={`${attCount} minh chứng kèm theo`}
                    >
                      <Paperclip className="w-3.5 h-3.5" />
                      {attCount}
                    </span>
                  )}
                </div>
                <div className="flex-1 divide-y" style={{ borderColor: 'var(--bd)' }}>
                  {module.c.map((col, idx) => (
                    <div
                      key={idx}
                      className="flex items-start justify-between gap-3 py-1.5 text-xs"
                      style={{ borderColor: 'var(--bd)' }}
                    >
                      <span className="shrink-0" style={{ color: 'var(--mut)' }}>
                        {getFieldLabel(module, col)}
                      </span>
                      <span className="text-right font-medium" style={{ color: 'var(--tx-2)' }}>
                        {renderCell(col, r)}
                      </span>
                    </div>
                  ))}
                </div>
                <div
                  className="mt-3 pt-3 flex items-center justify-between gap-2"
                  style={{ borderTop: '1px solid var(--bd)' }}
                >
                  <button
                    type="button"
                    onClick={() => onView(r)}
                    className="inline-flex items-center gap-1 text-xs font-medium cursor-pointer hover:underline"
                    style={{ color: 'var(--ac)' }}
                  >
                    <Eye className="w-3.5 h-3.5" />
                    Xem / In
                  </button>
                  <div className="flex items-center gap-1">
                    {allowed ? (
                      <>
                        <button
                          type="button"
                          onClick={() => onDuplicate(r)}
                          className="app-btn-secondary text-xs py-1 px-2"
                          title="Nhân bản hồ sơ"
                          aria-label="Nhân bản hồ sơ"
                        >
                          <Copy className="w-3 h-3" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onEdit(r)}
                          className="app-btn-secondary inline-flex items-center gap-1 text-xs py-1 px-2.5"
                        >
                          <Pencil className="w-3 h-3" />
                          Sửa
                        </button>
                        <button
                          type="button"
                          onClick={() => onDelete(r)}
                          className="app-btn-danger inline-flex items-center gap-1 text-xs py-1 px-2"
                          aria-label="Xóa hồ sơ"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </>
                    ) : (
                      <span
                        className="inline-flex items-center gap-1 text-[11px]"
                        style={{ color: 'var(--mut)' }}
                      >
                        <Lock className="w-3 h-3" />
                        Chỉ xem
                      </span>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        /* Table View */
        <div className="app-card-flat overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full app-table text-sm">
              <thead>
                <tr>
                  {module.c.map((col, idx) => (
                    <th key={idx}>{getFieldLabel(module, col)}</th>
                  ))}
                  <th>Minh chứng</th>
                  <th className="text-right">Thao tác</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((r) => {
                  const allowed = canEditRecord(session.role, session.name, module, r);
                  const attCount = Array.isArray(r.attachments) ? r.attachments.length : 0;
                  return (
                    <tr key={r.id}>
                      {module.c.map((col, idx) => (
                        <td key={idx} style={{ color: 'var(--tx-2)' }}>
                          {renderCell(col, r)}
                        </td>
                      ))}
                      <td>
                        <button
                          type="button"
                          onClick={() => onView(r)}
                          className="inline-flex items-center gap-1 text-xs tabular-nums cursor-pointer hover:underline whitespace-nowrap"
                          style={{ color: attCount > 0 ? 'var(--ac)' : 'var(--mut)' }}
                        >
                          <Paperclip className="w-3.5 h-3.5" />
                          <span>{attCount > 0 ? `${attCount} tệp` : '0'}</span>
                        </button>
                      </td>
                      <td className="text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => onView(r)}
                            className="app-btn-secondary text-xs py-1 px-2"
                            title="Xem chi tiết / In văn bản"
                            aria-label="Xem chi tiết"
                          >
                            <Eye className="w-3.5 h-3.5" />
                          </button>
                          {allowed ? (
                            <>
                              <button
                                type="button"
                                onClick={() => onDuplicate(r)}
                                className="app-btn-secondary text-xs py-1 px-2"
                                title="Nhân bản hồ sơ"
                                aria-label="Nhân bản"
                              >
                                <Copy className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => onEdit(r)}
                                className="app-btn-secondary text-xs py-1 px-2.5"
                              >
                                Sửa
                              </button>
                              <button
                                type="button"
                                onClick={() => onDelete(r)}
                                className="app-btn-danger text-xs py-1 px-2"
                                aria-label="Xóa"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </>
                          ) : (
                            <span
                              className="inline-flex items-center gap-1 text-xs pl-1"
                              style={{ color: 'var(--mut)' }}
                            >
                              <Lock className="w-3 h-3" />
                              Chỉ xem
                            </span>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
