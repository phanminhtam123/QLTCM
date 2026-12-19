import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Camera,
  ChevronLeft,
  ChevronRight,
  Crop,
  Download,
  FileCheck2,
  ImagePlus,
  Images,
  Loader2,
  RotateCcw,
  RotateCw,
  ScanLine,
  SlidersHorizontal,
  Trash2,
  Type,
  X,
} from 'lucide-react';
import { Attachment } from '../types';
import {
  DEFAULT_ADJ,
  DEFAULT_CORNERS,
  DEFAULT_OVERLAY,
  FULL_CORNERS,
  Point,
  QuadCorners,
  ScanFilter,
  ScannedPage,
  fileToOptimizedDataUrl,
  renderScannedPage,
  rotateDataUrl90,
} from '../utils/scannerEngine';
import { buildPdfFromScannedPages, downloadDataUrl } from '../utils/scannerPdf';
import { formatFileSize } from '../utils/storage';

interface DocumentScannerModalProps {
  open: boolean;
  defaultTitle?: string;
  onAttach: (attachments: Attachment[]) => void;
  onClose: () => void;
}

const FILTER_OPTIONS: { key: ScanFilter; label: string; desc: string }[] = [
  { key: 'original', label: 'Ảnh gốc', desc: 'Giữ nguyên màu' },
  { key: 'magic', label: 'Tài liệu màu', desc: 'Sáng nền, rõ chữ' },
  { key: 'gray', label: 'Xám', desc: 'Bản scan xám' },
  { key: 'bw', label: 'Trắng đen', desc: 'B&W sắc nét' },
];

export function DocumentScannerModal({
  open,
  defaultTitle = 'Minh_chung_scan',
  onAttach,
  onClose,
}: DocumentScannerModalProps) {
  const [pages, setPages] = useState<ScannedPage[]>([]);
  const [activeIdx, setActiveIdx] = useState(0);
  const [tool, setTool] = useState<'crop' | 'filter' | 'text'>('crop');
  const [cameraOpen, setCameraOpen] = useState(false);
  const [cameraError, setCameraError] = useState('');
  const [processing, setProcessing] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [docName, setDocName] = useState(defaultTitle);
  const [draggingIdx, setDraggingIdx] = useState<number | null>(null);
  const [notice, setNotice] = useState('');

  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const camFileInputRef = useRef<HTMLInputElement>(null);
  const cropBoxRef = useRef<HTMLDivElement>(null);

  const activePage = pages[activeIdx] || null;

  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    setCameraOpen(false);
  }, []);

  useEffect(() => {
    if (!open) {
      stopCamera();
      setNotice('');
      setCameraError('');
      return;
    }
    const cleanDefault = defaultTitle.trim().replace(/\s+/g, '_') || 'Minh_chung_scan';
    setDocName(cleanDefault);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        stopCamera();
        onClose();
      }
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('keydown', onKey);
      stopCamera();
    };
  }, [open, defaultTitle, stopCamera, onClose]);

  // Attach MediaStream once video element mounts
  useEffect(() => {
    if (cameraOpen && videoRef.current && streamRef.current) {
      videoRef.current.srcObject = streamRef.current;
      videoRef.current.play().catch(() => {});
    }
  }, [cameraOpen]);

  const startCamera = async () => {
    setCameraError('');
    setNotice('');
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setCameraError(
        'Trình duyệt không hỗ trợ mở camera trực tiếp. Bạn có thể bấm "Chụp bằng thiết bị" hoặc "Chọn ảnh từ máy".'
      );
      camFileInputRef.current?.click();
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: { ideal: 'environment' },
          width: { ideal: 1920 },
          height: { ideal: 1080 },
        },
        audio: false,
      });
      streamRef.current = stream;
      setCameraOpen(true);
    } catch {
      setCameraError(
        'Chưa được cấp quyền camera (hoặc thiết bị không có camera). Hãy dùng nút "Chụp bằng thiết bị" hoặc "Chọn ảnh từ máy".'
      );
    }
  };

  const addRawDataUrlAsPage = async (rawDataUrl: string, name: string) => {
    setProcessing(true);
    setNotice('');
    try {
      const rendered = await renderScannedPage(
        rawDataUrl,
        DEFAULT_CORNERS,
        'magic',
        DEFAULT_ADJ,
        DEFAULT_OVERLAY,
        { maxOutputDim: 1120, quality: 0.78 }
      );
      const newPage: ScannedPage = {
        id: `pg_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`,
        name,
        rawDataUrl,
        corners: DEFAULT_CORNERS.map((p) => ({ ...p })) as QuadCorners,
        filter: 'magic',
        adj: { ...DEFAULT_ADJ },
        overlay: { ...DEFAULT_OVERLAY },
        previewDataUrl: rendered.dataUrl,
        size: rendered.size,
        width: rendered.width,
        height: rendered.height,
      };
      setPages((prev) => {
        const next = [...prev, newPage];
        setActiveIdx(next.length - 1);
        return next;
      });
      setTool('crop');
    } catch {
      setNotice('Không thể xử lý ảnh này. Vui lòng thử lại với ảnh JPG/PNG khác.');
    } finally {
      setProcessing(false);
    }
  };

  const captureFromVideo = async () => {
    const video = videoRef.current;
    if (!video) return;
    const w = video.videoWidth;
    const h = video.videoHeight;
    if (!w || !h) return;

    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.drawImage(video, 0, 0, w, h);
    const dataUrl = canvas.toDataURL('image/jpeg', 0.9);
    stopCamera();
    await addRawDataUrlAsPage(dataUrl, `Trang_${pages.length + 1}.jpg`);
  };

  const handleFilesSelected = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    e.target.value = '';
    if (!files.length) return;
    setNotice('');
    setProcessing(true);
    try {
      for (const file of files) {
        if (!file.type.startsWith('image/')) continue;
        const optimized = await fileToOptimizedDataUrl(file, 1400);
        await addRawDataUrlAsPage(optimized, file.name);
      }
    } finally {
      setProcessing(false);
    }
  };

  const rerenderPage = useCallback(
    async (pageId: string, patch: Partial<ScannedPage>, overrideRaw?: string) => {
      const target = pages.find((p) => p.id === pageId);
      if (!target) return;
      const next: ScannedPage = {
        ...target,
        ...patch,
        rawDataUrl: overrideRaw ?? target.rawDataUrl,
      };
      setProcessing(true);
      try {
        const rendered = await renderScannedPage(
          next.rawDataUrl,
          next.corners,
          next.filter,
          next.adj,
          next.overlay,
          { maxOutputDim: 1120, quality: 0.78 }
        );
        setPages((prev) =>
          prev.map((p) =>
            p.id === pageId
              ? {
                  ...next,
                  previewDataUrl: rendered.dataUrl,
                  size: rendered.size,
                  width: rendered.width,
                  height: rendered.height,
                }
              : p
          )
        );
      } catch {
        setNotice('Không thể cập nhật ảnh.');
      } finally {
        setProcessing(false);
      }
    },
    [pages]
  );

  // Drag corner handles in normalized coords
  const handleCornerPointerDown = (cornerIdx: number, e: React.PointerEvent) => {
    e.preventDefault();
    e.stopPropagation();
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    setDraggingIdx(cornerIdx);
  };

  const handleCornerPointerMove = (e: React.PointerEvent) => {
    if (draggingIdx === null || !activePage || !cropBoxRef.current) return;
    const rect = cropBoxRef.current.getBoundingClientRect();
    const nx = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    const ny = Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height));
    setPages((prev) =>
      prev.map((p) => {
        if (p.id !== activePage.id) return p;
        const corners = p.corners.map((c) => ({ ...c })) as QuadCorners;
        corners[draggingIdx] = { x: nx, y: ny };
        return { ...p, corners };
      })
    );
  };

  const handleCornerPointerUp = async () => {
    if (draggingIdx === null || !activePage) return;
    setDraggingIdx(null);
    await rerenderPage(activePage.id, { corners: activePage.corners });
  };

  const handleRotate = async (dir: 'left' | 'right') => {
    if (!activePage) return;
    setProcessing(true);
    try {
      const rotated = await rotateDataUrl90(activePage.rawDataUrl, dir);
      await rerenderPage(
        activePage.id,
        { corners: DEFAULT_CORNERS.map((p) => ({ ...p })) as QuadCorners },
        rotated
      );
    } finally {
      setProcessing(false);
    }
  };

  const movePage = (idx: number, delta: -1 | 1) => {
    const target = idx + delta;
    if (target < 0 || target >= pages.length) return;
    setPages((prev) => {
      const next = [...prev];
      const [item] = next.splice(idx, 1);
      next.splice(target, 0, item);
      return next;
    });
    setActiveIdx(target);
  };

  const deletePage = (idx: number) => {
    setPages((prev) => {
      const next = prev.filter((_, i) => i !== idx);
      setActiveIdx(Math.max(0, Math.min(activeIdx, next.length - 1)));
      return next;
    });
  };

  const handleAttachImages = () => {
    if (!pages.length) return;
    const base = docName.trim() || 'Minh_chung_scan';
    const items: Attachment[] = pages.map((p, i) => ({
      id: `att_${Date.now().toString(36)}_${i}_${Math.random().toString(36).slice(2, 5)}`,
      name: pages.length === 1 ? `${base}.jpg` : `${base}_Trang_${i + 1}.jpg`,
      type: 'file',
      mime: 'image/jpeg',
      size: p.size,
      dataUrl: p.previewDataUrl,
      note: `Quét tài liệu · ${FILTER_OPTIONS.find((f) => f.key === p.filter)?.label || 'Scan'}`,
      addedAt: Date.now(),
    }));
    onAttach(items);
    setPages([]);
    setActiveIdx(0);
    onClose();
  };

  const handleAttachPdf = async (downloadOnly = false) => {
    if (!pages.length) return;
    setExporting(true);
    setNotice('');
    try {
      const { dataUrl, size } = buildPdfFromScannedPages(pages);
      const base = (docName.trim() || 'Minh_chung_scan').replace(/\.pdf$/i, '');
      const fileName = `${base}.pdf`;

      if (downloadOnly) {
        downloadDataUrl(dataUrl, fileName);
        setNotice(`Đã tải xuống tệp ${fileName} (${formatFileSize(size)}).`);
      } else {
        if (size > 2.2 * 1024 * 1024) {
          downloadDataUrl(dataUrl, fileName);
          setNotice(
            `Tệp PDF nặng ${formatFileSize(size)} vượt dung lượng khuyến nghị lưu trên trình duyệt. Hệ thống đã tải PDF về máy — bạn có thể đưa lên Google Drive rồi gắn link.`
          );
          return;
        }
        onAttach([
          {
            id: `att_pdf_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 5)}`,
            name: fileName,
            type: 'file',
            mime: 'application/pdf',
            size,
            dataUrl,
            note: `Gồm ${pages.length} trang quét tài liệu (ScanPDF)`,
            addedAt: Date.now(),
          },
        ]);
        setPages([]);
        setActiveIdx(0);
        onClose();
      }
    } catch {
      setNotice('Không thể tạo tệp PDF. Vui lòng thử lại.');
    } finally {
      setExporting(false);
    }
  };

  if (!open) return null;

  const totalSizeBytes = pages.reduce((s, p) => s + p.size, 0);

  return (
    <div
      className="fixed inset-0 z-[80] flex flex-col text-[#edf4f0] no-print"
      style={{ backgroundColor: '#0b1411' }}
    >
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-4 sm:px-6 min-h-14 py-2 border-b border-white/10 shrink-0 bg-[#0d1814]">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-8 h-8 rounded-lg flex items-center justify-center bg-[#f2c14e]/20 text-[#f2c14e] shrink-0">
            <ScanLine className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <h2 className="text-sm font-bold leading-tight truncate">
              Quét &amp; Chỉnh Ảnh — ScanPDF
            </h2>
            <p className="text-[11px] text-[#9cb1a7] truncate">
              Cắt 4 góc phối cảnh · Lọc trắng đen · Chèn chữ · Ghép PDF
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={startCamera}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#f2c14e] text-[#0b1411] hover:bg-[#f6cf6f] transition-colors cursor-pointer whitespace-nowrap"
          >
            <Camera className="w-3.5 h-3.5" />
            Mở camera
          </button>
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-white/10 text-[#edf4f0] hover:bg-white/15 border border-white/15 transition-colors cursor-pointer whitespace-nowrap"
          >
            <ImagePlus className="w-3.5 h-3.5" />
            Chọn ảnh
          </button>
          <button
            type="button"
            onClick={() => {
              stopCamera();
              onClose();
            }}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-white/10 text-white hover:bg-white/20 border border-white/20 transition-colors cursor-pointer whitespace-nowrap"
            aria-label="Đóng máy quét"
          >
            <X className="w-3.5 h-3.5" />
            Đóng
          </button>
        </div>

        <input
          ref={fileInputRef}
          type="file"
          multiple
          accept="image/*"
          className="hidden"
          onChange={handleFilesSelected}
        />
        <input
          ref={camFileInputRef}
          type="file"
          accept="image/*"
          capture="environment"
          className="hidden"
          onChange={handleFilesSelected}
        />
      </div>

      {/* Main Content Area */}
      <div className="flex-1 min-h-0 flex flex-col lg:flex-row overflow-hidden">
        {/* Canvas / Camera Viewport */}
        <div className="flex-1 min-h-0 relative flex flex-col items-center justify-center p-4 overflow-hidden bg-[#08100d]">
          {cameraOpen ? (
            <div className="relative w-full h-full flex flex-col items-center justify-center gap-4">
              <div className="relative max-w-2xl w-full max-h-[68vh] rounded-xl overflow-hidden border border-white/15 bg-black">
                <video
                  ref={videoRef}
                  playsInline
                  muted
                  className="w-full h-full max-h-[68vh] object-contain"
                />
                {/* Guide frame */}
                <div className="absolute inset-8 border-2 border-dashed border-[#f2c14e]/60 rounded-lg pointer-events-none" />
              </div>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={stopCamera}
                  className="px-4 py-2 rounded-lg text-xs font-medium bg-white/10 hover:bg-white/20 text-white cursor-pointer"
                >
                  Hủy camera
                </button>
                <button
                  type="button"
                  onClick={captureFromVideo}
                  className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full text-sm font-bold bg-[#f2c14e] text-[#0b1411] hover:bg-[#f6cf6f] cursor-pointer shadow-lg"
                >
                  <Camera className="w-4 h-4" />
                  Chụp tài liệu
                </button>
              </div>
            </div>
          ) : !activePage ? (
            <div className="max-w-md w-full text-center px-6 py-10 rounded-2xl border border-dashed border-white/20 bg-white/[0.03]">
              <div className="w-14 h-14 rounded-2xl bg-[#f2c14e]/15 text-[#f2c14e] flex items-center justify-center mx-auto mb-4">
                <ScanLine className="w-7 h-7" />
              </div>
              <h3 className="text-lg font-bold text-white mb-2">
                Bắt đầu quét tài liệu minh chứng
              </h3>
              <p className="text-sm text-[#9cb1a7] mb-6">
                Chụp trực tiếp từ camera hoặc chọn nhiều ảnh giấy tờ để cắt 4 góc phối cảnh,
                làm sáng nền, lọc trắng đen sắc nét và ghép thành 1 file PDF.
              </p>
              <div className="flex flex-wrap items-center justify-center gap-2.5">
                <button
                  type="button"
                  onClick={startCamera}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-xs font-bold bg-[#f2c14e] text-[#0b1411] hover:bg-[#f6cf6f] cursor-pointer"
                >
                  <Camera className="w-4 h-4" />
                  Chụp từ camera
                </button>
                <button
                  type="button"
                  onClick={() => camFileInputRef.current?.click()}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-xs font-semibold bg-white/10 hover:bg-white/15 text-white border border-white/15 cursor-pointer"
                >
                  <Camera className="w-4 h-4" />
                  Chụp bằng thiết bị
                </button>
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-xs font-semibold bg-white/10 hover:bg-white/15 text-white border border-white/15 cursor-pointer"
                >
                  <ImagePlus className="w-4 h-4" />
                  Chọn ảnh từ máy
                </button>
              </div>
              {cameraError && (
                <p className="mt-4 text-xs text-[#f2c14e] bg-[#f2c14e]/10 border border-[#f2c14e]/30 rounded-lg px-3 py-2">
                  {cameraError}
                </p>
              )}
            </div>
          ) : tool === 'crop' ? (
            /* Interactive 4-corner Crop Stage */
            <div className="w-full h-full flex flex-col items-center justify-center gap-3">
              <div className="text-xs text-[#9cb1a7]">
                Kéo 4 chấm vàng ở 4 góc để căn phẳng tài liệu · Bấm “Xem kết quả lọc” để xem bản sau khi cắt
              </div>
              <div
                ref={cropBoxRef}
                className="relative inline-block max-w-full max-h-[62vh] select-none touch-none"
                onPointerMove={handleCornerPointerMove}
                onPointerUp={handleCornerPointerUp}
                onPointerCancel={handleCornerPointerUp}
              >
                <img
                  src={activePage.rawDataUrl}
                  alt="Ảnh gốc để cắt 4 góc"
                  draggable={false}
                  className="block max-w-full max-h-[62vh] rounded-md object-contain"
                />
                <svg
                  className="absolute inset-0 w-full h-full pointer-events-none"
                  viewBox="0 0 100 100"
                  preserveAspectRatio="none"
                >
                  <polygon
                    points={activePage.corners
                      .map((p) => `${p.x * 100},${p.y * 100}`)
                      .join(' ')}
                    fill="rgba(242, 193, 78, 0.14)"
                    stroke="#f2c14e"
                    strokeWidth="0.7"
                  />
                </svg>
                {activePage.corners.map((p, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onPointerDown={(e) => handleCornerPointerDown(idx, e)}
                    aria-label={`Góc ${idx + 1}`}
                    className="absolute w-7 h-7 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-[#0b1411] bg-[#f2c14e] shadow-lg cursor-move flex items-center justify-center text-[10px] font-bold text-[#0b1411]"
                    style={{ left: `${p.x * 100}%`, top: `${p.y * 100}%` }}
                  >
                    {idx + 1}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            /* Processed Preview Stage */
            <div className="w-full h-full flex flex-col items-center justify-center gap-2">
              <img
                src={activePage.previewDataUrl}
                alt="Bản xem trước sau khi lọc"
                className="max-w-full max-h-[64vh] rounded-md shadow-2xl border border-white/15 object-contain bg-white"
              />
              <div className="text-[11px] text-[#9cb1a7] tabular-nums">
                {activePage.width} × {activePage.height} px · {formatFileSize(activePage.size)}
              </div>
            </div>
          )}

          {processing && (
            <div className="absolute inset-0 bg-black/40 flex items-center justify-center pointer-events-none">
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#0d1814] border border-white/15 text-xs font-medium text-white">
                <Loader2 className="w-4 h-4 animate-spin text-[#f2c14e]" />
                Đang xử lý ảnh...
              </div>
            </div>
          )}
        </div>

        {/* Right Inspector Panel */}
        {activePage && (
          <div className="w-full lg:w-[320px] shrink-0 border-t lg:border-t-0 lg:border-l border-white/10 bg-[#0d1814] flex flex-col overflow-hidden">
            {/* Tool Switcher */}
            <div className="grid grid-cols-3 border-b border-white/10 shrink-0">
              {[
                { key: 'crop' as const, label: 'Cắt góc', icon: Crop },
                { key: 'filter' as const, label: 'Bộ lọc', icon: SlidersHorizontal },
                { key: 'text' as const, label: 'Chèn chữ', icon: Type },
              ].map(({ key, label, icon: Icon }) => {
                const active = tool === key;
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setTool(key)}
                    className={`flex items-center justify-center gap-1.5 py-3 text-xs font-semibold transition-colors cursor-pointer ${
                      active
                        ? 'text-[#f2c14e] border-b-2 border-[#f2c14e] bg-white/[0.04]'
                        : 'text-[#9cb1a7] hover:text-white'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    {label}
                  </button>
                );
              })}
            </div>

            {/* Tool Controls */}
            <div className="flex-1 overflow-y-auto p-4 space-y-5">
              {tool === 'crop' && (
                <div className="space-y-4">
                  <div>
                    <div className="text-xs font-semibold text-white mb-2">Xoay ảnh</div>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => handleRotate('left')}
                        className="inline-flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-medium bg-white/10 hover:bg-white/15 cursor-pointer"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        Xoay trái 90°
                      </button>
                      <button
                        type="button"
                        onClick={() => handleRotate('right')}
                        className="inline-flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-medium bg-white/10 hover:bg-white/15 cursor-pointer"
                      >
                        <RotateCw className="w-3.5 h-3.5" />
                        Xoay phải 90°
                      </button>
                    </div>
                  </div>
                  <div>
                    <div className="text-xs font-semibold text-white mb-2">Khung cắt nhanh</div>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          rerenderPage(activePage.id, {
                            corners: FULL_CORNERS.map((p) => ({ ...p })) as QuadCorners,
                          })
                        }
                        className="py-2 rounded-lg text-xs font-medium bg-white/10 hover:bg-white/15 cursor-pointer"
                      >
                        Toàn ảnh
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          rerenderPage(activePage.id, {
                            corners: DEFAULT_CORNERS.map((p) => ({ ...p })) as QuadCorners,
                          })
                        }
                        className="py-2 rounded-lg text-xs font-medium bg-white/10 hover:bg-white/15 cursor-pointer"
                      >
                        Khung chuẩn
                      </button>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setTool('filter')}
                    className="w-full py-2.5 rounded-lg text-xs font-bold bg-[#f2c14e] text-[#0b1411] hover:bg-[#f6cf6f] cursor-pointer"
                  >
                    Xem kết quả sau khi cắt
                  </button>
                </div>
              )}

              {tool === 'filter' && (
                <div className="space-y-4">
                  <div>
                    <div className="text-xs font-semibold text-white mb-2">Chế độ lọc tài liệu</div>
                    <div className="grid grid-cols-2 gap-2">
                      {FILTER_OPTIONS.map((opt) => {
                        const active = activePage.filter === opt.key;
                        return (
                          <button
                            key={opt.key}
                            type="button"
                            onClick={() => rerenderPage(activePage.id, { filter: opt.key })}
                            className={`text-left p-2.5 rounded-lg border transition-colors cursor-pointer ${
                              active
                                ? 'border-[#f2c14e] bg-[#f2c14e]/15 text-white'
                                : 'border-white/10 bg-white/[0.03] text-[#c2d2ca] hover:bg-white/10'
                            }`}
                          >
                            <div className="text-xs font-semibold">{opt.label}</div>
                            <div className="text-[10px] opacity-70 mt-0.5">{opt.desc}</div>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {activePage.filter === 'bw' && (
                    <div>
                      <div className="flex justify-between text-xs mb-1">
                        <span className="text-[#c2d2ca]">Ngưỡng trắng đen</span>
                        <span className="font-mono text-[#f2c14e]">{activePage.adj.threshold}</span>
                      </div>
                      <input
                        type="range"
                        min={80}
                        max={220}
                        value={activePage.adj.threshold}
                        onChange={(e) =>
                          rerenderPage(activePage.id, {
                            adj: { ...activePage.adj, threshold: Number(e.target.value) },
                          })
                        }
                        className="w-full accent-[#f2c14e]"
                      />
                    </div>
                  )}

                  <div>
                    <div className="flex justify-between text-xs mb-1">
                      <span className="text-[#c2d2ca]">Độ sáng</span>
                      <span className="font-mono text-[#f2c14e]">{activePage.adj.brightness}</span>
                    </div>
                    <input
                      type="range"
                      min={-40}
                      max={40}
                      value={activePage.adj.brightness}
                      onChange={(e) =>
                        rerenderPage(activePage.id, {
                          adj: { ...activePage.adj, brightness: Number(e.target.value) },
                        })
                      }
                      className="w-full accent-[#f2c14e]"
                    />
                  </div>

                  <div>
                    <div className="flex justify-between text-xs mb-1">
                      <span className="text-[#c2d2ca]">Độ tương phản</span>
                      <span className="font-mono text-[#f2c14e]">{activePage.adj.contrast}</span>
                    </div>
                    <input
                      type="range"
                      min={-40}
                      max={50}
                      value={activePage.adj.contrast}
                      onChange={(e) =>
                        rerenderPage(activePage.id, {
                          adj: { ...activePage.adj, contrast: Number(e.target.value) },
                        })
                      }
                      className="w-full accent-[#f2c14e]"
                    />
                  </div>

                  {activePage.filter !== 'gray' && activePage.filter !== 'bw' && (
                    <div>
                      <div className="flex justify-between text-xs mb-1">
                        <span className="text-[#c2d2ca]">Độ bão hòa màu</span>
                        <span className="font-mono text-[#f2c14e]">{activePage.adj.saturation}</span>
                      </div>
                      <input
                        type="range"
                        min={-50}
                        max={50}
                        value={activePage.adj.saturation}
                        onChange={(e) =>
                          rerenderPage(activePage.id, {
                            adj: { ...activePage.adj, saturation: Number(e.target.value) },
                          })
                        }
                        className="w-full accent-[#f2c14e]"
                      />
                    </div>
                  )}

                  <button
                    type="button"
                    onClick={() => rerenderPage(activePage.id, { adj: { ...DEFAULT_ADJ } })}
                    className="w-full py-1.5 rounded-lg text-xs text-[#9cb1a7] hover:text-white border border-white/10 hover:bg-white/5 cursor-pointer"
                  >
                    Đặt lại độ sáng / màu sắc
                  </button>
                </div>
              )}

              {tool === 'text' && (
                <div className="space-y-4">
                  <div>
                    <label className="block text-xs font-semibold text-white mb-1.5">
                      Chữ / ghi chú chèn lên ảnh
                    </label>
                    <input
                      type="text"
                      value={activePage.overlay.text}
                      placeholder="VD: Minh chứng họp tổ 10/2026"
                      onChange={(e) =>
                        rerenderPage(activePage.id, {
                          overlay: { ...activePage.overlay, text: e.target.value },
                        })
                      }
                      className="w-full px-3 py-2 rounded-lg text-xs bg-white/10 border border-white/15 text-white outline-none focus:border-[#f2c14e]"
                    />
                  </div>
                  <div>
                    <div className="text-xs font-semibold text-white mb-1.5">Vị trí</div>
                    <div className="grid grid-cols-3 gap-2">
                      {[
                        { key: 'top' as const, label: 'Trên' },
                        { key: 'center' as const, label: 'Giữa' },
                        { key: 'bottom' as const, label: 'Dưới' },
                      ].map((pos) => (
                        <button
                          key={pos.key}
                          type="button"
                          onClick={() =>
                            rerenderPage(activePage.id, {
                              overlay: { ...activePage.overlay, position: pos.key },
                            })
                          }
                          className={`py-1.5 rounded-lg text-xs font-medium cursor-pointer border ${
                            activePage.overlay.position === pos.key
                              ? 'border-[#f2c14e] bg-[#f2c14e]/15 text-[#f2c14e]'
                              : 'border-white/10 bg-white/5 text-[#c2d2ca]'
                          }`}
                        >
                          {pos.label}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div>
                    <div className="text-xs font-semibold text-white mb-1.5">Cỡ chữ</div>
                    <div className="grid grid-cols-3 gap-2">
                      {[
                        { key: 'sm' as const, label: 'Nhỏ' },
                        { key: 'md' as const, label: 'Vừa' },
                        { key: 'lg' as const, label: 'Lớn' },
                      ].map((sz) => (
                        <button
                          key={sz.key}
                          type="button"
                          onClick={() =>
                            rerenderPage(activePage.id, {
                              overlay: { ...activePage.overlay, size: sz.key },
                            })
                          }
                          className={`py-1.5 rounded-lg text-xs font-medium cursor-pointer border ${
                            activePage.overlay.size === sz.key
                              ? 'border-[#f2c14e] bg-[#f2c14e]/15 text-[#f2c14e]'
                              : 'border-white/10 bg-white/5 text-[#c2d2ca]'
                          }`}
                        >
                          {sz.label}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div>
                    <div className="text-xs font-semibold text-white mb-1.5">Màu chữ</div>
                    <div className="flex gap-2">
                      {['#ffffff', '#f2c14e', '#111827'].map((color) => (
                        <button
                          key={color}
                          type="button"
                          onClick={() =>
                            rerenderPage(activePage.id, {
                              overlay: { ...activePage.overlay, color },
                            })
                          }
                          className={`w-8 h-8 rounded-full border-2 cursor-pointer ${
                            activePage.overlay.color === color
                              ? 'border-[#f2c14e] scale-110'
                              : 'border-white/30'
                          }`}
                          style={{ backgroundColor: color }}
                          aria-label={`Chọn màu ${color}`}
                        />
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* Output File Name */}
              <div className="pt-4 border-t border-white/10">
                <label className="block text-[11px] font-medium text-[#9cb1a7] mb-1">
                  Tên tệp minh chứng khi lưu
                </label>
                <input
                  type="text"
                  value={docName}
                  onChange={(e) => setDocName(e.target.value)}
                  className="w-full px-3 py-1.5 rounded-lg text-xs bg-white/10 border border-white/15 text-white outline-none focus:border-[#f2c14e]"
                  placeholder="Minh_chung_scan"
                />
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Bottom Queue & Export Bar */}
      <div className="border-t border-white/10 bg-[#0d1814] px-4 sm:px-6 py-3 shrink-0 space-y-2.5">
        {notice && (
          <div className="text-xs text-[#f2c14e] bg-[#f2c14e]/10 border border-[#f2c14e]/25 rounded-lg px-3 py-1.5">
            {notice}
          </div>
        )}

        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          {/* Pages Strip */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1 md:pb-0 min-w-0">
            {pages.map((p, idx) => {
              const active = idx === activeIdx;
              return (
                <div
                  key={p.id}
                  className={`relative flex items-center gap-1.5 p-1 rounded-lg border shrink-0 transition-colors ${
                    active
                      ? 'border-[#f2c14e] bg-[#f2c14e]/15'
                      : 'border-white/10 bg-white/[0.03]'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setActiveIdx(idx)}
                    className="flex items-center gap-1.5 cursor-pointer"
                  >
                    <img
                      src={p.previewDataUrl}
                      alt={`Trang ${idx + 1}`}
                      className="w-9 h-11 rounded object-cover bg-white"
                    />
                    <span className="text-[11px] font-mono text-white/90 pr-1">
                      #{idx + 1}
                    </span>
                  </button>
                  {active && (
                    <div className="flex flex-col gap-0.5 pr-0.5">
                      <div className="flex gap-0.5">
                        <button
                          type="button"
                          onClick={() => movePage(idx, -1)}
                          disabled={idx === 0}
                          className="p-0.5 rounded bg-white/10 disabled:opacity-30 cursor-pointer"
                          title="Chuyển sang trái"
                        >
                          <ChevronLeft className="w-3 h-3" />
                        </button>
                        <button
                          type="button"
                          onClick={() => movePage(idx, 1)}
                          disabled={idx === pages.length - 1}
                          className="p-0.5 rounded bg-white/10 disabled:opacity-30 cursor-pointer"
                          title="Chuyển sang phải"
                        >
                          <ChevronRight className="w-3 h-3" />
                        </button>
                      </div>
                      <button
                        type="button"
                        onClick={() => deletePage(idx)}
                        className="p-0.5 rounded bg-red-500/20 text-red-300 hover:bg-red-500/35 flex justify-center cursor-pointer"
                        title="Xóa trang"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
            {pages.length > 0 && (
              <span className="text-[11px] text-[#9cb1a7] whitespace-nowrap pl-1 tabular-nums">
                {pages.length} trang · ~{formatFileSize(totalSizeBytes)}
              </span>
            )}
          </div>

          {/* Export / Attach Buttons */}
          {pages.length > 0 && (
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                disabled={exporting}
                onClick={() => handleAttachPdf(true)}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium bg-white/10 hover:bg-white/15 text-white border border-white/15 cursor-pointer disabled:opacity-50 whitespace-nowrap"
              >
                <Download className="w-3.5 h-3.5" />
                Tải PDF
              </button>
              <button
                type="button"
                disabled={exporting}
                onClick={handleAttachImages}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold bg-white/15 hover:bg-white/25 text-white border border-white/20 cursor-pointer disabled:opacity-50 whitespace-nowrap"
              >
                <Images className="w-3.5 h-3.5" />
                Đính kèm ảnh JPG
              </button>
              <button
                type="button"
                disabled={exporting}
                onClick={() => handleAttachPdf(false)}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-bold bg-[#f2c14e] text-[#0b1411] hover:bg-[#f6cf6f] cursor-pointer disabled:opacity-50 whitespace-nowrap"
              >
                {exporting ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <FileCheck2 className="w-3.5 h-3.5" />
                )}
                Ghép PDF &amp; đính kèm
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
