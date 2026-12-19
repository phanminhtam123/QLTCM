import { useEffect, useMemo, useState } from 'react';
import { CalendarRange, CheckSquare, Sparkles, X } from 'lucide-react';
import { RecordItem } from '../types';
import {
  BatchMinutesConfig,
  buildPlannedMinutesList,
  generateBatchMinutesRecords,
} from '../config/minutesTemplate';
import { fmt } from '../config/modules';

interface BatchMinutesModalProps {
  open: boolean;
  defaultYear?: number;
  defaultMemberCount?: number;
  defaultDeptName?: string;
  existingRecords: RecordItem[];
  ownerName: string;
  onGenerate: (
    records: RecordItem[],
    meta: { chutri: string; thuky: string; syncInfo: boolean }
  ) => void;
  onClose: () => void;
}

export function BatchMinutesModal({
  open,
  defaultYear = 2026,
  defaultMemberCount = 5,
  defaultDeptName = '',
  existingRecords,
  ownerName,
  onGenerate,
  onClose,
}: BatchMinutesModalProps) {
  const [startYear, setStartYear] = useState(defaultYear);
  const [chutri, setChutri] = useState('Phan Minh Tâm');
  const [thuky, setThuky] = useState('Nguyễn Thị Kim Đồng');
  const [tong, setTong] = useState(Math.max(2, defaultMemberCount));
  const [diaDiem, setDiaDiem] = useState(
    defaultDeptName ? `Phòng họp Tổ ${defaultDeptName}` : 'Phòng họp Tổ chuyên môn'
  );
  const [gio, setGio] = useState('14h00 – 16h00');
  const [hinhThuc, setHinhThuc] = useState<'Trực tiếp' | 'Trực tuyến' | 'Kết hợp'>('Trực tiếp');
  const [prefix, setPrefix] = useState('BB-TCM');
  const [status, setStatus] = useState<'Đã ký duyệt' | 'Chờ ký' | 'Dự thảo'>('Đã ký duyệt');
  const [weekday, setWeekday] = useState(6); // Thứ 7
  const [skipExisting, setSkipExisting] = useState(true);
  const [syncInfo, setSyncInfo] = useState(true);

  useEffect(() => {
    if (!open) return;
    setStartYear(defaultYear);
    setTong(Math.max(2, defaultMemberCount || 5));
    setDiaDiem(
      defaultDeptName ? `Phòng họp Tổ ${defaultDeptName}` : 'Phòng họp Tổ chuyên môn'
    );
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open, defaultYear, defaultMemberCount, defaultDeptName, onClose]);

  const config: BatchMinutesConfig = useMemo(
    () => ({
      startYear,
      chutri: chutri.trim() || 'Phan Minh Tâm',
      thuky: thuky.trim() || 'Nguyễn Thị Kim Đồng',
      tong: Math.max(2, Number(tong) || 5),
      diaDiem: diaDiem.trim() || 'Phòng họp Tổ chuyên môn',
      gio: gio.trim() || '14h00 – 16h00',
      hinhThuc,
      prefix: prefix.trim() || 'BB-TCM',
      status,
      weekday,
    }),
    [startYear, chutri, thuky, tong, diaDiem, gio, hinhThuc, prefix, status, weekday]
  );

  const existingNumberSet = useMemo(() => {
    const s = new Set<string>();
    existingRecords.forEach((r) => {
      if (r.so && typeof r.so === 'string') s.add(r.so.trim().toLowerCase());
    });
    return s;
  }, [existingRecords]);

  const planned = useMemo(() => buildPlannedMinutesList(config), [config]);

  const toCreateCount = useMemo(
    () =>
      planned.filter(
        (item) => !skipExisting || !existingNumberSet.has(item.so.toLowerCase())
      ).length,
    [planned, skipExisting, existingNumberSet]
  );

  if (!open) return null;

  const handleConfirm = () => {
    const created = generateBatchMinutesRecords(
      config,
      ownerName,
      skipExisting ? existingNumberSet : undefined
    );
    onGenerate(created, {
      chutri: config.chutri,
      thuky: config.thuky,
      syncInfo,
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 no-print"
      style={{ backgroundColor: 'rgba(10, 15, 25, 0.56)' }}
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className="w-full max-w-4xl max-h-[92vh] flex flex-col overflow-hidden"
        style={{
          backgroundColor: 'var(--surface)',
          border: '1px solid var(--bd)',
          borderRadius: 'var(--radius-lg)',
          boxShadow: 'var(--sh-lg)',
        }}
      >
        {/* Header */}
        <div
          className="flex items-center justify-between gap-3 px-6 py-4 shrink-0"
          style={{ borderBottom: '1px solid var(--bd)' }}
        >
          <div className="flex items-center gap-3 min-w-0">
            <div
              className="w-9 h-9 rounded-lg flex items-center justify-center shrink-0"
              style={{ backgroundColor: 'var(--ac-soft)', color: 'var(--ac)' }}
            >
              <CalendarRange className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <h3 className="text-base font-bold truncate" style={{ color: 'var(--tx)' }}>
                Tạo nhanh bộ hồ sơ Biên bản họp tổ (18 kỳ / năm học)
              </h3>
              <p className="text-xs mt-0.5 truncate" style={{ color: 'var(--mut)' }}>
                Tự động sinh 2 kỳ họp mỗi tháng từ Tháng 9 đến Tháng 5 kèm đầy đủ nội dung mẫu
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="app-btn-secondary inline-flex items-center gap-1.5 text-xs py-1.5 px-3 shrink-0 whitespace-nowrap"
            aria-label="Đóng"
          >
            <X className="w-3.5 h-3.5" />
            Đóng
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-5">
          {/* Config Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-medium mb-1" style={{ color: 'var(--tx-2)' }}>
                Năm học (bắt đầu tháng 9)
              </label>
              <select
                className="app-input tabular-nums"
                value={startYear}
                onChange={(e) => setStartYear(Number(e.target.value))}
              >
                {[2024, 2025, 2026, 2027, 2028].map((y) => (
                  <option key={y} value={y}>
                    {y}–{y + 1} (T9/{y} → T5/{y + 1})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium mb-1" style={{ color: 'var(--tx-2)' }}>
                Chủ trì mặc định
              </label>
              <input
                className="app-input"
                value={chutri}
                onChange={(e) => setChutri(e.target.value)}
                placeholder="Phan Minh Tâm"
              />
            </div>

            <div>
              <label className="block text-xs font-medium mb-1" style={{ color: 'var(--tx-2)' }}>
                Thư ký mặc định
              </label>
              <input
                className="app-input"
                value={thuky}
                onChange={(e) => setThuky(e.target.value)}
                placeholder="Nguyễn Thị Kim Đồng"
              />
            </div>

            <div>
              <label className="block text-xs font-medium mb-1" style={{ color: 'var(--tx-2)' }}>
                Tổng số thành viên
              </label>
              <input
                type="number"
                min={2}
                className="app-input tabular-nums"
                value={tong}
                onChange={(e) => setTong(Number(e.target.value))}
              />
            </div>

            <div>
              <label className="block text-xs font-medium mb-1" style={{ color: 'var(--tx-2)' }}>
                Địa điểm họp
              </label>
              <input
                className="app-input"
                value={diaDiem}
                onChange={(e) => setDiaDiem(e.target.value)}
              />
            </div>

            <div>
              <label className="block text-xs font-medium mb-1" style={{ color: 'var(--tx-2)' }}>
                Khung giờ họp
              </label>
              <input
                className="app-input"
                value={gio}
                onChange={(e) => setGio(e.target.value)}
              />
            </div>

            <div>
              <label className="block text-xs font-medium mb-1" style={{ color: 'var(--tx-2)' }}>
                Ngày họp định kỳ (tuần 1 &amp; 3)
              </label>
              <select
                className="app-input"
                value={weekday}
                onChange={(e) => setWeekday(Number(e.target.value))}
              >
                <option value={1}>Thứ 2</option>
                <option value={3}>Thứ 4</option>
                <option value={4}>Thứ 5</option>
                <option value={5}>Thứ 6</option>
                <option value={6}>Thứ 7</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium mb-1" style={{ color: 'var(--tx-2)' }}>
                Ký hiệu số biên bản
              </label>
              <input
                className="app-input"
                value={prefix}
                onChange={(e) => setPrefix(e.target.value)}
                placeholder="BB-TCM"
              />
            </div>

            <div>
              <label className="block text-xs font-medium mb-1" style={{ color: 'var(--tx-2)' }}>
                Trạng thái ban đầu
              </label>
              <select
                className="app-input"
                value={status}
                onChange={(e) =>
                  setStatus(e.target.value as 'Đã ký duyệt' | 'Chờ ký' | 'Dự thảo')
                }
              >
                <option value="Đã ký duyệt">Đã ký duyệt</option>
                <option value="Chờ ký">Chờ ký</option>
                <option value="Dự thảo">Dự thảo</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium mb-1" style={{ color: 'var(--tx-2)' }}>
                Hình thức họp
              </label>
              <select
                className="app-input"
                value={hinhThuc}
                onChange={(e) =>
                  setHinhThuc(e.target.value as 'Trực tiếp' | 'Trực tuyến' | 'Kết hợp')
                }
              >
                <option value="Trực tiếp">Trực tiếp</option>
                <option value="Trực tuyến">Trực tuyến</option>
                <option value="Kết hợp">Kết hợp</option>
              </select>
            </div>
          </div>

          {/* Options */}
          <div className="flex flex-wrap gap-x-6 gap-y-2 text-xs">
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={skipExisting}
                onChange={(e) => setSkipExisting(e.target.checked)}
                className="w-4 h-4 accent-[var(--ac)]"
              />
              <span style={{ color: 'var(--tx-2)' }}>
                Bỏ qua các số biên bản đã tồn tại để tránh trùng lặp
              </span>
            </label>
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={syncInfo}
                onChange={(e) => setSyncInfo(e.target.checked)}
                className="w-4 h-4 accent-[var(--ac)]"
              />
              <span style={{ color: 'var(--tx-2)' }}>
                Cập nhật {chutri || 'Phan Minh Tâm'} &amp; {thuky || 'Nguyễn Thị Kim Đồng'} vào Thông tin tổ nếu chưa có
              </span>
            </label>
          </div>

          {/* Preview Table */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2 text-xs font-bold" style={{ color: 'var(--tx)' }}>
                <CheckSquare className="w-3.5 h-3.5" style={{ color: 'var(--ac)' }} />
                Xem trước kế hoạch 18 kỳ họp (Tháng 9/{startYear} – Tháng 5/{startYear + 1})
              </div>
              <span className="text-xs tabular-nums" style={{ color: 'var(--mut)' }}>
                Sẽ tạo mới: <strong style={{ color: 'var(--ac)' }}>{toCreateCount}</strong> / 18 biên bản
              </span>
            </div>

            <div
              className="max-h-[300px] overflow-y-auto rounded-lg"
              style={{ border: '1px solid var(--bd)' }}
            >
              <table className="w-full app-table text-xs">
                <thead className="sticky top-0 z-10" style={{ backgroundColor: 'var(--surface-2)' }}>
                  <tr>
                    <th>Số BB</th>
                    <th>Ngày họp</th>
                    <th>Học kỳ</th>
                    <th>Chủ đề cuộc họp</th>
                    <th className="text-right">Trạng thái</th>
                  </tr>
                </thead>
                <tbody>
                  {planned.map((item) => {
                    const exists = existingNumberSet.has(item.so.toLowerCase());
                    const willSkip = skipExisting && exists;
                    return (
                      <tr key={item.so} style={willSkip ? { opacity: 0.45 } : undefined}>
                        <td className="font-data whitespace-nowrap font-medium">{item.so}</td>
                        <td className="tabular-nums whitespace-nowrap">{fmt(item.ngay)}</td>
                        <td className="whitespace-nowrap">{item.hk}</td>
                        <td style={{ color: 'var(--tx)' }}>
                          <strong className="font-data" style={{ color: 'var(--ac)' }}>
                            T{item.month}/L{item.period}
                          </strong>{' '}
                          {item.template.title}
                        </td>
                        <td className="text-right whitespace-nowrap">
                          {willSkip ? (
                            <span style={{ color: 'var(--mut)' }}>Đã có (bỏ qua)</span>
                          ) : (
                            <span style={{ color: 'var(--ok)', fontWeight: 600 }}>Tạo mới</span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div
          className="flex flex-wrap items-center justify-between gap-3 px-6 py-4 shrink-0"
          style={{ borderTop: '1px solid var(--bd)', backgroundColor: 'var(--surface-2)' }}
        >
          <span className="text-xs" style={{ color: 'var(--mut)' }}>
            Chủ trì: <strong style={{ color: 'var(--tx-2)' }}>{config.chutri}</strong> · Thư ký:{' '}
            <strong style={{ color: 'var(--tx-2)' }}>{config.thuky}</strong>
          </span>
          <div className="flex items-center gap-2">
            <button type="button" onClick={onClose} className="app-btn-secondary">
              Hủy
            </button>
            <button
              type="button"
              disabled={toCreateCount === 0}
              onClick={handleConfirm}
              className="app-btn-primary inline-flex items-center gap-1.5 disabled:opacity-50"
            >
              <Sparkles className="w-3.5 h-3.5" />
              Tạo {toCreateCount} biên bản
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
