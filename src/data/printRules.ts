import { PrintMethodId } from '../types/studio';

export interface PrintValidationThresholds {
  /** Minimal panjang sisi terpendek (cm) agar jarum bordir tidak menumpuk pada teks kecil */
  minEmbroiderySideCm: number;
  /** Minimal persentase polyester agar tinta sublimasi mengikat sempurna */
  minSublimationPolyesterPct: number;
  /** Batas luminance (0..1) di bawah nilai ini kain dianggap gelap untuk sublimasi */
  maxSublimationDarkLuminance: number;
  /** Daftar ID bahan yang optimal untuk tinta DTG berbasis air */
  dtgOptimalFabricIds: string[];
  /** Daftar ID bahan yang butuh perhatian ekstra bila dipaksa DTG */
  dtgCautionFabricIds: string[];
}

export const PRINT_VALIDATION_RULES: PrintValidationThresholds = {
  minEmbroiderySideCm: 4.0,
  minSublimationPolyesterPct: 60,
  maxSublimationDarkLuminance: 0.58,
  dtgOptimalFabricIds: ['cotton_combed', 'katun_toyobo', 'oxford', 'poplin', 'lacoste_pique'],
  dtgCautionFabricIds: ['american_drill', 'nagata_drill', 'ripstop', 'lacoste_cvc'],
};

export const QUICK_FIX_FALLBACK_METHOD: Record<PrintMethodId, PrintMethodId> = {
  sublimasi: 'dtf',
  dtg: 'dtf',
  bordir: 'patch_woven',
  polyflex: 'dtf',
  dtf: 'dtf',
  patch_bordir: 'patch_woven',
  patch_woven: 'dtf',
};
