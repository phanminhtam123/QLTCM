import { useEffect } from 'react';
import { X } from 'lucide-react';

interface ConfirmModalProps {
  open: boolean;
  title: string;
  message?: string;
  confirmLabel?: string;
  danger?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export function ConfirmModal({
  open,
  title,
  message,
  confirmLabel = 'Đồng ý',
  danger = false,
  onConfirm,
  onCancel,
}: ConfirmModalProps) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCancel();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open, onCancel]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ backgroundColor: 'rgba(10, 15, 25, 0.52)' }}
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onCancel();
      }}
    >
      <div
        className="w-full max-w-md p-6"
        style={{
          backgroundColor: 'var(--surface)',
          border: '1px solid var(--bd)',
          borderRadius: 'var(--radius-lg)',
          boxShadow: 'var(--sh-lg)',
        }}
      >
        <div className="flex items-start justify-between gap-3">
          <h3 className="text-base font-bold" style={{ color: 'var(--tx)' }}>
            {title}
          </h3>
          <button
            type="button"
            onClick={onCancel}
            className="app-btn-secondary px-2.5 py-1 text-xs shrink-0"
            title="Đóng cửa sổ"
          >
            <X className="w-3.5 h-3.5" />
            <span>Đóng</span>
          </button>
        </div>
        {message && (
          <p className="text-sm mt-2" style={{ color: 'var(--mut)' }}>
            {message}
          </p>
        )}
        <div className="flex items-center justify-end gap-2 mt-6">
          <button type="button" onClick={onCancel} className="app-btn-secondary">
            Hủy
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="app-btn-primary"
            style={danger ? { backgroundColor: 'var(--er)', color: '#fff' } : undefined}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
