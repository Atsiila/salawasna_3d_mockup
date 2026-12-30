import { GarmentModelId, PrintMethodId, SizeCode } from '../types/studio';

/**
 * PENTING — KONFIGURASI HARGA PLACEHOLDER / ESTIMASI AWAL SALAWASNA:
 * Seluruh angka rupiah, surcharge konstruksi, biaya metode cetak, dan persentase
 * tier diskon grosir di bawah ini adalah NILAI PLACEHOLDER / ESTIMASI SEMENTARA.
 * Admin/tim produksi Salawasna dapat menyesuaikan angka ini kapan saja sesuai HPP aktual.
 * Bila model terhubung ke produk di `SalawasnaStore` (Admin Katalog), harga dasar & MOQ
 * akan memprioritaskan data dari `SalawasnaStore` terlebih dahulu.
 */
export const PRICING_CONFIG = {
  defaultMoq: 12,

  /** Harga dasar fallback per model (Rp/pcs) bila tidak ditemukan di SalawasnaStore */
  baseModelPrices: {
    pdh: 145000,
    polo: 115000,
    kemeja_kantor: 155000,
    kemeja_kerja: 150000,
  } as Record<GarmentModelId, number>,

  /** Tambahan biaya konstruksi opsional (Rp/pcs) */
  constructionSurcharges: {
    longSleeve: 12000,
    longSleeveSkoder: 15000,
    epaulette: 6000,
    backVentAirflow: 10000,
    penSlot: 4000,
    pipingContrast: 5000,
  },

  /** Tambahan biaya ukuran jumbo (Rp/pcs) */
  sizeSurcharges: {
    S: 0,
    M: 0,
    L: 0,
    XL: 0,
    XXL: 10000,
    '3XL': 18000,
    '4XL': 25000,
    '5XL': 35000,
  } as Record<SizeCode, number>,

  /** Biaya dasar per titik aplikasi logo/gambar berdasarkan metode cetak (Rp/titik) */
  printMethodBaseFee: {
    bordir: 10000,
    dtf: 12000,
    dtg: 18000,
    sublimasi: 10000,
    polyflex: 11000,
    patch_bordir: 14000,
    patch_woven: 15000,
  } as Record<PrintMethodId, number>,

  /** Tambahan biaya bila luas desain besar (> 150 cm², mis. punggung lebar) */
  largeArtworkAreaThresholdCm2: 150,
  largeArtworkExtraFee: 12000,

  /** Tier diskon grosir berdasarkan total pcs pesanan */
  wholesaleTiers: [
    { minQty: 100, discountPct: 12, label: 'Grosir Korporat (100+ pcs · Hemat 12%)' },
    { minQty: 50, discountPct: 8, label: 'Grosir Instansi (50–99 pcs · Hemat 8%)' },
    { minQty: 24, discountPct: 4, label: 'Grosir Tim (24–49 pcs · Hemat 4%)' },
    { minQty: 12, discountPct: 0, label: 'Harga Standar MOQ (12–23 pcs)' },
  ],
} as const;
