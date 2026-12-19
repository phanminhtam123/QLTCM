import { jsPDF } from 'jspdf';
import { ScannedPage } from './scannerEngine';

/**
 * Combines scanned pages into a single A4 PDF (portrait/landscape chosen per page).
 * Returns a data URL string and approximate byte size.
 */
export function buildPdfFromScannedPages(
  pages: ScannedPage[]
): { dataUrl: string; size: number } {
  if (!pages.length) {
    throw new Error('Không có trang nào để tạo PDF.');
  }

  const first = pages[0];
  const firstLandscape = first.width > first.height;
  const pdf = new jsPDF({
    orientation: firstLandscape ? 'landscape' : 'portrait',
    unit: 'mm',
    format: 'a4',
    compress: true,
  });

  pages.forEach((page, idx) => {
    const isLandscape = page.width > page.height;
    if (idx > 0) {
      pdf.addPage('a4', isLandscape ? 'landscape' : 'portrait');
    }

    const pageW = pdf.internal.pageSize.getWidth();
    const pageH = pdf.internal.pageSize.getHeight();
    const margin = 8;
    const availW = pageW - margin * 2;
    const availH = pageH - margin * 2;

    const ratio = Math.min(availW / page.width, availH / page.height);
    const drawW = page.width * ratio;
    const drawH = page.height * ratio;
    const offsetX = (pageW - drawW) / 2;
    const offsetY = (pageH - drawH) / 2;

    pdf.addImage(page.previewDataUrl, 'JPEG', offsetX, offsetY, drawW, drawH, undefined, 'FAST');
  });

  const dataUrl = pdf.output('datauristring');
  const size = Math.round((dataUrl.length * 3) / 4);
  return { dataUrl, size };
}

export function downloadDataUrl(dataUrl: string, fileName: string): void {
  const a = document.createElement('a');
  a.href = dataUrl;
  a.download = fileName;
  a.click();
}
