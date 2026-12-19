import { useEffect } from 'react';
import {
  Check,
  Columns2,
  LayoutGrid,
  Monitor,
  Moon,
  PanelLeft,
  PanelTop,
  RotateCcw,
  Sun,
  Table2,
  X,
} from 'lucide-react';
import {
  DensityKey,
  FontFamilyKey,
  FontSizeKey,
  LayoutMode,
  RadiusKey,
  SidebarStyle,
  ThemeMode,
  UIPrefs,
  ViewMode,
} from '../types';
import { ACCENT_OPTIONS } from '../config/modules';
import { DEFAULT_STATE } from '../utils/storage';

interface ThemePanelProps {
  open: boolean;
  ui: UIPrefs;
  onChange: (patch: Partial<UIPrefs>) => void;
  onClose: () => void;
}

export function ThemePanel({ open, ui, onChange, onClose }: ThemePanelProps) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const modes: { key: ThemeMode; label: string; icon: typeof Sun }[] = [
    { key: 'auto', label: 'Tự động', icon: Monitor },
    { key: 'light', label: 'Sáng', icon: Sun },
    { key: 'dark', label: 'Tối', icon: Moon },
  ];

  const layouts: { key: LayoutMode; label: string; icon: typeof PanelLeft }[] = [
    { key: 'sidebar', label: 'Thanh bên', icon: PanelLeft },
    { key: 'compact', label: 'Thu gọn', icon: Columns2 },
    { key: 'topbar', label: 'Thanh trên', icon: PanelTop },
  ];

  const sidebarStyles: { key: SidebarStyle; label: string }[] = [
    { key: 'accent', label: 'Theo màu chủ đạo' },
    { key: 'surface', label: 'Nền sáng / tối' },
    { key: 'dark', label: 'Đêm sâu' },
  ];

  const fonts: { key: FontFamilyKey; label: string; preview: string }[] = [
    { key: 'be-vietnam', label: 'Be Vietnam Pro', preview: 'Hiện đại, rõ nét' },
    { key: 'jakarta', label: 'Plus Jakarta Sans', preview: 'Trẻ trung, gọn gàng' },
    { key: 'serif', label: 'Source Serif 4', preview: 'Trang trọng, học thuật' },
  ];

  const fontSizes: { key: FontSizeKey; label: string }[] = [
    { key: 'sm', label: 'Nhỏ' },
    { key: 'md', label: 'Vừa' },
    { key: 'lg', label: 'Lớn' },
  ];

  const densities: { key: DensityKey; label: string }[] = [
    { key: 'comfortable', label: 'Thoải mái' },
    { key: 'compact', label: 'Gọn gàng' },
  ];

  const radii: { key: RadiusKey; label: string }[] = [
    { key: 'sharp', label: 'Vuông vắn' },
    { key: 'default', label: 'Cân đối' },
    { key: 'soft', label: 'Mềm mại' },
  ];

  const views: { key: ViewMode; label: string; icon: typeof Table2 }[] = [
    { key: 'table', label: 'Dạng bảng', icon: Table2 },
    { key: 'card', label: 'Dạng thẻ', icon: LayoutGrid },
  ];

  const segmentBtn = (active: boolean) => ({
    backgroundColor: active ? 'var(--ac-soft)' : 'var(--surface)',
    color: active ? 'var(--ac)' : 'var(--tx-2)',
    border: active ? '1px solid var(--ac)' : '1px solid var(--bd-strong)',
    borderRadius: 'var(--radius-sm)',
  });

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      style={{ backgroundColor: 'rgba(10, 15, 25, 0.45)' }}
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className="w-full max-w-sm h-full flex flex-col overflow-hidden"
        style={{
          backgroundColor: 'var(--surface)',
          borderLeft: '1px solid var(--bd)',
          boxShadow: 'var(--sh-lg)',
        }}
      >
        <div
          className="flex items-center justify-between px-5 py-4 shrink-0"
          style={{ borderBottom: '1px solid var(--bd)' }}
        >
          <div>
            <h3 className="text-base font-bold" style={{ color: 'var(--tx)' }}>
              Tùy chỉnh giao diện
            </h3>
            <p className="text-xs mt-0.5" style={{ color: 'var(--mut)' }}>
              Áp dụng ngay và tự lưu cho thiết bị này
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="app-btn-secondary inline-flex items-center gap-1.5 text-xs py-1.5 px-3 shrink-0 whitespace-nowrap"
            aria-label="Đóng bảng giao diện"
          >
            <X className="w-3.5 h-3.5" />
            Đóng
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-6">
          {/* Mode */}
          <div>
            <div className="text-xs font-semibold mb-2.5" style={{ color: 'var(--tx-2)' }}>
              Chế độ sáng / tối
            </div>
            <div className="grid grid-cols-3 gap-2">
              {modes.map(({ key, label, icon: Icon }) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => onChange({ mode: key })}
                  className="flex items-center justify-center gap-1.5 px-2.5 py-2 text-xs font-medium cursor-pointer transition-colors"
                  style={segmentBtn(ui.mode === key)}
                >
                  <Icon className="w-3.5 h-3.5 shrink-0" />
                  <span className="whitespace-nowrap">{label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Accent Colors */}
          <div>
            <div className="text-xs font-semibold mb-2.5" style={{ color: 'var(--tx-2)' }}>
              Bảng màu chủ đạo ({ACCENT_OPTIONS.length} tông màu)
            </div>
            <div className="grid grid-cols-2 gap-2">
              {ACCENT_OPTIONS.map((opt) => {
                const active = ui.ac === opt.key;
                return (
                  <button
                    key={opt.key}
                    type="button"
                    onClick={() => onChange({ ac: opt.key })}
                    className="flex items-center gap-2.5 px-3 py-2 text-xs font-medium cursor-pointer transition-all"
                    style={segmentBtn(active)}
                  >
                    <span
                      className="w-5 h-5 rounded-full shrink-0 flex items-center justify-center"
                      style={{
                        background: `linear-gradient(135deg, ${opt.swatch}, ${opt.swatch2})`,
                      }}
                    >
                      {active && <Check className="w-3 h-3 text-white" />}
                    </span>
                    <span className="truncate">{opt.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Layout */}
          <div>
            <div className="text-xs font-semibold mb-2.5" style={{ color: 'var(--tx-2)' }}>
              Bố cục điều hướng
            </div>
            <div className="grid grid-cols-3 gap-2">
              {layouts.map(({ key, label, icon: Icon }) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => onChange({ layout: key })}
                  className="flex flex-col items-center justify-center gap-1.5 px-2 py-2.5 text-xs font-medium cursor-pointer transition-colors"
                  style={segmentBtn(ui.layout === key)}
                >
                  <Icon className="w-4 h-4" />
                  <span className="whitespace-nowrap">{label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Sidebar Style */}
          {ui.layout !== 'topbar' && (
            <div>
              <div className="text-xs font-semibold mb-2.5" style={{ color: 'var(--tx-2)' }}>
                Màu sắc thanh bên
              </div>
              <div className="grid grid-cols-3 gap-2">
                {sidebarStyles.map((s) => (
                  <button
                    key={s.key}
                    type="button"
                    onClick={() => onChange({ sidebarStyle: s.key })}
                    className="px-2 py-2 text-xs font-medium cursor-pointer transition-colors"
                    style={segmentBtn(ui.sidebarStyle === s.key)}
                  >
                    {s.label}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Font Family */}
          <div>
            <div className="text-xs font-semibold mb-2.5" style={{ color: 'var(--tx-2)' }}>
              Phông chữ hiển thị
            </div>
            <div className="space-y-2">
              {fonts.map((f) => (
                <button
                  key={f.key}
                  type="button"
                  onClick={() => onChange({ font: f.key })}
                  className="w-full flex items-center justify-between px-3 py-2.5 text-left text-xs cursor-pointer transition-colors"
                  style={segmentBtn(ui.font === f.key)}
                >
                  <span className="font-semibold">{f.label}</span>
                  <span style={{ color: ui.font === f.key ? 'var(--ac)' : 'var(--mut)' }}>
                    {f.preview}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Font Size */}
          <div>
            <div className="text-xs font-semibold mb-2.5" style={{ color: 'var(--tx-2)' }}>
              Cỡ chữ
            </div>
            <div className="grid grid-cols-3 gap-2">
              {fontSizes.map((s) => (
                <button
                  key={s.key}
                  type="button"
                  onClick={() => onChange({ fontSize: s.key })}
                  className="px-2 py-2 text-xs font-medium cursor-pointer transition-colors"
                  style={segmentBtn(ui.fontSize === s.key)}
                >
                  {s.label}
                </button>
              ))}
            </div>
          </div>

          {/* Density */}
          <div>
            <div className="text-xs font-semibold mb-2.5" style={{ color: 'var(--tx-2)' }}>
              Mật độ hiển thị
            </div>
            <div className="grid grid-cols-2 gap-2">
              {densities.map((d) => (
                <button
                  key={d.key}
                  type="button"
                  onClick={() => onChange({ density: d.key })}
                  className="px-3 py-2 text-xs font-medium cursor-pointer transition-colors"
                  style={segmentBtn(ui.density === d.key)}
                >
                  {d.label}
                </button>
              ))}
            </div>
          </div>

          {/* Corner Radius */}
          <div>
            <div className="text-xs font-semibold mb-2.5" style={{ color: 'var(--tx-2)' }}>
              Độ bo góc
            </div>
            <div className="grid grid-cols-3 gap-2">
              {radii.map((r) => (
                <button
                  key={r.key}
                  type="button"
                  onClick={() => onChange({ radius: r.key })}
                  className="px-2 py-2 text-xs font-medium cursor-pointer transition-colors"
                  style={segmentBtn(ui.radius === r.key)}
                >
                  {r.label}
                </button>
              ))}
            </div>
          </div>

          {/* Default Data View */}
          <div>
            <div className="text-xs font-semibold mb-2.5" style={{ color: 'var(--tx-2)' }}>
              Kiểu xem danh sách
            </div>
            <div className="grid grid-cols-2 gap-2">
              {views.map(({ key, label, icon: Icon }) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => onChange({ view: key })}
                  className="flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium cursor-pointer transition-colors"
                  style={segmentBtn(ui.view === key)}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{label}</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        <div
          className="px-5 py-3.5 flex items-center justify-between shrink-0"
          style={{ borderTop: '1px solid var(--bd)' }}
        >
          <button
            type="button"
            onClick={() => onChange(DEFAULT_STATE.ui)}
            className="inline-flex items-center gap-1.5 text-xs font-medium cursor-pointer hover:underline"
            style={{ color: 'var(--mut)' }}
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Mặc định
          </button>
          <button type="button" onClick={onClose} className="app-btn-primary text-xs px-4 py-2">
            Xong
          </button>
        </div>
      </div>
    </div>
  );
}
