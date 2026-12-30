import { PatchShape } from '../types/studio';

export const MAX_ARTWORK_FILE_BYTES = 5 * 1024 * 1024; // 5 MB
const ALLOWED_MIME_TYPES = new Set([
  'image/png',
  'image/jpeg',
  'image/jpg',
  'image/webp',
  'image/svg+xml',
]);

export function validateArtworkFile(file: File): { valid: boolean; error?: string } {
  const ext = file.name.split('.').pop()?.toLowerCase() ?? '';
  const validExt = ['png', 'jpg', 'jpeg', 'webp', 'svg'].includes(ext);

  if (!ALLOWED_MIME_TYPES.has(file.type) && !validExt) {
    return {
      valid: false,
      error: 'Format file tidak didukung. Gunakan PNG, JPG, WEBP, atau SVG.',
    };
  }
  if (file.size > MAX_ARTWORK_FILE_BYTES) {
    return {
      valid: false,
      error: 'Ukuran file melebihi batas maksimal 5 MB. Silakan perkecil file terlebih dahulu.',
    };
  }
  return { valid: true };
}

/**
 * Mengompresi gambar upload menjadi PNG beresolusi aman (maks 560px) agar ringan
 * di kanvas dan tidak membebani kuota localStorage.
 */
export async function fileToCompressedArtworkDataUrl(
  file: File,
  maxDimension = 560
): Promise<{ dataUrl: string; aspectRatio: number; hasGradientOrPhoto: boolean }> {
  const rawUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result ?? ''));
    reader.onerror = () => reject(new Error('Gagal membaca file gambar.'));
    reader.readAsDataURL(file);
  });

  const img = await loadImageElement(rawUrl);
  const ratio = img.width > 0 && img.height > 0 ? img.width / img.height : 1;
  const scale =
    Math.max(img.width, img.height) > maxDimension
      ? maxDimension / Math.max(img.width, img.height)
      : 1;
  const targetW = Math.max(1, Math.round(img.width * scale));
  const targetH = Math.max(1, Math.round(img.height * scale));

  const canvas = document.createElement('canvas');
  canvas.width = targetW;
  canvas.height = targetH;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    return { dataUrl: rawUrl, aspectRatio: ratio, hasGradientOrPhoto: false };
  }
  ctx.drawImage(img, 0, 0, targetW, targetH);

  // Estimasi sederhana apakah gambar memiliki banyak warna/gradasi foto
  const isPhotoLike = detectColorComplexity(ctx, targetW, targetH);

  return {
    dataUrl: canvas.toDataURL('image/png'),
    aspectRatio: ratio,
    hasGradientOrPhoto: isPhotoLike,
  };
}

export type CropShapeMode = 'free' | 'square' | 'circle' | 'oval' | 'shield';

export interface CropTransformOptions {
  shape: CropShapeMode;
  zoom: number; // 1 .. 2.5
  rotationDeg: number; // -180 .. 180
  offsetX: number; // -0.5 .. 0.5
  offsetY: number; // -0.5 .. 0.5
}

/**
 * Memangkas (crop) gambar dengan bentuk (Bebas, 1:1, Lingkaran, Oval, atau Perisai/Shield)
 * beserta rotasi & zoom untuk ditempel ke kanvas.
 */
export async function applyCroppedShapeToDataUrl(
  sourceDataUrl: string,
  options: CropTransformOptions
): Promise<{ dataUrl: string; widthRatio: number; heightRatio: number }> {
  const img = await loadImageElement(sourceDataUrl);
  const outW = 480;
  const outH =
    options.shape === 'oval'
      ? 360
      : options.shape === 'shield'
        ? 520
        : options.shape === 'free'
          ? Math.max(240, Math.round(480 * (img.height / Math.max(1, img.width))))
          : 480;

  const canvas = document.createElement('canvas');
  canvas.width = outW;
  canvas.height = outH;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    return { dataUrl: sourceDataUrl, widthRatio: 1, heightRatio: 1 };
  }

  ctx.save();
  buildShapeClipPath(ctx, outW, outH, options.shape);
  ctx.clip();

  ctx.translate(outW / 2 + options.offsetX * outW * 0.4, outH / 2 + options.offsetY * outH * 0.4);
  ctx.rotate((options.rotationDeg * Math.PI) / 180);

  const coverScale = Math.max(outW / img.width, outH / img.height) * options.zoom;
  const drawW = img.width * coverScale;
  const drawH = img.height * coverScale;
  ctx.drawImage(img, -drawW / 2, -drawH / 2, drawW, drawH);
  ctx.restore();

  return {
    dataUrl: canvas.toDataURL('image/png'),
    widthRatio: 1,
    heightRatio: outH / outW,
  };
}

export function buildShapeClipPath(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  shape: CropShapeMode | PatchShape
): void {
  ctx.beginPath();
  if (shape === 'circle') {
    const r = Math.min(w, h) / 2;
    ctx.arc(w / 2, h / 2, r, 0, Math.PI * 2);
  } else if (shape === 'oval') {
    ctx.ellipse(w / 2, h / 2, w / 2, h / 2, 0, 0, Math.PI * 2);
  } else if (shape === 'shield') {
    ctx.moveTo(w * 0.12, h * 0.06);
    ctx.lineTo(w * 0.88, h * 0.06);
    ctx.quadraticCurveTo(w * 0.94, h * 0.06, w * 0.94, h * 0.14);
    ctx.lineTo(w * 0.92, h * 0.56);
    ctx.quadraticCurveTo(w * 0.86, h * 0.84, w * 0.5, h * 0.96);
    ctx.quadraticCurveTo(w * 0.14, h * 0.84, w * 0.08, h * 0.56);
    ctx.lineTo(w * 0.06, h * 0.14);
    ctx.quadraticCurveTo(w * 0.06, h * 0.06, w * 0.12, h * 0.06);
  } else if (shape === 'rounded_rect') {
    const r = Math.min(w, h) * 0.14;
    ctx.roundRect(0, 0, w, h, r);
  } else {
    ctx.rect(0, 0, w, h);
  }
  ctx.closePath();
}

function detectColorComplexity(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number
): boolean {
  try {
    const sampleW = Math.min(48, w);
    const sampleH = Math.min(48, h);
    const data = ctx.getImageData(0, 0, sampleW, sampleH).data;
    const buckets = new Set<number>();
    for (let i = 0; i < data.length; i += 4) {
      if (data[i + 3] < 40) continue;
      // Kuantisasi warna 4-bit per channel
      const key = ((data[i] >> 4) << 8) | ((data[i + 1] >> 4) << 4) | (data[i + 2] >> 4);
      buckets.add(key);
      if (buckets.size > 48) return true;
    }
    return false;
  } catch {
    return false;
  }
}

export function loadImageElement(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Gagal memuat gambar.'));
    img.src = src;
  });
}
