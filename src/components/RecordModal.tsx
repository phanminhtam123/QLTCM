import React, { useEffect, useState } from 'react';
import { Save, X } from 'lucide-react';
import { Attachment, FieldDef, ModuleDef, RecordItem, Session } from '../types';
import { today } from '../config/modules';
import { AttachmentManager } from './AttachmentManager';

interface RecordModalProps {
  open: boolean;
  module: ModuleDef;
  record: RecordItem | null;
  session: Session;
  headName: string;
  memberNames: string[];
  classList: string[];
  memberCount?: number;
  onSave: (values: Record<string, string>, attachments: Attachment[]) => void;
  onClose: () => void;
}

export function RecordModal({
  open,
  module,
  record,
  session,
  headName,
  memberNames,
  classList,
  memberCount = 0,
  onSave,
  onClose,
}: RecordModalProps) {
  const [values, setValues] = useState<Record<string, string>>({});
  const [attachments, setAttachments] = useState<Attachment[]>([]);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!open) return;
    const init: Record<string, string> = {};
    for (const f of module.f) {
      if (record && record[f.k] !== undefined && !Array.isArray(record[f.k])) {
        init[f.k] = String(record[f.k]);
      } else if (module.id === 'bb' && f.k === 'chutri') {
        init[f.k] = headName || 'Phan Minh Tâm';
      } else if (module.id === 'bb' && f.k === 'thuky') {
        init[f.k] = 'Nguyễn Thị Kim Đồng';
      } else if (f.d === 'today') {
        init[f.k] = today();
      } else if (f.d === '@tt') {
        init[f.k] = headName || '';
      } else if (f.d === '@me') {
        init[f.k] = session.name || '';
      } else if (f.k === 'tong' && !record && memberCount > 0) {
        init[f.k] = String(memberCount);
      } else {
        init[f.k] = '';
      }
    }
    setValues(init);
    setAttachments(Array.isArray(record?.attachments) ? [...record!.attachments] : []);
    setError('');
  }, [open, module, record, headName, session.name, memberCount]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned: Record<string, string> = {};
    for (const f of module.f) {
      const val = (values[f.k] ?? '').trim();
      if (/\*$/.test(f.l) && !val) {
        setError(`Vui lòng nhập: ${f.l.replace(/ ?\*$/, '')}`);
        return;
      }
      cleaned[f.k] = val;
    }
    onSave(cleaned, attachments);
  };

  const renderField = (f: FieldDef) => {
    const isWide = f.t === 'area' || f.t === 'wide';
    const val = values[f.k] ?? '';
    const listId =
      f.t === 'mem' ? 'qlcm-mems-list' : f.t === 'lop' ? 'qlcm-classes-list' : undefined;

    return (
      <div key={f.k} className={isWide ? 'sm:col-span-2' : ''}>
        <label
          htmlFor={`field-${f.k}`}
          className="block text-xs font-medium mb-1"
          style={{ color: 'var(--tx-2)' }}
        >
          {f.l}
        </label>
        {f.t === 'area' ? (
          <textarea
            id={`field-${f.k}`}
            className="app-input"
            rows={module.id === 'bb' || module.id === 'kh' ? 4 : 3}
            value={val}
            placeholder={f.ph}
            onChange={(e) => setValues((prev) => ({ ...prev, [f.k]: e.target.value }))}
          />
        ) : f.t === 'sel' ? (
          <select
            id={`field-${f.k}`}
            className="app-input"
            value={val}
            onChange={(e) => setValues((prev) => ({ ...prev, [f.k]: e.target.value }))}
          >
            <option value="">— Chọn —</option>
            {(f.o || []).map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </select>
        ) : (
          <input
            id={`field-${f.k}`}
            className={`app-input ${f.t === 'num' ? 'tabular-nums' : ''}`}
            type={f.t === 'date' ? 'date' : f.t === 'num' ? 'number' : 'text'}
            min={f.t === 'num' ? '0' : undefined}
            step={f.t === 'num' ? 'any' : undefined}
            list={listId}
            placeholder={f.ph}
            value={val}
            onChange={(e) => setValues((prev) => ({ ...prev, [f.k]: e.target.value }))}
          />
        )}
      </div>
    );
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 no-print"
      style={{ backgroundColor: 'rgba(10, 15, 25, 0.52)' }}
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <form
        onSubmit={handleSubmit}
        autoComplete="off"
        className="w-full max-w-3xl max-h-[92vh] flex flex-col overflow-hidden"
        style={{
          backgroundColor: 'var(--surface)',
          border: '1px solid var(--bd)',
          borderRadius: 'var(--radius-lg)',
          boxShadow: 'var(--sh-lg)',
        }}
      >
        <div
          className="flex items-center justify-between px-6 py-4 shrink-0"
          style={{ borderBottom: '1px solid var(--bd)' }}
        >
          <div>
            <h3 className="text-base font-bold" style={{ color: 'var(--tx)' }}>
              {record ? 'Cập nhật hồ sơ' : 'Tạo hồ sơ mới'} · {module.shortT}
            </h3>
            <p className="text-xs mt-0.5" style={{ color: 'var(--mut)' }}>
              {module.t} · Có thể đính kèm ảnh, tệp hoặc liên kết minh chứng bên dưới
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="app-btn-secondary inline-flex items-center gap-1.5 text-xs py-1.5 px-3 shrink-0 whitespace-nowrap"
            aria-label="Đóng biểu mẫu"
          >
            <X className="w-3.5 h-3.5" />
            Đóng
          </button>
        </div>

        <div className="p-6 overflow-y-auto">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {module.f.map(renderField)}
          </div>

          <AttachmentManager
            attachments={attachments}
            defaultScanTitle={
              (values.ma || values.so || values.ten || module.shortT)
                .replace(/[^\p{L}\p{N}_-]+/gu, '_')
                .slice(0, 48)
            }
            onChange={(next) => {
              setAttachments(next);
              setError('');
            }}
            onError={(msg) => setError(msg)}
          />

          {error && (
            <div
              className="mt-4 px-3.5 py-2.5 text-xs font-medium"
              style={{
                borderRadius: 'var(--radius-sm)',
                backgroundColor: 'var(--er-soft)',
                color: 'var(--er)',
              }}
            >
              {error}
            </div>
          )}
        </div>

        <div
          className="flex items-center justify-between gap-2 px-6 py-4 shrink-0"
          style={{ borderTop: '1px solid var(--bd)', backgroundColor: 'var(--surface-2)' }}
        >
          <span className="text-xs tabular-nums" style={{ color: 'var(--mut)' }}>
            {attachments.length > 0
              ? `Đang đính kèm ${attachments.length} minh chứng`
              : 'Chưa đính kèm minh chứng'}
          </span>
          <div className="flex items-center gap-2">
            <button type="button" onClick={onClose} className="app-btn-secondary">
              Hủy
            </button>
            <button type="submit" className="app-btn-primary inline-flex items-center gap-1.5">
              <Save className="w-3.5 h-3.5" />
              Lưu hồ sơ
            </button>
          </div>
        </div>

        <datalist id="qlcm-mems-list">
          {memberNames.map((n) => (
            <option key={n} value={n} />
          ))}
        </datalist>
        <datalist id="qlcm-classes-list">
          {classList.map((c) => (
            <option key={c} value={c} />
          ))}
        </datalist>
      </form>
    </div>
  );
}
