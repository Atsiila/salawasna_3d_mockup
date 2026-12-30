import { GarmentModelDefinition, ViewSide } from '../types/studio';

export interface SafePrintBounds {
  /** Posisi kiri relatif (0..1) dari lebar kanvas */
  minX: number;
  maxX: number;
  minY: number;
  maxY: number;
  /** Lebar fisik area kanvas penuh dalam cm untuk konversi skala */
  canvasPhysicalWidthCm: number;
}

/**
 * Mengembalikan batas area aman cetak/bordir dan skala lebar fisik kanvas (cm)
 * untuk tiap sudut pandang baju.
 */
export function getCanvasMetricsForSide(
  model: GarmentModelDefinition,
  side: ViewSide
): SafePrintBounds {
  if (side === 'left_sleeve' || side === 'right_sleeve') {
    return {
      minX: 0.30,
      maxX: 0.70,
      minY: 0.20,
      maxY: 0.68,
      // Area penuh kanvas lengan merepresentasikan ~34 cm lebar visual
      canvasPhysicalWidthCm: 34,
    };
  }

  // Front & Back: area badan di dalam kanvas 500x540px (~55% lebar kanvas = lebar dada fisik)
  return {
    minX: 0.26,
    maxX: 0.74,
    minY: 0.20,
    maxY: 0.84,
    canvasPhysicalWidthCm: Math.round(model.physicalChestWidthCm / 0.50),
  };
}

export function cmToCanvasPx(
  cm: number,
  canvasWidthPx: number,
  canvasPhysicalWidthCm: number
): number {
  if (canvasPhysicalWidthCm <= 0) return cm * 4;
  return (cm / canvasPhysicalWidthCm) * canvasWidthPx;
}

export function canvasPxToCm(
  px: number,
  canvasWidthPx: number,
  canvasPhysicalWidthCm: number
): number {
  if (canvasWidthPx <= 0) return 8;
  const cm = (px / canvasWidthPx) * canvasPhysicalWidthCm;
  return Math.max(1.5, Math.round(cm * 10) / 10);
}

export function isArtworkOutsideSafeArea(
  x: number,
  y: number,
  widthCm: number,
  heightCm: number,
  bounds: SafePrintBounds
): boolean {
  const halfWRel = (widthCm / bounds.canvasPhysicalWidthCm) * 0.5;
  const halfHRel = (heightCm / bounds.canvasPhysicalWidthCm) * 0.5;
  return (
    x - halfWRel < bounds.minX ||
    x + halfWRel > bounds.maxX ||
    y - halfHRel < bounds.minY ||
    y + halfHRel > bounds.maxY
  );
}
