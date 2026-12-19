import { useEffect, useState } from 'react';
import {
  Copy,
  Download,
  ExternalLink,
  FileText,
  Link2,
  Paperclip,
  Pencil,
  Printer,
  X,
} from 'lucide-react';
import { Attachment, DeptInfo, ModuleDef, RecordItem } from '../types';
import { fmt } from '../config/modules';
import { formatFileSize, isSafeHttpUrl } from '../utils/storage';

interface RecordDetailModalProps {
  open: boolean;
  module: ModuleDef;
  record: RecordItem | null;
  info: DeptInfo;
  canEdit: boolean;
  onEdit: () => void;
  onDuplicate: () => void;
  onClose: () => void;
}

export function RecordDetailModal({
  open,
  module,
  record,
  info,
  canEdit,
  onEdit,
  onDuplicate,
  onClose,
}: RecordDetailModalProps) {
  const [printView, setPrintView] = useState(false);
  const [previewImg, setPreviewImg] = useState<Attachment | null>(null);

  useEffect(() => {
    if (!open) {
      setPrintView(false);
      setPreviewImg(null);
      return;
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (previewImg) setPreviewImg(null);
        else onClose();
      }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open, previewImg, onClose]);

  if (!open || !record) return null;

  const attachments = Array.isArray(record.attachments) ? record.attachments : [];

  const handlePrint = () => {
    if (!printView) {
      setPrintView(true);
      setTimeout(() => window.print(), 120);
    } else {
      window.print();
    }
  };

  const renderFieldValue = (k: string, fallback = '—') => {
    const val = record[k];
    if (val === undefined || val === '' || Array.isArray(val)) return fallback;
    const f = module.f.find((x) => x.k === k);
    return f?.t === 'date' ? fmt(val) : String(val);
  };

  const renderMinutesDocument = () => {
    const dateParts = String(record.ngay || '').match(/^(\d{4})-(\d\d)-(\d\d)$/);
    const dateText = dateParts
      ? `ngày ${dateParts[3]} tháng ${dateParts[2]} năm ${dateParts[1]}`
      : 'ngày ... tháng ... năm ...';

    return (
      <div className="bg-white text-slate-900 p-8 sm:p-10 rounded-lg shadow-sm border border-slate-200 max-w-[780px] mx-auto text-[14px] leading-relaxed print-sheet">
        <div className="grid grid-cols-2 gap-4 text-center mb-6">
          <div>
            <div className="font-semibold uppercase text-[13px]">
              {info.truong || 'TRƯỜNG THPT ........................'}
            </div>
            <div className="font-bold uppercase text-[13px]">
              TỔ: {info.to || 'CHUYÊN MÔN'}
            </div>
            <div className="text-[12px] mt-1">
              Số: {renderFieldValue('so', '.../BB-TCM')}
            </div>
          </div>
          <div>
            <div className="font-bold uppercase text-[13px]">
              CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM
            </div>
            <div className="font-semibold text-[13px] underline underline-offset-4">
              Độc lập - Tự do - Hạnh phúc
            </div>
            <div className="italic text-[12px] mt-1.5">
              ..., {dateText}
            </div>
          </div>
        </div>

        <div className="text-center my-6">
          <h2 className="text-lg font-bold uppercase tracking-wide">
            BIÊN BẢN HỌP TỔ CHUYÊN MÔN
          </h2>
          <p className="font-semibold text-[14px] mt-1">
            V/v: {renderFieldValue('ten', '')}
          </p>
        </div>

        <div className="space-y-1.5 mb-5">
          <p>
            <strong>1. Thời gian:</strong> {renderFieldValue('gio', '...')} ({fmt(record.ngay as string)})
          </p>
          <p>
            <strong>2. Địa điểm:</strong> {renderFieldValue('dd', '...')} ·{' '}
            <strong>Hình thức:</strong> {renderFieldValue('ht', 'Trực tiếp')}
          </p>
          <p>
            <strong>3. Thành phần tham dự:</strong> Tổng số {renderFieldValue('tong', '...')} đ/c;
            Có mặt: {renderFieldValue('co', '...')} đ/c; Vắng: {renderFieldValue('vang', '0')} đ/c
            {record.lydo ? ` (Lý do: ${record.lydo})` : ''}.
          </p>
          <p>
            <strong>4. Chủ trì:</strong> {renderFieldValue('chutri', '...')} &nbsp;&nbsp;—&nbsp;&nbsp;
            <strong>Thư ký:</strong> {renderFieldValue('thuky', '...')}
          </p>
        </div>

        <div className="space-y-4">
          <div>
            <h3 className="font-bold">I. Đánh giá công tác đã thực hiện</h3>
            <p className="whitespace-pre-line mt-1 pl-3">{renderFieldValue('nd1', 'Không có.')}</p>
          </div>
          <div>
            <h3 className="font-bold">II. Nội dung triển khai & chuyên đề</h3>
            <p className="whitespace-pre-line mt-1 pl-3">{renderFieldValue('nd2', 'Không có.')}</p>
          </div>
          <div>
            <h3 className="font-bold">III. Ý kiến thảo luận của thành viên</h3>
            <p className="whitespace-pre-line mt-1 pl-3">{renderFieldValue('nd3', 'Không có.')}</p>
          </div>
          <div>
            <h3 className="font-bold">IV. Kết luận & phân công nhiệm vụ</h3>
            <p className="whitespace-pre-line mt-1 pl-3">{renderFieldValue('kl', 'Không có.')}</p>
          </div>
        </div>

        {attachments.length > 0 && (
          <div className="mt-5 pt-3 border-t border-slate-300 text-[13px]">
            <strong>Minh chứng kèm theo ({attachments.length}):</strong>
            <ul className="list-disc pl-6 mt-1 space-y-0.5">
              {attachments.map((a) => (
                <li key={a.id}>
                  {a.name}
                  {a.note ? ` — ${a.note}` : ''}
                </li>
              ))}
            </ul>
          </div>
        )}

        <p className="mt-5 text-[13px] italic">
          Biên bản được thông qua trước cuộc họp và kết thúc cùng ngày.
        </p>

        <div className="grid grid-cols-2 gap-8 text-center mt-8 mb-4">
          <div>
            <div className="font-bold uppercase text-[13px]">THƯ KÝ GHI BIÊN BẢN</div>
            <div className="italic text-[12px] text-slate-600">(Ký và ghi rõ họ tên)</div>
            <div className="h-16" />
            <div className="font-semibold">{renderFieldValue('thuky', '')}</div>
          </div>
          <div>
            <div className="font-bold uppercase text-[13px]">CHỦ TRÌ / TỔ TRƯỞNG CM</div>
            <div className="italic text-[12px] text-slate-600">(Ký và ghi rõ họ tên)</div>
            <div className="h-16" />
            <div className="font-semibold">{renderFieldValue('chutri', '')}</div>
          </div>
        </div>
      </div>
    );
  };

  const renderPlanDocument = () => {
    const dateParts = String(record.ngay || '').match(/^(\d{4})-(\d\d)-(\d\d)$/);
    const dateText = dateParts
      ? `ngày ${dateParts[3]} tháng ${dateParts[2]} năm ${dateParts[1]}`
      : 'ngày ... tháng ... năm ...';

    return (
      <div className="bg-white text-slate-900 p-8 sm:p-10 rounded-lg shadow-sm border border-slate-200 max-w-[780px] mx-auto text-[14px] leading-relaxed print-sheet">
        <div className="grid grid-cols-2 gap-4 text-center mb-6">
          <div>
            <div className="font-semibold uppercase text-[13px]">
              {info.truong || 'TRƯỜNG THPT ........................'}
            </div>
            <div className="font-bold uppercase text-[13px]">
              TỔ: {info.to || 'CHUYÊN MÔN'}
            </div>
            <div className="text-[12px] mt-1">
              Số: {renderFieldValue('so', '.../KH-TCM')}
            </div>
          </div>
          <div>
            <div className="font-bold uppercase text-[13px]">
              CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM
            </div>
            <div className="font-semibold text-[13px] underline underline-offset-4">
              Độc lập - Tự do - Hạnh phúc
            </div>
            <div className="italic text-[12px] mt-1.5">..., {dateText}</div>
          </div>
        </div>

        <div className="text-center my-6">
          <h2 className="text-lg font-bold uppercase tracking-wide">
            {renderFieldValue('ten', 'KẾ HOẠCH CHUYÊN MÔN')}
          </h2>
          <p className="text-[13px] mt-1">
            Loại: {renderFieldValue('loai', '—')} · Thời gian: {renderFieldValue('tg', '—')}
          </p>
        </div>

        <div className="space-y-4">
          <div>
            <h3 className="font-bold">I. Mục tiêu & yêu cầu</h3>
            <p className="whitespace-pre-line mt-1 pl-3">{renderFieldValue('muctieu', '—')}</p>
          </div>
          <div>
            <h3 className="font-bold">II. Nhiệm vụ & giải pháp trọng tâm</h3>
            <p className="whitespace-pre-line mt-1 pl-3">{renderFieldValue('nhiemvu', '—')}</p>
          </div>
          <div>
            <h3 className="font-bold">III. Chỉ tiêu phấn đấu</h3>
            <p className="whitespace-pre-line mt-1 pl-3">{renderFieldValue('chitieu', '—')}</p>
          </div>
          <div>
            <h3 className="font-bold">IV. Tổ chức thực hiện & phân công</h3>
            <p className="whitespace-pre-line mt-1 pl-3">{renderFieldValue('phancong', '—')}</p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-8 text-center mt-10 mb-4">
          <div>
            <div className="font-bold uppercase text-[13px]">BAN GIÁM HIỆU DUYỆT</div>
            <div className="italic text-[12px] text-slate-600">(Ký tên, đóng dấu)</div>
            <div className="h-16" />
          </div>
          <div>
            <div className="font-bold uppercase text-[13px]">NGƯỜI LẬP KẾ HOẠCH</div>
            <div className="italic text-[12px] text-slate-600">(Ký và ghi rõ họ tên)</div>
            <div className="h-16" />
            <div className="font-semibold">{renderFieldValue('nguoi', '')}</div>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 print:p-0 print:bg-white"
      style={{ backgroundColor: 'rgba(10, 15, 25, 0.56)' }}
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className="w-full max-w-4xl max-h-[92vh] flex flex-col overflow-hidden print:max-w-none print:max-h-none print:shadow-none print:border-0"
        style={{
          backgroundColor: 'var(--surface)',
          border: '1px solid var(--bd)',
          borderRadius: 'var(--radius-lg)',
          boxShadow: 'var(--sh-lg)',
        }}
      >
        {/* Header */}
        <div
          className="flex flex-wrap items-center justify-between gap-3 px-6 py-4 shrink-0 no-print"
          style={{ borderBottom: '1px solid var(--bd)' }}
        >
          <div className="min-w-0">
            <div className="text-xs font-medium" style={{ color: 'var(--mut)' }}>
              {module.t}
            </div>
            <h3 className="text-base font-bold truncate mt-0.5" style={{ color: 'var(--tx)' }}>
              {module.ti(record) || '(Chưa đặt tên)'}
            </h3>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {(module.printable === 'minutes' || module.printable === 'plan') && (
              <button
                type="button"
                onClick={() => setPrintView((v) => !v)}
                className="app-btn-secondary inline-flex items-center gap-1.5 text-xs py-1.5 px-3"
              >
                <FileText className="w-3.5 h-3.5" />
                {printView ? 'Xem chi tiết' : 'Xem mẫu văn bản'}
              </button>
            )}
            <button
              type="button"
              onClick={handlePrint}
              className="app-btn-secondary inline-flex items-center gap-1.5 text-xs py-1.5 px-3"
            >
              <Printer className="w-3.5 h-3.5" />
              In / Xuất PDF
            </button>
            {canEdit && (
              <>
                <button
                  type="button"
                  onClick={onDuplicate}
                  className="app-btn-secondary inline-flex items-center gap-1.5 text-xs py-1.5 px-3"
                  title="Nhân bản hồ sơ này"
                >
                  <Copy className="w-3.5 h-3.5" />
                  Nhân bản
                </button>
                <button
                  type="button"
                  onClick={onEdit}
                  className="app-btn-primary inline-flex items-center gap-1.5 text-xs py-1.5 px-3"
                >
                  <Pencil className="w-3.5 h-3.5" />
                  Sửa hồ sơ
                </button>
              </>
            )}
            <button
              type="button"
              onClick={onClose}
              className="app-btn-secondary inline-flex items-center gap-1.5 text-xs py-1.5 px-3 whitespace-nowrap"
              aria-label="Đóng"
            >
              <X className="w-3.5 h-3.5" />
              Đóng
            </button>
          </div>
        </div>

        {/* Body */}
        <div
          className="flex-1 overflow-y-auto p-6"
          style={{ backgroundColor: printView ? 'var(--bg)' : 'var(--surface)' }}
        >
          {printView && module.printable === 'minutes' ? (
            renderMinutesDocument()
          ) : printView && module.printable === 'plan' ? (
            renderPlanDocument()
          ) : (
            <div className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-4">
                {module.f.map((f) => {
                  const isWide = f.t === 'area' || f.t === 'wide';
                  const raw = record[f.k];
                  const display =
                    raw === undefined || raw === '' || Array.isArray(raw)
                      ? '—'
                      : f.t === 'date'
                      ? fmt(raw)
                      : String(raw);
                  return (
                    <div
                      key={f.k}
                      className={`pb-3 ${isWide ? 'sm:col-span-2' : ''}`}
                      style={{ borderBottom: '1px solid var(--bd)' }}
                    >
                      <div className="text-xs font-medium mb-1" style={{ color: 'var(--mut)' }}>
                        {f.l.replace(/ ?\*$/, '')}
                      </div>
                      <div
                        className="text-sm whitespace-pre-line"
                        style={{ color: display === '—' ? 'var(--mut)' : 'var(--tx)' }}
                      >
                        {display}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Attachments section */}
              <div>
                <div className="flex items-center gap-2 mb-3">
                  <Paperclip className="w-4 h-4" style={{ color: 'var(--ac)' }} />
                  <h4 className="text-sm font-bold" style={{ color: 'var(--tx)' }}>
                    Minh chứng & tệp đính kèm ({attachments.length})
                  </h4>
                </div>
                {attachments.length === 0 ? (
                  <p className="text-xs" style={{ color: 'var(--mut)' }}>
                    Chưa có minh chứng đính kèm. {canEdit ? 'Bấm “Sửa hồ sơ” để tải tệp, ảnh hoặc gắn liên kết.' : ''}
                  </p>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {attachments.map((att) => {
                      const isImg =
                        att.type === 'file' && att.mime?.startsWith('image/') && att.dataUrl;
                      return (
                        <div
                          key={att.id}
                          className="flex items-start gap-3 p-3"
                          style={{
                            backgroundColor: 'var(--surface-2)',
                            border: '1px solid var(--bd)',
                            borderRadius: 'var(--radius-sm)',
                          }}
                        >
                          {isImg ? (
                            <button
                              type="button"
                              onClick={() => setPreviewImg(att)}
                              className="shrink-0 cursor-pointer"
                              title="Phóng to ảnh"
                            >
                              <img
                                src={att.dataUrl}
                                alt={att.name}
                                className="w-16 h-16 rounded object-cover border"
                                style={{ borderColor: 'var(--bd)' }}
                              />
                            </button>
                          ) : (
                            <div
                              className="w-10 h-10 rounded flex items-center justify-center shrink-0"
                              style={{ backgroundColor: 'var(--surface)', color: 'var(--ac)' }}
                            >
                              {att.type === 'link' ? (
                                <Link2 className="w-4 h-4" />
                              ) : (
                                <FileText className="w-4 h-4" />
                              )}
                            </div>
                          )}

                          <div className="min-w-0 flex-1">
                            <div className="text-xs font-semibold truncate" style={{ color: 'var(--tx)' }}>
                              {att.name}
                            </div>
                            {att.note && (
                              <div className="text-[11px] mt-0.5" style={{ color: 'var(--mut)' }}>
                                {att.note}
                              </div>
                            )}
                            <div className="flex items-center gap-3 mt-1.5 text-[11px]">
                              {att.type === 'link' && isSafeHttpUrl(att.url) && (
                                <a
                                  href={att.url}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center gap-1 font-medium hover:underline"
                                  style={{ color: 'var(--ac)' }}
                                >
                                  Mở liên kết
                                  <ExternalLink className="w-3 h-3" />
                                </a>
                              )}
                              {att.type === 'file' && att.dataUrl && (
                                <a
                                  href={att.dataUrl}
                                  download={att.name}
                                  className="inline-flex items-center gap-1 font-medium hover:underline"
                                  style={{ color: 'var(--ac)' }}
                                >
                                  Tải về
                                  <Download className="w-3 h-3" />
                                </a>
                              )}
                              {att.size ? (
                                <span className="tabular-nums" style={{ color: 'var(--mut)' }}>
                                  {formatFileSize(att.size)}
                                </span>
                              ) : null}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div
          className="flex items-center justify-end gap-2 px-6 py-3 shrink-0 no-print"
          style={{ borderTop: '1px solid var(--bd)', backgroundColor: 'var(--surface-2)' }}
        >
          <button
            type="button"
            onClick={onClose}
            className="app-btn-secondary inline-flex items-center gap-1.5 text-xs py-1.5 px-4"
          >
            <X className="w-3.5 h-3.5" />
            Đóng cửa sổ
          </button>
        </div>
      </div>

      {/* Image Lightbox */}
      {previewImg?.dataUrl && (
        <div
          className="fixed inset-0 z-[70] flex items-center justify-center p-6 no-print"
          style={{ backgroundColor: 'rgba(0, 0, 0, 0.85)' }}
          onClick={() => setPreviewImg(null)}
        >
          <button
            type="button"
            onClick={() => setPreviewImg(null)}
            className="fixed top-4 right-4 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold bg-white/15 hover:bg-white/25 text-white border border-white/25 cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
            Đóng ảnh
          </button>
          <div className="relative max-w-4xl max-h-full">
            <img
              src={previewImg.dataUrl}
              alt={previewImg.name}
              className="max-w-full max-h-[85vh] rounded-lg object-contain"
            />
            <div className="text-center text-white text-xs mt-2">{previewImg.name}</div>
          </div>
        </div>
      )}
    </div>
  );
}
