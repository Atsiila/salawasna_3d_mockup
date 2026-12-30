import { QUICK_FIX_FALLBACK_METHOD, PRINT_VALIDATION_RULES } from '../data/printRules';
import {
  FabricDefinition,
  PlacedArtwork,
  SmartValidationResult,
  ViewSide,
} from '../types/studio';

/**
 * Menghitung relative luminance (0 = hitam pekat, 1 = putih bersih) dari hex color.
 */
export function getHexLuminance(hex: string): number {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return 0.5;
  const r = Number.parseInt(clean.slice(0, 2), 16) / 255;
  const g = Number.parseInt(clean.slice(2, 4), 16) / 255;
  const b = Number.parseInt(clean.slice(4, 6), 16) / 255;

  const toLinear = (c: number) =>
    c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);

  return 0.2126 * toLinear(r) + 0.7152 * toLinear(g) + 0.0722 * toLinear(b);
}

export function getSurfaceColorForArtwork(
  side: ViewSide,
  colors: Record<string, string>
): string {
  switch (side) {
    case 'back':
      return colors.back || colors.front || '#EAE0D2';
    case 'left_sleeve':
      return colors.sleeveL || colors.front || '#EAE0D2';
    case 'right_sleeve':
      return colors.sleeveR || colors.front || '#EAE0D2';
    default:
      return colors.front || '#EAE0D2';
  }
}

/**
 * Mengevaluasi kecocokan metode cetak terhadap bahan kain, warna area tempel,
 * ukuran fisik (cm), dan kompleksitas gambar.
 */
export function validatePlacedArtwork(
  artwork: PlacedArtwork,
  fabric: FabricDefinition,
  colors: Record<string, string>
): SmartValidationResult {
  const method = artwork.printMethod;
  const surfaceHex = getSurfaceColorForArtwork(artwork.side, colors);
  const surfaceLum = getHexLuminance(surfaceHex);
  const minSideCm = Math.min(artwork.widthCm, artwork.heightCm);
  const isComplexImage = Boolean(artwork.hasGradientOrPhoto);

  // 1. SUBLIMASI: Butuh polyester dominan & kain terang
  if (method === 'sublimasi') {
    if (fabric.polyesterPct < PRINT_VALIDATION_RULES.minSublimationPolyesterPct) {
      return {
        artworkId: artwork.id,
        severity: 'tidak_disarankan',
        badgeText: 'Tidak Disarankan',
        reason: `Sublimasi butuh bahan dominan polyester (≥${PRINT_VALIDATION_RULES.minSublimationPolyesterPct}%), sedangkan ${fabric.name} hanya ${fabric.polyesterPct}% polyester.`,
        quickFixLabel: 'Ganti ke DTF',
        suggestedMethod: QUICK_FIX_FALLBACK_METHOD.sublimasi,
      };
    }
    if (surfaceLum < PRINT_VALIDATION_RULES.maxSublimationDarkLuminance) {
      return {
        artworkId: artwork.id,
        severity: 'tidak_disarankan',
        badgeText: 'Tidak Disarankan',
        reason:
          'Tinta sublimasi bersifat transparan sehingga tidak akan tampak jelas pada warna kain yang gelap.',
        quickFixLabel: 'Ganti ke DTF',
        suggestedMethod: QUICK_FIX_FALLBACK_METHOD.sublimasi,
      };
    }
    return {
      artworkId: artwork.id,
      severity: 'cocok',
      badgeText: 'Cocok',
      reason: `Menyatu penuh pada serat ${fabric.name} berwarna terang tanpa ketebalan tinta.`,
    };
  }

  // 2. DTG: Optimal untuk bahan dominan katun
  if (method === 'dtg') {
    if (PRINT_VALIDATION_RULES.dtgCautionFabricIds.includes(fabric.id)) {
      return {
        artworkId: artwork.id,
        severity: 'perhatian',
        badgeText: 'Perhatian',
        reason: `Tinta DTG kurang optimal menyerap pada serat ${fabric.name} (${fabric.composition}). Untuk hasil lebih tajam & awet, gunakan DTF atau Bordir.`,
        quickFixLabel: 'Ganti ke DTF',
        suggestedMethod: 'dtf',
      };
    }
    return {
      artworkId: artwork.id,
      severity: 'cocok',
      badgeText: 'Cocok',
      reason: `Serat katun ${fabric.name} menyerap tinta DTG dengan lembut dan bernapas lega.`,
    };
  }

  // 3. BORDIR KOMPUTER: Cek ukuran kecil & gradasi foto
  if (method === 'bordir') {
    if (minSideCm < PRINT_VALIDATION_RULES.minEmbroiderySideCm) {
      return {
        artworkId: artwork.id,
        severity: 'perhatian',
        badgeText: 'Perhatian',
        reason: `Sisi terpendek ${minSideCm.toFixed(1)} cm terlalu kecil (< ${PRINT_VALIDATION_RULES.minEmbroiderySideCm} cm); huruf kecil berisiko menumpuk jarum bordir. Coba Patch Woven atau DTF.`,
        quickFixLabel: 'Ubah ke Patch Woven',
        suggestedMethod: 'patch_woven',
      };
    }
    if (isComplexImage) {
      return {
        artworkId: artwork.id,
        severity: 'perhatian',
        badgeText: 'Perhatian',
        reason:
          'Gambar memiliki gradasi/foto kompleks yang sulit diterjemahkan ke benang bordir. Pertimbangkan DTF atau Patch Woven.',
        quickFixLabel: 'Ganti ke DTF',
        suggestedMethod: 'dtf',
      };
    }
    return {
      artworkId: artwork.id,
      severity: 'cocok',
      badgeText: 'Cocok',
      reason: `Ukuran ${artwork.widthCm}×${artwork.heightCm} cm ideal untuk sulam mesin komputer rapat pada ${fabric.name}.`,
    };
  }

  // 4. POLYFLEX / HTV: Ideal untuk logo solid 1-2 warna, perhatian bila gradasi foto
  if (method === 'polyflex') {
    if (isComplexImage) {
      return {
        artworkId: artwork.id,
        severity: 'perhatian',
        badgeText: 'Perhatian',
        reason:
          'Polyflex menggunakan lembaran vinyl warna solid sehingga tidak mendukung gradasi foto. Gunakan DTF untuk warna penuh.',
        quickFixLabel: 'Ganti ke DTF',
        suggestedMethod: 'dtf',
      };
    }
    return {
      artworkId: artwork.id,
      severity: 'cocok',
      badgeText: 'Cocok',
      reason: 'Vinyl heat-press memberikan warna solid yang tegas dan bersih.',
    };
  }

  // 5. PATCH BORDIR & PATCH WOVEN
  if (method === 'patch_bordir') {
    if (minSideCm < PRINT_VALIDATION_RULES.minEmbroiderySideCm || isComplexImage) {
      return {
        artworkId: artwork.id,
        severity: 'perhatian',
        badgeText: 'Perhatian',
        reason:
          'Untuk detail kecil atau teks rapat pada emblem, Patch Woven mampu merajut huruf lebih tajam daripada Patch Bordir.',
        quickFixLabel: 'Ganti ke Patch Woven',
        suggestedMethod: 'patch_woven',
      };
    }
    return {
      artworkId: artwork.id,
      severity: 'cocok',
      badgeText: 'Cocok',
      reason: `Emblem timbul bertepi jahit kokoh dipasang pada ${fabric.name}.`,
    };
  }

  if (method === 'patch_woven') {
    return {
      artworkId: artwork.id,
      severity: 'cocok',
      badgeText: 'Cocok',
      reason: `Rajutan benang mikro menjaga detail logo tetap tajam di atas ${fabric.name}.`,
    };
  }

  // 6. DTF: Aman di hampir seluruh bahan & warna kain
  return {
    artworkId: artwork.id,
    severity: 'cocok',
    badgeText: 'Cocok',
    reason: `DTF elastis menghasilkan warna tajam dan tahan cuci pada ${fabric.name}.`,
  };
}
