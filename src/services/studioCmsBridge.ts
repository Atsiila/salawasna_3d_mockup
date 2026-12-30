import { PRICING_CONFIG } from '../data/pricingConfig';
import {
  FabricSwatch,
  GarmentShowcaseItem,
  ProcessContentConfig,
  SiteSettings,
} from '../data/salawasnaData';
import { GarmentModelId } from '../types/studio';

const PLACEHOLDER_WA_NUMBERS = new Set(['6281223456789', '6281234567890']);

/**
 * Mem-parse string harga dari katalog Admin (mis. "Rp 145.000 / pcs" atau "Rp 1.250.000")
 * dengan mengambil grup nominal pertama lalu menghapus seluruh karakter non-digit
 * (termasuk titik ribuan `.`) agar menghasilkan integer murni (`145000`).
 * Jika kosong atau tidak valid, kembali ke `fallbackPrice` dari `pricingConfig.ts`.
 */
export function parseCatalogPriceInteger(
  rawPrice: string | undefined | null,
  fallbackPrice: number
): number {
  if (!rawPrice || typeof rawPrice !== 'string') return fallbackPrice;
  const firstNumericGroup = rawPrice.match(/\d[\d.,]*/);
  if (!firstNumericGroup) return fallbackPrice;
  const digitsOnly = firstNumericGroup[0].replace(/\D/g, '');
  if (!digitsOnly) return fallbackPrice;
  const parsed = Number.parseInt(digitsOnly, 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallbackPrice;
}

/**
 * Mem-parse string MOQ dari katalog Admin (mis. "Min. 12 pcs" -> `12`,
 * atau rentang "Mulai 1–12 pcs" -> `1`) dengan membersihkan seluruh karakter
 * non-digit pada grup angka MOQ tanpa menggabungkan angka rentang.
 * Jika kosong atau tidak valid, kembali ke `fallbackMoq` dari `pricingConfig.ts`.
 */
export function parseCatalogMoqInteger(
  rawMoq: string | undefined | null,
  fallbackMoq: number = PRICING_CONFIG.defaultMoq
): number {
  if (!rawMoq || typeof rawMoq !== 'string') return fallbackMoq;
  const firstNumericGroup = rawMoq.match(/\d[\d.]*/);
  if (!firstNumericGroup) return fallbackMoq;
  const digitsOnly = firstNumericGroup[0].replace(/\D/g, '');
  if (!digitsOnly) return fallbackMoq;
  const parsed = Number.parseInt(digitsOnly, 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallbackMoq;
}

/**
 * Memetakan artikel katalog dari `SalawasnaStore` ke salah satu `GarmentModelId` di Studio.
 */
export function mapCatalogItemToStudioModel(
  item: Pick<GarmentShowcaseItem, 'id' | 'code' | 'title' | 'subtitle' | 'category'>
): GarmentModelId {
  const haystack = `${item.id} ${item.code} ${item.title} ${item.subtitle}`.toLowerCase();
  if (haystack.includes('pdh') || haystack.includes('pdl') || haystack.includes('lapangan')) {
    return 'pdh';
  }
  if (haystack.includes('polo') || haystack.includes('lacoste') || haystack.includes('kaos')) {
    return 'polo';
  }
  if (
    haystack.includes('kerja') ||
    haystack.includes('wearpack') ||
    haystack.includes('safety') ||
    haystack.includes('taktikal')
  ) {
    return 'kemeja_kerja';
  }
  return 'kemeja_kantor';
}

/**
 * Membuat URL SPA `/customizer` dengan parameter model, referensi item katalog, & swatch awal.
 */
export function buildCustomizerUrl(params: {
  modelId: GarmentModelId;
  catalogId?: string;
  swatchHex?: string;
}): string {
  const search = new URLSearchParams();
  search.set('model', params.modelId);
  if (params.catalogId) {
    search.set('catalogId', params.catalogId);
  }
  if (params.swatchHex) {
    search.set('swatch', params.swatchHex);
  }
  return `/customizer?${search.toString()}`;
}

/**
 * Membaca query URL saat `/customizer` dibuka.
 */
export function parseCustomizerSearchParams(searchStr: string): {
  modelId: GarmentModelId;
  catalogId?: string;
  swatchHex?: string;
} {
  const params = new URLSearchParams(searchStr);
  const rawModel = params.get('model');
  const validModels: GarmentModelId[] = ['pdh', 'polo', 'kemeja_kantor', 'kemeja_kerja'];
  const modelId: GarmentModelId = validModels.includes(rawModel as GarmentModelId)
    ? (rawModel as GarmentModelId)
    : 'pdh';

  const catalogId = params.get('catalogId') || undefined;
  const rawSwatch = params.get('swatch') || undefined;
  const swatchHex =
    rawSwatch && /^#[0-9A-Fa-f]{6}$/.test(rawSwatch) ? rawSwatch : undefined;

  return { modelId, catalogId, swatchHex };
}

export interface StudioResolvedCmsContext {
  matchedCatalogItem: GarmentShowcaseItem | null;
  basePriceFromCmsOrFallback: number;
  isPriceFromCms: boolean;
  moqFromCmsOrFallback: number;
  catalogSwatches: FabricSwatch[];
  guaranteedDays: number;
  estimatedReadyDateFormatted: string;
  whatsappNumber: string;
  isPlaceholderWhatsapp: boolean;
}

/**
 * Jembatan utama Single Source of Truth antara Customizer Studio dan SalawasnaStore.
 */
export function resolveStudioCmsContext(args: {
  modelId: GarmentModelId;
  preferredCatalogId?: string;
  catalog: GarmentShowcaseItem[];
  process: ProcessContentConfig;
  settings: SiteSettings;
}): StudioResolvedCmsContext {
  const { modelId, preferredCatalogId, catalog, process, settings } = args;

  const byExplicitId = preferredCatalogId
    ? catalog.find((item) => item.id === preferredCatalogId) ?? null
    : null;

  const matchedCatalogItem =
    byExplicitId ??
    catalog.find((item) => mapCatalogItemToStudioModel(item) === modelId) ??
    null;

  const fallbackPrice = PRICING_CONFIG.baseModelPrices[modelId];
  const basePriceFromCmsOrFallback = matchedCatalogItem
    ? parseCatalogPriceInteger(matchedCatalogItem.priceFrom, fallbackPrice)
    : fallbackPrice;

  const moqFromCmsOrFallback = matchedCatalogItem
    ? parseCatalogMoqInteger(matchedCatalogItem.moq, PRICING_CONFIG.defaultMoq)
    : PRICING_CONFIG.defaultMoq;

  const guaranteedDays =
    Number.isFinite(process.guaranteedDays) && process.guaranteedDays > 0
      ? process.guaranteedDays
      : 14;

  const readyDate = new Date();
  readyDate.setDate(readyDate.getDate() + Math.max(guaranteedDays - 1, 1));
  const estimatedReadyDateFormatted = readyDate.toLocaleDateString('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  const envWa =
    typeof import.meta !== 'undefined' && import.meta.env?.VITE_WHATSAPP_NUMBER
      ? String(import.meta.env.VITE_WHATSAPP_NUMBER).replace(/\D/g, '')
      : '';
  const storeWa = settings.whatsappNumber.replace(/\D/g, '');
  const whatsappNumber = storeWa || envWa || '6281223456789';

  return {
    matchedCatalogItem,
    basePriceFromCmsOrFallback,
    isPriceFromCms: Boolean(matchedCatalogItem),
    moqFromCmsOrFallback,
    catalogSwatches: matchedCatalogItem?.swatches ?? [],
    guaranteedDays,
    estimatedReadyDateFormatted,
    whatsappNumber,
    isPlaceholderWhatsapp: PLACEHOLDER_WA_NUMBERS.has(whatsappNumber),
  };
}
