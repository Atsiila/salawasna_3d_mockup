import { buildShapeClipPath, loadImageElement } from './artworkEffects';
import { getPrintMethodById } from '../data/printMethods';
import {
  FabricWeavePattern,
  GarmentModelDefinition,
  PlacedArtwork,
  ViewSide,
} from '../types/studio';
import { getCanvasMetricsForSide } from './unitConverter';

let cachedWebGLSupport: boolean | null = null;

/**
 * Mendeteksi ketersediaan WebGL secara aman tanpa membocorkan slot context GPU.
 */
export function detectWebGLSupport(): boolean {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return false;
  }
  if (cachedWebGLSupport !== null) {
    return cachedWebGLSupport;
  }
  try {
    if (!window.WebGLRenderingContext) {
      cachedWebGLSupport = false;
      return false;
    }
    const canvas = document.createElement('canvas');
    const gl =
      canvas.getContext('webgl2') ||
      canvas.getContext('webgl') ||
      canvas.getContext('experimental-webgl');

    if (!gl) {
      cachedWebGLSupport = false;
      return false;
    }

    // Bebaskan context sementara agar tidak menghabiskan kuota WebGL browser
    const ext = (gl as WebGLRenderingContext).getExtension('WEBGL_lose_context');
    ext?.loseContext();

    cachedWebGLSupport = true;
    return true;
  } catch {
    cachedWebGLSupport = false;
    return false;
  }
}

/**
 * Membuat kanvas tileable 128×128 untuk tekstur serat kain (bump/roughness & weave overlay)
 * pada permukaan mesh 3D: Drill diagonal, Ripstop kotak, Lacoste pori, Katun matte.
 */
export function create3DFabricWeaveCanvas(pattern: FabricWeavePattern): HTMLCanvasElement {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return canvas;

  // Base neutral mid-gray untuk bump map / subtle multiply
  ctx.fillStyle = '#d8d8d8';
  ctx.fillRect(0, 0, size, size);

  if (pattern === 'drill_diagonal') {
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 3;
    for (let i = -size; i < size * 2; i += 12) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i + size, size);
      ctx.stroke();
    }
    ctx.strokeStyle = '#a8a8a8';
    ctx.lineWidth = 2;
    for (let i = -size + 6; i < size * 2; i += 12) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i + size, size);
      ctx.stroke();
    }
  } else if (pattern === 'ripstop_grid') {
    ctx.strokeStyle = '#f6f6f6';
    ctx.lineWidth = 2.5;
    for (let i = 0; i <= size; i += 21.33) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i, size);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(0, i);
      ctx.lineTo(size, i);
      ctx.stroke();
    }
  } else if (pattern === 'lacoste_pique') {
    for (let y = 4; y < size; y += 10) {
      for (let x = 4; x < size; x += 10) {
        const offsetX = ((y / 10) % 2) * 5;
        ctx.fillStyle = '#a2a2a2';
        ctx.beginPath();
        ctx.arc(x + offsetX, y, 2.6, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#f5f5f5';
        ctx.beginPath();
        ctx.arc(x + offsetX + 1.2, y - 1.2, 1.4, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  } else {
    // Cotton matte halus
    ctx.strokeStyle = '#e5e5e5';
    ctx.lineWidth = 1;
    for (let i = 0; i < size; i += 4) {
      ctx.beginPath();
      ctx.moveTo(0, i);
      ctx.lineTo(size, i);
      ctx.stroke();
    }
  }

  return canvas;
}

/**
 * Membuat kanvas bayangan lantai radial lembut (128×128) sebagai pengganti FBO ContactShadows
 * yang berat, sehingga hemat memori GPU & aman dari kehabisan WebGL context.
 */
export function createSoftFloorShadowCanvas(): HTMLCanvasElement {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return canvas;

  const grad = ctx.createRadialGradient(
    size / 2,
    size / 2,
    size * 0.06,
    size / 2,
    size / 2,
    size * 0.48
  );
  grad.addColorStop(0, 'rgba(46, 32, 20, 0.30)');
  grad.addColorStop(0.55, 'rgba(46, 32, 20, 0.12)');
  grad.addColorStop(1, 'rgba(46, 32, 20, 0)');

  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  return canvas;
}

/**
 * Merender warna dasar bagian baju + seluruh logo/patch pada satu sisi (`front`, `back`,
 * `left_sleeve`, `right_sleeve`) ke kanvas 512×512 siap pakai untuk UV mesh `.glb`
 * (kompatibel dengan `tex.flipY = false` sesuai standar glTF 2.0 tanpa mengubah warna asli logo).
 */
export async function renderGarmentSurfaceTextureCanvasForGLB(args: {
  baseColor: string;
  artworks: PlacedArtwork[];
  side: ViewSide;
  modelDef: GarmentModelDefinition;
  isLongSleeve?: boolean;
}): Promise<HTMLCanvasElement | null> {
  const { baseColor, artworks, side, modelDef, isLongSleeve = false } = args;
  const sideItems = artworks.filter((a) => a.side === side);
  if (sideItems.length === 0) return null;

  const texSize = 512;
  const canvas = document.createElement('canvas');
  canvas.width = texSize;
  canvas.height = texSize;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  // 1. Isi warna dasar kain bagian tersebut agar logo di atasnya tampil dengan warna asli (tidak ter-multiply gelap)
  ctx.fillStyle = baseColor || '#F7F5F0';
  ctx.fillRect(0, 0, texSize, texSize);

  const metrics = getCanvasMetricsForSide(modelDef, side);
  const isSleeve = side === 'left_sleeve' || side === 'right_sleeve';
  const regionMinX = isSleeve ? 0.23 : 0.24;
  const regionMaxX = isSleeve ? 0.77 : 0.76;
  const regionMinY = isSleeve ? 0.12 : 0.14;
  const regionMaxY = isSleeve ? 0.78 : 0.89;

  const regionSpanX = regionMaxX - regionMinX;
  const regionSpanY = regionMaxY - regionMinY;

  // Margin UV mesh Blender: u in [0.04..0.96], v in [0.03..0.97]
  const uvPadX = texSize * 0.04;
  const uvSpanX = texSize * 0.92;
  const uvPadY = texSize * 0.03;
  const uvSpanY = texSize * 0.94;

  // Pada lengan panjang (~54 cm vs lengan pendek ~21.5 cm), emblem lengan tetap berada di lengan atas (bisep)
  // tanpa tertarik memanjang secara vertikal.
  const sleeveVerticalRatio = isSleeve && isLongSleeve ? 0.42 : 1.0;

  for (const art of sideItems) {
    try {
      const img = await loadImageElement(art.src);
      const printDef = getPrintMethodById(art.printMethod);
      const isPatch =
        art.printMethod === 'patch_bordir' ||
        art.printMethod === 'patch_woven' ||
        art.patch.enabled;

      const normX = (art.x - regionMinX) / regionSpanX;
      const normY = (art.y - regionMinY) / regionSpanY;

      // Untuk lengan silindris, rentang tampak depan-samping mencakup separuh keliling luar UV [0.25..0.75]
      const centerX = isSleeve
        ? texSize * (0.25 + normX * 0.5)
        : uvPadX + normX * uvSpanX;
      const centerY = uvPadY + normY * (uvSpanY * sleeveVerticalRatio);

      const widthScale = isSleeve ? 0.52 : 0.92;
      const drawW =
        (art.widthCm / (metrics.canvasPhysicalWidthCm * regionSpanX)) *
        texSize *
        widthScale;
      const drawH =
        (art.heightCm / (metrics.canvasPhysicalWidthCm * regionSpanX)) *
        texSize *
        (isSleeve ? 0.78 * sleeveVerticalRatio : 0.92);

      ctx.save();
      ctx.translate(centerX, centerY);
      ctx.rotate((art.rotation * Math.PI) / 180);
      if (art.flipX) {
        ctx.scale(-1, 1);
      }

      if (isPatch) {
        const pw = drawW + 14;
        const ph = drawH + 14;
        ctx.save();
        ctx.translate(-pw / 2, -ph / 2);
        ctx.shadowColor = 'rgba(20, 15, 10, 0.42)';
        ctx.shadowBlur = 8;
        ctx.shadowOffsetY = 3;

        buildShapeClipPath(ctx, pw, ph, art.patch.shape);
        ctx.fillStyle = art.patch.backingColor ?? '#F7F5F0';
        ctx.fill();

        ctx.shadowColor = 'transparent';
        ctx.strokeStyle = art.patch.borderColor || '#1E1916';
        ctx.lineWidth =
          art.patch.edge === 'merrow' ? 5.5 : art.patch.edge === 'satin' ? 3.5 : 1.6;
        if (art.patch.edge === 'merrow') {
          ctx.setLineDash([6, 3.5]);
        } else if (art.patch.edge === 'satin') {
          ctx.setLineDash([2.5, 1.5]);
        }
        ctx.stroke();
        ctx.restore();
      }

      ctx.globalAlpha = printDef.visualEffect.opacity;
      if (printDef.visualEffect.hasThreadTexture) {
        ctx.shadowColor = 'rgba(24, 18, 12, 0.38)';
        ctx.shadowBlur = 3;
        ctx.shadowOffsetY = 1.5;
      }
      ctx.drawImage(img, -drawW / 2, -drawH / 2, drawW, drawH);

      // Hanya gambar serat benang di atas area logo menggunakan kanvas sementara agar tidak menimpa baseColor baju
      if (
        printDef.visualEffect.hasThreadTexture ||
        (isPatch && art.patch.style === 'bordir')
      ) {
        ctx.shadowColor = 'transparent';
        ctx.strokeStyle = 'rgba(255,255,255,0.14)';
        ctx.lineWidth = 1.0;
        ctx.beginPath();
        ctx.rect(-drawW / 2, -drawH / 2, drawW, drawH);
        ctx.clip();
        for (let s = -drawW; s < drawW; s += 3.5) {
          ctx.beginPath();
          ctx.moveTo(s, -drawH / 2);
          ctx.lineTo(s + drawH * 0.35, drawH / 2);
          ctx.stroke();
        }
      }

      ctx.restore();
    } catch {
      // Abaikan satu item bila gagal dimuat
    }
  }

  return canvas;
}
