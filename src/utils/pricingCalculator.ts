import { PRICING_CONFIG } from '../data/pricingConfig';
import { ALL_SIZE_CODES } from '../data/sizeChart';
import {
  CustomDesignState,
  FabricDefinition,
  SizeCode,
} from '../types/studio';

export interface PricingBreakdown {
  totalPcs: number;
  baseModelPrice: number;
  fabricDeltaPerPcs: number;
  constructionPerPcs: number;
  artworkPrintPerPcs: number;
  averageSizeSurchargePerPcs: number;
  subtotalUnitBeforeDiscount: number;
  discountPct: number;
  tierLabel: string;
  estimatedUnitPrice: number;
  estimatedTotalPrice: number;
  isBelowMoq: boolean;
  effectiveSizeQuantities: Record<SizeCode, number>;
}

/**
 * Menggabungkan kuantitas ukuran dari rekap langsung atau dari daftar Roster Per Orang.
 * Jika `roster.length > 0` dan `useRosterCount` aktif, rekap otomatis dihitung dari roster.
 */
export function resolveEffectiveSizeQuantities(
  design: CustomDesignState,
  useRosterAsSource: boolean
): Record<SizeCode, number> {
  if (useRosterAsSource && design.roster.length > 0) {
    const counts: Record<SizeCode, number> = {
      S: 0,
      M: 0,
      L: 0,
      XL: 0,
      XXL: 0,
      '3XL': 0,
      '4XL': 0,
      '5XL': 0,
    };
    for (const entry of design.roster) {
      counts[entry.size] = (counts[entry.size] || 0) + 1;
    }
    return counts;
  }
  return design.sizeQuantities;
}

/**
 * Kalkulator murni estimasi harga grosir Salawasna berdasarkan `pricingConfig.ts`
 * dan harga dasar CMS dari `SalawasnaStore`.
 */
export function calculateWholesalePricing(args: {
  design: CustomDesignState;
  fabric: FabricDefinition;
  baseModelPrice: number;
  moq: number;
  useRosterAsSource?: boolean;
}): PricingBreakdown {
  const { design, fabric, baseModelPrice, moq, useRosterAsSource = false } = args;

  const effectiveSizes = resolveEffectiveSizeQuantities(design, useRosterAsSource);
  const totalPcs = ALL_SIZE_CODES.reduce(
    (sum, code) => sum + (effectiveSizes[code] || 0),
    0
  );

  let constructionPerPcs = 0;
  if (design.sleeve === 'panjang') {
    constructionPerPcs += PRICING_CONFIG.constructionSurcharges.longSleeve;
  } else if (design.sleeve === 'panjang_skoder') {
    constructionPerPcs += PRICING_CONFIG.constructionSurcharges.longSleeveSkoder;
  }
  if (design.hasEpaulette) {
    constructionPerPcs += PRICING_CONFIG.constructionSurcharges.epaulette;
  }
  if (design.hasBackVent) {
    constructionPerPcs += PRICING_CONFIG.constructionSurcharges.backVentAirflow;
  }
  if (design.hasPenSlot) {
    constructionPerPcs += PRICING_CONFIG.constructionSurcharges.penSlot;
  }

  let artworkPrintPerPcs = 0;
  for (const art of design.artworks) {
    artworkPrintPerPcs += PRICING_CONFIG.printMethodBaseFee[art.printMethod] ?? 10000;
    if (art.widthCm * art.heightCm > PRICING_CONFIG.largeArtworkAreaThresholdCm2) {
      artworkPrintPerPcs += PRICING_CONFIG.largeArtworkExtraFee;
    }
  }

  const totalSizeSurcharge = ALL_SIZE_CODES.reduce(
    (sum, code) =>
      sum + (effectiveSizes[code] || 0) * (PRICING_CONFIG.sizeSurcharges[code] || 0),
    0
  );

  const averageSizeSurchargePerPcs =
    totalPcs > 0 ? Math.round(totalSizeSurcharge / totalPcs) : 0;

  const subtotalUnitBeforeDiscount =
    baseModelPrice +
    fabric.priceDeltaPerPcs +
    constructionPerPcs +
    artworkPrintPerPcs +
    averageSizeSurchargePerPcs;

  const matchedTier = PRICING_CONFIG.wholesaleTiers.find(
    (t) => totalPcs >= t.minQty
  );
  const discountPct = matchedTier?.discountPct ?? 0;
  const tierLabel =
    matchedTier?.label ?? `Di bawah MOQ (${totalPcs} / ${moq} pcs)`;

  const estimatedUnitPrice = Math.round(
    subtotalUnitBeforeDiscount * ((100 - discountPct) / 100)
  );
  const estimatedTotalPrice = estimatedUnitPrice * totalPcs;

  return {
    totalPcs,
    baseModelPrice,
    fabricDeltaPerPcs: fabric.priceDeltaPerPcs,
    constructionPerPcs,
    artworkPrintPerPcs,
    averageSizeSurchargePerPcs,
    subtotalUnitBeforeDiscount,
    discountPct,
    tierLabel,
    estimatedUnitPrice,
    estimatedTotalPrice,
    isBelowMoq: totalPcs < moq,
    effectiveSizeQuantities: effectiveSizes,
  };
}
