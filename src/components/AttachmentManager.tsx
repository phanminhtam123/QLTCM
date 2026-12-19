import React, { useRef, useState } from 'react';
import {
  ExternalLink,
  FileText,
  Image as ImageIcon,
  Link2,
  Paperclip,
  Plus,
  ScanLine,
  Trash2,
  Upload,
} from 'lucide-react';
import { Attachment } from '../types';
import { formatFileSize, isSafeHttpUrl } from '../utils/storage';
import { DocumentScannerModal } from './DocumentScannerModal';

const MAX_FILE_BYTES = 1.2 * 1024 * 1024; // 1.2 MB per file to keep localStorage responsive

interface AttachmentManagerProps {
  attachments: Attachment[];
  defaultScanTitle?: string;
  onChange: (next: Attachment[]) => void;
  onError?: (msg: string) => void;
}

async function compressImageIfNeeded(file: File): Promise<{ dataUrl: string; size: number }> {
  const readAsDataUrl = (f: Blob) =>
    new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result));
      reader.onerror = () => reject(new Error('Không thể đọc tệp'));
      reader.readAsDataURL(f);
    });

  if (!file.type.startsWith('image/') || file.size <= 350 * 1024) {
    const dataUrl = await readAsDataUrl(file);
    return { dataUrl, size: file.size };
  }

  return new Promise((resolve, reject) => {
    const img = new Image();
    const objectUrl = URL.createObjectURL(file);
    img.onload = () => {
      URL.revokeObjectURL(objectUrl);
      const maxDim = 1280;
      let { width, height } = img;
      if (width > maxDim || height > maxDim) {
        const scale = maxDim / Math.max(width, height);
        width = Math.round(width * scale);
        height = Math.round(height * scale);
      }
      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        readAsDataUrl(file).then((dataUrl) => resolve({ dataUrl, size: file.size })).catch(reject);
        return;
      }
      ctx.drawImage(img, 0, 0, width, height);
      const dataUrl = canvas.toDataURL('image/jpeg', 0.78);
      const estSize = Math.round((dataUrl.length * 3) / 4);
      resolve({ dataUrl, size: estSize });
    };
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      readAsDataUrl(file).then((dataUrl) => resolve({ dataUrl, size: file.size })).catch(reject);
    };
    img.src = objectUrl;
  });
}

export function AttachmentManager({
  attachments,
  defaultScanTitle,
  onChange,
  onError,
}: AttachmentManagerProps) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [linkOpen, setLinkOpen] = useState(false);
  const [scannerOpen, setScannerOpen] = useState(false);
  const [linkName, setLinkName] = useState('');
  const [linkUrl, setLinkUrl] = useState('');
  const [linkNote, setLinkNote] = useState('');

  const handleFiles = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    e.target.value = '';
    if (!files.length) return;

    const added: Attachment[] = [];
    for (const file of files) {
      if (!file.type.startsWith('image/') && file.size > MAX_FILE_BYTES) {
        onError?.(
          `Tệp "${file.name}" vượt quá 1.2 MB. Vui lòng nén nhỏ hoặc đính kèm qua liên kết Google Drive / OneDrive.`
        );
        continue;
      }
      try {
        const { dataUrl, size } = await compressImageIfNeeded(file);
        if (size > MAX_FILE_BYTES) {
          onError?.(
            `Ảnh "${file.name}" sau khi nén vẫn lớn hơn 1.2 MB. Vui lòng chọn ảnh nhỏ hơn hoặc dán liên kết.`
          );
          continue;
        }
        added.push({
          id: `att_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`,
          name: file.name,
          type: 'file',
          mime: file.type.startsWith('image/') ? 'image/jpeg' : file.type || 'application/octet-stream',
          size,
          dataUrl,
          addedAt: Date.now(),
        });
      } catch {
        onError?.(`Không thể tải tệp "${file.name}".`);
      }
    }

    if (added.length > 0) {
      onChange([...attachments, ...added]);
    }
  };

  const handleAddLink = () => {
    const trimmedUrl = linkUrl.trim();
    const finalUrl = /^https?:\/\//i.test(trimmedUrl) ? trimmedUrl : `https://${trimmedUrl}`;
    if (!trimmedUrl || !isSafeHttpUrl(finalUrl)) {
      onError?.('Vui lòng nhập liên kết hợp lệ (bắt đầu bằng https:// hoặc http://).');
      return;
    }
    const name = linkName.trim() || trimmedUrl;
    onChange([
      ...attachments,
      {
        id: `att_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`,
        name,
        type: 'link',
        url: finalUrl,
        note: linkNote.trim() || undefined,
        addedAt: Date.now(),
      },
    ]);
    setLinkName('');
    setLinkUrl('');
    setLinkNote('');
    setLinkOpen(false);
  };

  const removeAttachment = (id: string) => {
    onChange(attachments.filter((a) => a.id !== id));
  };

  const updateNote = (id: string, note: string) => {
    onChange(attachments.map((a) => (a.id === id ? { ...a, note } : a)));
  };

  return (
    <div
      className="pt-4 mt-5 space-y-3"
      style={{ borderTop: '1px solid var(--bd)' }}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Paperclip className="w-4 h-4" style={{ color: 'var(--ac)' }} />
          <span className="text-xs font-bold" style={{ color: 'var(--tx)' }}>
            Minh chứng kèm theo ({attachments.length})
          </span>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setScannerOpen(true)}
            className="app-btn-primary inline-flex items-center gap-1.5 text-xs py-1.5 px-3"
          >
            <ScanLine className="w-3.5 h-3.5" />
            Quét ảnh (ScanPDF)
          </button>
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="app-btn-secondary inline-flex items-center gap-1.5 text-xs py-1.5 px-3"
          >
            <Upload className="w-3.5 h-3.5" />
            Chọn tệp / ảnh
          </button>
          <button
            type="button"
            onClick={() => setLinkOpen((v) => !v)}
            className="app-btn-secondary inline-flex items-center gap-1.5 text-xs py-1.5 px-3"
          >
            <Link2 className="w-3.5 h-3.5" />
            Thêm liên kết
          </button>
          <input
            ref={fileRef}
            type="file"
            multiple
            accept="image/*,.pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.txt"
            className="hidden"
            onChange={handleFiles}
          />
        </div>
      </div>

      <p className="text-[11px]" style={{ color: 'var(--mut)' }}>
        Dùng <strong>Quét ảnh (ScanPDF)</strong> để chụp từ camera, cắt 4 góc phối cảnh, lọc trắng đen và ghép nhiều trang thành 1 PDF; hoặc chọn tệp có sẵn / gắn liên kết Google Drive.
      </p>

      <DocumentScannerModal
        open={scannerOpen}
        defaultTitle={defaultScanTitle || 'Minh_chung_scan'}
        onAttach={(newItems) => onChange([...attachments, ...newItems])}
        onClose={() => setScannerOpen(false)}
      />

      {linkOpen && (
        <div
          className="p-3.5 space-y-2.5"
          style={{
            backgroundColor: 'var(--surface-2)',
            border: '1px solid var(--bd)',
            borderRadius: 'var(--radius-sm)',
          }}
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <div>
              <label className="block text-[11px] font-medium mb-1" style={{ color: 'var(--tx-2)' }}>
                Tên minh chứng / tài liệu
              </label>
              <input
                type="text"
                className="app-input text-xs py-1.5"
                placeholder="VD: Ảnh cuộc họp tháng 10"
                value={linkName}
                onChange={(e) => setLinkName(e.target.value)}
              />
            </div>
            <div>
              <label className="block text-[11px] font-medium mb-1" style={{ color: 'var(--tx-2)' }}>
                Đường dẫn (URL) *
              </label>
              <input
                type="text"
                className="app-input text-xs py-1.5"
                placeholder="https://drive.google.com/..."
                value={linkUrl}
                onChange={(e) => setLinkUrl(e.target.value)}
              />
            </div>
          </div>
          <div className="flex flex-col sm:flex-row gap-2 sm:items-end">
            <div className="flex-1">
              <label className="block text-[11px] font-medium mb-1" style={{ color: 'var(--tx-2)' }}>
                Ghi chú ngắn (tùy chọn)
              </label>
              <input
                type="text"
                className="app-input text-xs py-1.5"
                placeholder="VD: Đã ký tên đầy đủ"
                value={linkNote}
                onChange={(e) => setLinkNote(e.target.value)}
              />
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setLinkOpen(false)}
                className="app-btn-secondary text-xs py-1.5 px-3"
              >
                Đóng
              </button>
              <button
                type="button"
                onClick={handleAddLink}
                className="app-btn-primary inline-flex items-center gap-1 text-xs py-1.5 px-3"
              >
                <Plus className="w-3.5 h-3.5" />
                Gắn link
              </button>
            </div>
          </div>
        </div>
      )}

      {attachments.length > 0 && (
        <div className="space-y-2">
          {attachments.map((att) => {
            const isImg = att.type === 'file' && att.mime?.startsWith('image/') && att.dataUrl;
            return (
              <div
                key={att.id}
                className="flex items-start gap-3 p-2.5"
                style={{
                  backgroundColor: 'var(--surface-2)',
                  border: '1px solid var(--bd)',
                  borderRadius: 'var(--radius-sm)',
                }}
              >
                {isImg ? (
                  <img
                    src={att.dataUrl}
                    alt={att.name}
                    className="w-12 h-12 rounded object-cover shrink-0 border"
                    style={{ borderColor: 'var(--bd)' }}
                  />
                ) : (
                  <div
                    className="w-10 h-10 rounded flex items-center justify-center shrink-0"
                    style={{ backgroundColor: 'var(--surface)', color: 'var(--ac)' }}
                  >
                    {att.type === 'link' ? (
                      <Link2 className="w-4 h-4" />
                    ) : att.mime?.startsWith('image/') ? (
                      <ImageIcon className="w-4 h-4" />
                    ) : (
                      <FileText className="w-4 h-4" />
                    )}
                  </div>
                )}

                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-semibold truncate" style={{ color: 'var(--tx)' }}>
                      {att.name}
                    </span>
                    {att.size ? (
                      <span className="text-[11px] tabular-nums shrink-0" style={{ color: 'var(--mut)' }}>
                        {formatFileSize(att.size)}
                      </span>
                    ) : att.type === 'link' && isSafeHttpUrl(att.url) ? (
                      <a
                        href={att.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-0.5 text-[11px] shrink-0 hover:underline"
                        style={{ color: 'var(--ac)' }}
                      >
                        Mở
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    ) : null}
                  </div>
                  <input
                    type="text"
                    className="w-full text-[11px] bg-transparent border-b outline-none py-0.5"
                    style={{ borderColor: 'var(--bd-strong)', color: 'var(--tx-2)' }}
                    placeholder="Ghi chú minh chứng..."
                    value={att.note || ''}
                    onChange={(e) => updateNote(att.id, e.target.value)}
                  />
                </div>

                <button
                  type="button"
                  onClick={() => removeAttachment(att.id)}
                  className="app-btn-danger p-1.5 shrink-0"
                  title="Gỡ minh chứng"
                  aria-label="Gỡ minh chứng"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
