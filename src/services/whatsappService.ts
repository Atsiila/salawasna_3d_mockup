import {
  COLLAR_STYLE_LABELS,
  POCKET_STYLE_LABELS,
  SLEEVE_STYLE_LABELS,
} from '../data/garments';
import { getPrintMethodById } from '../data/printMethods';
import { ALL_SIZE_CODES } from '../data/sizeChart';
import {
  CustomDesignState,
  FabricDefinition,
  GarmentModelDefinition,
} from '../types/studio';
import { PricingBreakdown } from '../utils/pricingCalculator';

export function buildSpecSheetPlainText(args: {
  orderName?: string;
  companyName?: string;
  design: CustomDesignState;
  modelDef: GarmentModelDefinition;
  fabric: FabricDefinition;
  pricing: PricingBreakdown;
  guaranteedDays: number;
  readyDateText: string;
}): string {
  const {
    orderName,
    companyName,
    design,
    modelDef,
    fabric,
    pricing,
    guaranteedDays,
    readyDateText,
  } = args;

  const sizeBreakdown = ALL_SIZE_CODES.filter(
    (s) => (pricing.effectiveSizeQuantities[s] || 0) > 0
  )
    .map((s) => `${s}:${pricing.effectiveSizeQuantities[s]}`)
    .join(', ');

  const artworkLines =
    design.artworks.length > 0
      ? design.artworks
          .map(
            (a, idx) =>
              `  ${idx + 1}. ${a.name} (${a.side}) — ${getPrintMethodById(a.printMethod).name}, ${a.widthCm}×${a.heightCm} cm`
          )
          .join('\n')
      : '  - Belum ada logo/atribut terpasang';

  const lines = [
    `*SPEC SHEET DESAIN — SALAWASNA CUSTOM STUDIO*`,
    orderName || companyName
      ? `Pemesan: ${orderName || '-'} ${companyName ? `(${companyName})` : ''}`
      : null,
    `Model: ${modelDef.name}`,
    `Bahan Kain: ${fabric.name} (${fabric.gsmRange})`,
    `Konstruksi: ${COLLAR_STYLE_LABELS[design.collar]}, ${SLEEVE_STYLE_LABELS[design.sleeve]}, ${POCKET_STYLE_LABELS[design.pocket]}`,
    `Warna Hex: Badan ${design.colors.front.toUpperCase()} | Kerah ${design.colors.collar.toUpperCase()} | Lengan ${design.colors.sleeveL.toUpperCase()} | List ${design.colors.piping.toUpperCase()}`,
    `Titik Logo/Patch:\n${artworkLines}`,
    `Rekap Jumlah: ${pricing.totalPcs} pcs (${sizeBreakdown || '-'})`,
    design.roster.length > 0 ? `Roster Nama Dada: ${design.roster.length} orang terlampir` : null,
    `Estimasi Harga: Rp ${pricing.estimatedUnitPrice.toLocaleString('id-ID')}/pcs (Total ~Rp ${pricing.estimatedTotalPrice.toLocaleString('id-ID')})`,
    `*Catatan:* Estimasi sementara — harga final dikonfirmasi admin Salawasna.`,
    `Target Pasti Jadi (${guaranteedDays} Hari): ${readyDateText}`,
  ].filter(Boolean);

  return lines.join('\n');
}

export function buildWhatsappOrderUrl(
  whatsappNumber: string,
  plainTextSummary: string
): string {
  const cleanDigits = whatsappNumber.replace(/\D/g, '');
  return `https://wa.me/${cleanDigits}?text=${encodeURIComponent(plainTextSummary)}`;
}
