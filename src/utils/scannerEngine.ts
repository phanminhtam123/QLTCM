export interface Point {
  x: number; // normalized 0..1 relative to source image width
  y: number; // normalized 0..1 relative to source image height
}

export type QuadCorners = [Point, Point, Point, Point]; // [TL, TR, BR, BL]

export type ScanFilter = 'original' | 'magic' | 'gray' | 'bw';

export interface ScanAdjustments {
  brightness: number; // -50..50
  contrast: number; // -50..50
  saturation: number; // -50..50
  threshold: number; // 80..220 (used for bw filter)
}

export interface TextOverlay {
  text: string;
  position: 'top' | 'bottom' | 'center';
  color: string;
  size: 'sm' | 'md' | 'lg';
}

export interface ScannedPage {
  id: string;
  name: string;
  rawDataUrl: string;
  corners: QuadCorners;
  filter: ScanFilter;
  adj: ScanAdjustments;
  overlay: TextOverlay;
  previewDataUrl: string;
  size: number;
  width: number;
  height: number;
}

export const DEFAULT_CORNERS: QuadCorners = [
  { x: 0.06, y: 0.06 },
  { x: 0.94, y: 0.06 },
  { x: 0.94, y: 0.94 },
  { x: 0.06, y: 0.94 },
];

export const FULL_CORNERS: QuadCorners = [
  { x: 0, y: 0 },
  { x: 1, y: 0 },
  { x: 1, y: 1 },
  { x: 0, y: 1 },
];

export const DEFAULT_ADJ: ScanAdjustments = {
  brightness: 0,
  contrast: 0,
  saturation: 0,
  threshold: 148,
};

export const DEFAULT_OVERLAY: TextOverlay = {
  text: '',
  position: 'bottom',
  color: '#ffffff',
  size: 'md',
};

export function loadImageElement(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Không thể tải ảnh để xử lý.'));
    img.src = src;
  });
}

export async function fileToOptimizedDataUrl(file: File, maxDim = 1600): Promise<string> {
  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await loadImageElement(objectUrl);
    let w = img.naturalWidth || img.width;
    let h = img.naturalHeight || img.height;
    if (w > maxDim || h > maxDim) {
      const scale = maxDim / Math.max(w, h);
      w = Math.round(w * scale);
      h = Math.round(h * scale);
    }
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Trình duyệt không hỗ trợ Canvas 2D.');
    ctx.drawImage(img, 0, 0, w, h);
    return canvas.toDataURL('image/jpeg', 0.88);
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

export async function rotateDataUrl90(dataUrl: string, dir: 'left' | 'right'): Promise<string> {
  const img = await loadImageElement(dataUrl);
  const canvas = document.createElement('canvas');
  canvas.width = img.naturalHeight;
  canvas.height = img.naturalWidth;
  const ctx = canvas.getContext('2d');
  if (!ctx) return dataUrl;
  ctx.translate(canvas.width / 2, canvas.height / 2);
  ctx.rotate(dir === 'right' ? Math.PI / 2 : -Math.PI / 2);
  ctx.drawImage(img, -img.naturalWidth / 2, -img.naturalHeight / 2);
  return canvas.toDataURL('image/jpeg', 0.9);
}

/**
 * Solves 8x8 linear system A*x = b using Gaussian elimination with partial pivoting
 */
function solveLinear8(A: number[][], b: number[]): number[] | null {
  const n = 8;
  const M = A.map((row, i) => [...row, b[i]]);

  for (let col = 0; col < n; col++) {
    let pivot = col;
    let maxVal = Math.abs(M[col][col]);
    for (let r = col + 1; r < n; r++) {
      const val = Math.abs(M[r][col]);
      if (val > maxVal) {
        maxVal = val;
        pivot = r;
      }
    }
    if (maxVal < 1e-10) return null;
    if (pivot !== col) {
      const tmp = M[col];
      M[col] = M[pivot];
      M[pivot] = tmp;
    }
    const diag = M[col][col];
    for (let c = col; c <= n; c++) M[col][c] /= diag;
    for (let r = 0; r < n; r++) {
      if (r === col) continue;
      const factor = M[r][col];
      for (let c = col; c <= n; c++) M[r][c] -= factor * M[col][c];
    }
  }
  return M.map((row) => row[n]);
}

/**
 * Computes homography mapping destination (u,v) -> source (x,y)
 */
function computeHomography(dstPts: Point[], srcPts: Point[]): number[] | null {
  const A: number[][] = [];
  const b: number[] = [];
  for (let i = 0; i < 4; i++) {
    const u = dstPts[i].x;
    const v = dstPts[i].y;
    const x = srcPts[i].x;
    const y = srcPts[i].y;
    A.push([u, v, 1, 0, 0, 0, -u * x, -v * x]);
    b.push(x);
    A.push([0, 0, 0, u, v, 1, -u * y, -v * y]);
    b.push(y);
  }
  const h = solveLinear8(A, b);
  return h ? [...h, 1] : null;
}

const dist = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y);

function clamp(v: number, min = 0, max = 255): number {
  return v < min ? min : v > max ? max : v;
}

function isFullQuad(q: QuadCorners): boolean {
  const eps = 0.005;
  return (
    Math.abs(q[0].x) < eps &&
    Math.abs(q[0].y) < eps &&
    Math.abs(q[1].x - 1) < eps &&
    Math.abs(q[1].y) < eps &&
    Math.abs(q[2].x - 1) < eps &&
    Math.abs(q[2].y - 1) < eps &&
    Math.abs(q[3].x) < eps &&
    Math.abs(q[3].y - 1) < eps
  );
}

export async function renderScannedPage(
  rawDataUrl: string,
  corners: QuadCorners,
  filter: ScanFilter,
  adj: ScanAdjustments,
  overlay: TextOverlay,
  options?: { maxOutputDim?: number; quality?: number }
): Promise<{ dataUrl: string; size: number; width: number; height: number }> {
  const maxOutputDim = options?.maxOutputDim ?? 1280;
  const quality = options?.quality ?? 0.8;

  const img = await loadImageElement(rawDataUrl);
  const srcW = img.naturalWidth || img.width;
  const srcH = img.naturalHeight || img.height;

  // Source canvas
  const srcCanvas = document.createElement('canvas');
  srcCanvas.width = srcW;
  srcCanvas.height = srcH;
  const srcCtx = srcCanvas.getContext('2d', { willReadFrequently: true });
  if (!srcCtx) throw new Error('Không thể khởi tạo Canvas 2D.');
  srcCtx.drawImage(img, 0, 0, srcW, srcH);

  const srcPts: Point[] = [
    { x: corners[0].x * srcW, y: corners[0].y * srcH },
    { x: corners[1].x * srcW, y: corners[1].y * srcH },
    { x: corners[2].x * srcW, y: corners[2].y * srcH },
    { x: corners[3].x * srcW, y: corners[3].y * srcH },
  ];

  // Determine destination aspect from quad edge lengths
  const topW = dist(srcPts[0], srcPts[1]);
  const botW = dist(srcPts[3], srcPts[2]);
  const leftH = dist(srcPts[0], srcPts[3]);
  const rightH = dist(srcPts[1], srcPts[2]);
  let dstW = Math.max(200, Math.round(Math.max(topW, botW)));
  let dstH = Math.max(200, Math.round(Math.max(leftH, rightH)));

  if (dstW > maxOutputDim || dstH > maxOutputDim) {
    const s = maxOutputDim / Math.max(dstW, dstH);
    dstW = Math.max(100, Math.round(dstW * s));
    dstH = Math.max(100, Math.round(dstH * s));
  }

  const outCanvas = document.createElement('canvas');
  outCanvas.width = dstW;
  outCanvas.height = dstH;
  const outCtx = outCanvas.getContext('2d', { willReadFrequently: true });
  if (!outCtx) throw new Error('Không thể tạo canvas kết quả.');

  if (isFullQuad(corners)) {
    outCtx.drawImage(srcCanvas, 0, 0, dstW, dstH);
  } else {
    const dstPts: Point[] = [
      { x: 0, y: 0 },
      { x: dstW - 1, y: 0 },
      { x: dstW - 1, y: dstH - 1 },
      { x: 0, y: dstH - 1 },
    ];
    const H = computeHomography(dstPts, srcPts);
    if (!H) {
      outCtx.drawImage(srcCanvas, 0, 0, dstW, dstH);
    } else {
      const srcData = srcCtx.getImageData(0, 0, srcW, srcH).data;
      const outImg = outCtx.createImageData(dstW, dstH);
      const outData = outImg.data;
      const [h0, h1, h2, h3, h4, h5, h6, h7] = H;

      for (let v = 0; v < dstH; v++) {
        for (let u = 0; u < dstW; u++) {
          const denom = h6 * u + h7 * v + 1;
          const sx = (h0 * u + h1 * v + h2) / denom;
          const sy = (h3 * u + h4 * v + h5) / denom;
          const oi = (v * dstW + u) * 4;

          if (sx < 0 || sx >= srcW - 1 || sy < 0 || sy >= srcH - 1) {
            outData[oi] = 255;
            outData[oi + 1] = 255;
            outData[oi + 2] = 255;
            outData[oi + 3] = 255;
            continue;
          }

          const x0 = sx | 0;
          const y0 = sy | 0;
          const fx = sx - x0;
          const fy = sy - y0;
          const w00 = (1 - fx) * (1 - fy);
          const w10 = fx * (1 - fy);
          const w01 = (1 - fx) * fy;
          const w11 = fx * fy;

          const i00 = (y0 * srcW + x0) * 4;
          const i10 = i00 + 4;
          const i01 = i00 + srcW * 4;
          const i11 = i01 + 4;

          outData[oi] =
            srcData[i00] * w00 +
            srcData[i10] * w10 +
            srcData[i01] * w01 +
            srcData[i11] * w11;
          outData[oi + 1] =
            srcData[i00 + 1] * w00 +
            srcData[i10 + 1] * w10 +
            srcData[i01 + 1] * w01 +
            srcData[i11 + 1] * w11;
          outData[oi + 2] =
            srcData[i00 + 2] * w00 +
            srcData[i10 + 2] * w10 +
            srcData[i01 + 2] * w01 +
            srcData[i11 + 2] * w11;
          outData[oi + 3] = 255;
        }
      }
      outCtx.putImageData(outImg, 0, 0);
    }
  }

  // Apply filter & color adjustments
  const hasFilter =
    filter !== 'original' ||
    adj.brightness !== 0 ||
    adj.contrast !== 0 ||
    adj.saturation !== 0;

  if (hasFilter) {
    const imgData = outCtx.getImageData(0, 0, dstW, dstH);
    const d = imgData.data;

    const brightShift = adj.brightness * 2.2;
    const contrastFactor = Math.pow((adj.contrast + 100) / 100, 2);
    const satFactor = (adj.saturation + 100) / 100;
    const magicContrast = 1.32;
    const magicBright = 16;

    for (let i = 0; i < d.length; i += 4) {
      let r = d[i];
      let g = d[i + 1];
      let b = d[i + 2];

      if (filter === 'magic') {
        // Lift paper whites & boost ink clarity
        r = clamp((r - 128) * magicContrast + 128 + magicBright);
        g = clamp((g - 128) * magicContrast + 128 + magicBright);
        b = clamp((b - 128) * magicContrast + 128 + magicBright);
        const lumM = 0.299 * r + 0.587 * g + 0.114 * b;
        if (lumM > 195) {
          const boost = (lumM - 195) * 0.7;
          r = clamp(r + boost);
          g = clamp(g + boost);
          b = clamp(b + boost);
        }
      }

      // User brightness & contrast
      if (adj.brightness !== 0 || adj.contrast !== 0) {
        r = clamp((r - 128) * contrastFactor + 128 + brightShift);
        g = clamp((g - 128) * contrastFactor + 128 + brightShift);
        b = clamp((b - 128) * contrastFactor + 128 + brightShift);
      }

      // User saturation
      if (adj.saturation !== 0 && filter !== 'gray' && filter !== 'bw') {
        const lum = 0.299 * r + 0.587 * g + 0.114 * b;
        r = clamp(lum + (r - lum) * satFactor);
        g = clamp(lum + (g - lum) * satFactor);
        b = clamp(lum + (b - lum) * satFactor);
      }

      if (filter === 'gray') {
        const lum = clamp(0.299 * r + 0.587 * g + 0.114 * b);
        r = g = b = lum;
      } else if (filter === 'bw') {
        const lum = 0.299 * r + 0.587 * g + 0.114 * b;
        const v = lum >= adj.threshold ? 255 : 18;
        r = g = b = v;
      }

      d[i] = r;
      d[i + 1] = g;
      d[i + 2] = b;
    }

    outCtx.putImageData(imgData, 0, 0);
  }

  // Optional text overlay / caption stamp
  const txt = overlay.text.trim();
  if (txt) {
    const scaleFont = overlay.size === 'sm' ? 0.026 : overlay.size === 'lg' ? 0.044 : 0.034;
    const fontSize = Math.max(14, Math.round(Math.min(dstW, dstH) * scaleFont));
    outCtx.font = `600 ${fontSize}px "Be Vietnam Pro", system-ui, sans-serif`;
    outCtx.textAlign = 'center';
    outCtx.textBaseline = 'middle';

    const maxTextW = dstW * 0.88;
    const metrics = outCtx.measureText(txt);
    const boxW = Math.min(dstW * 0.94, metrics.width + fontSize * 1.4);
    const boxH = fontSize * 1.75;
    const cx = dstW / 2;
    const cy =
      overlay.position === 'top'
        ? boxH / 2 + fontSize * 0.7
        : overlay.position === 'center'
        ? dstH / 2
        : dstH - boxH / 2 - fontSize * 0.7;

    outCtx.fillStyle =
      overlay.color === '#111827' ? 'rgba(255,255,255,0.82)' : 'rgba(11,20,17,0.72)';
    const rx = cx - boxW / 2;
    const ry = cy - boxH / 2;
    const radius = Math.min(10, boxH / 3);
    outCtx.beginPath();
    outCtx.roundRect(rx, ry, boxW, boxH, radius);
    outCtx.fill();

    outCtx.fillStyle = overlay.color || '#ffffff';
    outCtx.fillText(txt, cx, cy, maxTextW);
  }

  const dataUrl = outCanvas.toDataURL('image/jpeg', quality);
  const size = Math.round((dataUrl.length * 3) / 4);
  return { dataUrl, size, width: dstW, height: dstH };
}
