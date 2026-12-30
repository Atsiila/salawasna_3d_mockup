import React, { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Calculator,
  Check,
  Clock,
  CreditCard,
  Layers,
  Maximize2,
  MessageCircle,
  Palette,
  Paperclip,
  Ruler,
  Search,
  Send,
  ShieldCheck,
  Sparkles,
  UserCheck,
  X,
} from 'lucide-react';
import {
  AdminSectionId,
  CATALOG_CATEGORIES,
  CatalogCategory,
  FABRIC_GUIDE_ITEMS,
  GARMENT_SHOWCASE,
  GarmentShowcaseItem,
} from '../data/salawasnaData';
import { useSalawasnaStore } from '../context/SalawasnaStore';
import {
  buildCustomizerUrl,
  mapCatalogItemToStudioModel,
} from '../services/studioCmsBridge';
import { AdminQuickEditBadge } from './AdminQuickEditBadge';
import { SalawasnaLogoMark, TailorStar } from './BrandIcons';

interface InteractiveCatalogSectionProps {
  onOpenQuote: (defaultService?: string) => void;
  onQuickEdit?: (section: AdminSectionId) => void;
  onOpenCustomizer?: (url: string) => void;
}

type ConciergeDrawerMode = 'fabric-size' | 'timeline' | null;

const SWATCH_PALETTES: Record<
  string,
  { name: string; color: string; finish: string }[]
> = {
  'exec-blazer-coat': [
    { name: 'Warm Taupe Wool', color: '#6E6055', finish: 'Matte Twill 280gsm' },
    { name: 'Obsidian Charcoal', color: '#262220', finish: 'Italian Semi-Wool' },
    { name: 'Sandstone Executive', color: '#C8B29B', finish: 'Tropical Gabardine' },
  ],
  'textured-tweed-overcoat': [
    { name: 'Ivory Champagne Bouclé', color: '#EAE0D3', finish: 'Textured Tweed 320gsm' },
    { name: 'Oatmeal Melange', color: '#CBB8A3', finish: 'Organic Cotton-Wool' },
    { name: 'Espresso Herringbone', color: '#3A2E27', finish: 'Brushed Winter Weave' },
  ],
  'bespoke-silk-kebaya-jacket': [
    { name: 'Champagne Raw Silk', color: '#DFCBB2', finish: 'Natural Slub Sheen' },
    { name: 'Pearl Alabaster', color: '#F2EBE2', finish: 'French Tulle & Silk' },
    { name: 'Rosewood Gold', color: '#B89476', finish: 'Duchess Matte Satin' },
  ],
  'hospitality-mandarin-suit': [
    { name: 'Warm Sand Linen', color: '#D3BEA6', finish: 'Breathable Resort Blend' },
    { name: 'Olive Umber', color: '#5E5849', finish: 'Anti-Wrinkle Gabardine' },
    { name: 'Deep Terracotta', color: '#8A5E47', finish: 'Signature Spa & Dining' },
  ],
};

export function InteractiveCatalogSection({
  onOpenQuote,
  onQuickEdit,
  onOpenCustomizer,
}: InteractiveCatalogSectionProps) {
  const shouldReduceMotion = useReducedMotion();
  const { catalog, settings } = useSalawasnaStore();
  const [activeCategory, setActiveCategory] = useState<CatalogCategory>('Semua');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [selectedSize, setSelectedSize] = useState<string>('M');
  const [selectedSwatchIdx, setSelectedSwatchIdx] = useState<number>(0);
  const [leftRailTab, setLeftRailTab] = useState<'spec' | 'fabric' | 'qc'>('spec');
  const [lightboxOpen, setLightboxOpen] = useState(false);

  // Concierge interactive states
  const [drawerMode, setDrawerMode] = useState<ConciergeDrawerMode>(null);
  const [estimateQty, setEstimateQty] = useState<number>(60);
  const [conciergePrompt, setConciergePrompt] = useState('');
  const [conciergeReply, setConciergeReply] = useState<string | null>(null);

  const filteredItems = useMemo(() => {
    return catalog.filter((item) => {
      const matchesCategory =
        activeCategory === 'Semua' || item.category === activeCategory;
      const q = searchQuery.trim().toLowerCase();
      const matchesQuery =
        !q ||
        item.title.toLowerCase().includes(q) ||
        item.subtitle.toLowerCase().includes(q) ||
        item.fabrics.some((f) => f.toLowerCase().includes(q));
      return matchesCategory && matchesQuery;
    });
  }, [catalog, activeCategory, searchQuery]);

  const currentItem: GarmentShowcaseItem =
    filteredItems[selectedIndex % Math.max(filteredItems.length, 1)] ??
    catalog[0] ??
    GARMENT_SHOWCASE[0];

  const activeSwatches =
    currentItem.swatches && currentItem.swatches.length > 0
      ? currentItem.swatches
      : SWATCH_PALETTES[currentItem.id] ?? SWATCH_PALETTES['exec-blazer-coat'];
  const currentSwatch = activeSwatches[selectedSwatchIdx % activeSwatches.length];

  useEffect(() => {
    setSelectedSwatchIdx(0);
    if (currentItem.sizes.length > 0 && !currentItem.sizes.includes(selectedSize)) {
      setSelectedSize(currentItem.sizes[0]);
    }
  }, [currentItem.id, currentItem.sizes, selectedSize]);

  useEffect(() => {
    if (!lightboxOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [lightboxOpen]);

  const handleCategoryChange = (category: CatalogCategory) => {
    setActiveCategory(category);
    setSelectedIndex(0);
    setConciergeReply(null);
  };

  const handlePrev = () => {
    if (filteredItems.length <= 1) return;
    setSelectedIndex((prev) => (prev - 1 + filteredItems.length) % filteredItems.length);
  };

  const handleNext = () => {
    if (filteredItems.length <= 1) return;
    setSelectedIndex((prev) => (prev + 1) % filteredItems.length);
  };

  const handleConciergeAsk = (e: React.FormEvent) => {
    e.preventDefault();
    if (!conciergePrompt.trim()) return;
    const qtyMatch = conciergePrompt.match(/\d+/);
    const parsedQty = qtyMatch ? parseInt(qtyMatch[0], 10) : 50;
    const estDays =
      parsedQty <= 36
        ? '12–15 hari kerja'
        : parsedQty <= 150
          ? '16–21 hari kerja'
          : '22–28 hari kerja';

    setConciergeReply(
      `Untuk "${conciergePrompt.trim()}" pada lini ${currentItem.category}, kami merekomendasikan bahan ${currentSwatch.name} (${currentSwatch.finish}) dengan estimasi produksi ${estDays} termasuk 1 sampel fisik.`
    );
    setConciergePrompt('');
  };

  const computedLeadTime = useMemo(() => {
    if (estimateQty <= 24)
      return { sample: '3–4 Hari', sewing: '8–10 Hari', qc: '2 Hari', total: '13–16 Hari Kerja' };
    if (estimateQty <= 100)
      return { sample: '4–5 Hari', sewing: '11–14 Hari', qc: '2 Hari', total: '17–21 Hari Kerja' };
    if (estimateQty <= 300)
      return { sample: '5 Hari', sewing: '15–19 Hari', qc: '3 Hari', total: '23–27 Hari Kerja' };
    return { sample: '5–6 Hari', sewing: '20–25 Hari', qc: '3–4 Hari', total: '28–35 Hari Kerja' };
  }, [estimateQty]);

  const whatsappUrl = `https://wa.me/${settings.whatsappNumber}?text=${encodeURIComponent(
    `Halo Tim Salawasna, saya ingin berkonsultasi mengenai produksi *${currentItem.title}* (${currentItem.code}) — warna ${currentSwatch.name}.`
  )}`;

  const customizerHref = buildCustomizerUrl({
    modelId: mapCatalogItemToStudioModel(currentItem),
    catalogId: currentItem.id,
    swatchHex: currentSwatch.color,
  });

  const handleLaunchCustomizer = () => {
    if (onOpenCustomizer) {
      onOpenCustomizer(customizerHref);
    } else {
      window.location.href = customizerHref;
    }
  };

  return (
    <section id="portfolio" className="relative scroll-mt-24 py-20 sm:py-28 overflow-hidden">
      {/* Sculpted 3D Architectural Warm Champagne Arch Pedestals Backdrop (Novara Reference Image 2) */}
      <div
        className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-hidden"
        aria-hidden="true"
      >
        <div className="relative w-full max-w-[1400px] h-[780px] flex items-end justify-between px-6">
          {/* Left sculpted colonnade arch */}
          <div className="hidden lg:block w-60 h-[470px] rounded-t-full border-[18px] border-[#D8BFA4]/75 bg-gradient-to-b from-[#DFC7AE]/55 to-transparent shadow-[inset_0_12px_28px_rgba(120,86,54,0.12)]" />
          {/* Center monumental alcove arch glowing through glass */}
          <div className="mx-auto w-[500px] h-[700px] rounded-t-full bg-gradient-to-b from-[#D7BD9F]/70 via-[#E5D2BC]/50 to-transparent border-t-2 border-x-2 border-white/80 shadow-[0_-20px_60px_-15px_rgba(150,112,76,0.18)]" />
          {/* Right sculpted colonnade arch */}
          <div className="hidden lg:block w-60 h-[470px] rounded-t-full border-[18px] border-[#D8BFA4]/75 bg-gradient-to-b from-[#DFC7AE]/55 to-transparent shadow-[inset_0_12px_28px_rgba(120,86,54,0.12)]" />
        </div>
      </div>

      <div className="relative mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-10">
        {/* Section Editorial Header */}
        <div className="mb-10 sm:mb-12 flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div>
            <div className="flex flex-wrap items-center gap-2.5 mb-3.5">
              <div className="inline-flex items-center gap-2 rounded-full bg-white/60 border border-white/85 px-3.5 py-1 backdrop-blur-md shadow-2xs">
                <span className="h-1.5 w-1.5 rounded-full bg-[#B89470]" />
                <span className="text-xs font-medium text-[#3C322B]">
                  Layanan &amp; Portofolio Interaktif
                </span>
                <TailorStar className="w-2.5 h-2.5 text-[#8E6D4B]" />
              </div>
              <AdminQuickEditBadge
                section="catalog"
                label="Edit Katalog & Produk"
                onQuickEdit={onQuickEdit}
              />
            </div>
            <h2 className="font-serif-editorial text-[34px] sm:text-[46px] leading-[1.1] text-[#1E1916] tracking-[-0.022em]">
              Eksplorasi Katalog &amp; Atelier Concierge
            </h2>
          </div>
          <p className="max-w-[435px] text-[14.5px] sm:text-[15px] leading-[1.68] text-[#574B43]">
            Pilih lini kebutuhan Anda, uji kombinasi warna <em className="not-italic font-medium text-[#1E1916]">swatch</em> kain,
            dan simulasikan jadwal pengerjaan secara langsung pada konsol produksi kami.
          </p>
        </div>

        {/* MASTER NOVARA REFRACTIVE FROSTED GLASS CONSOLE */}
        <div className="rounded-[34px] sm:rounded-[42px] glass-novara-shell p-4 sm:p-7 lg:p-8">
          {/* Console Top Bar: Brand Seal + Pill Category Switcher + Search Filter */}
          <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-4 pb-6 border-b border-[#1E1916]/10">
            {/* Left Console Identity */}
            <div className="flex items-center justify-between lg:justify-start gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-white/85 border border-white shadow-xs text-[#1E1916]">
                <SalawasnaLogoMark className="w-6 h-6" />
              </div>
              <div>
                <span className="block text-[11px] text-[#75655A] font-medium">
                  Kode Artikel &amp; Seri
                </span>
                <span className="text-[13.5px] font-semibold text-[#1E1916] tracking-tight tabular-nums">
                  {currentItem.code}
                </span>
              </div>
            </div>

            {/* Center Category Pill Toggle Glass */}
            <div
              role="tablist"
              aria-label="Filter Kategori Layanan Salawasna"
              className="flex flex-wrap items-center justify-center gap-1.5 rounded-2xl sm:rounded-full bg-[#E5D3BF]/60 border border-white/85 p-1.5 shadow-[inset_0_1px_2px_rgba(84,61,42,0.08)]"
            >
              {CATALOG_CATEGORIES.map((category) => {
                const active = activeCategory === category;
                return (
                  <button
                    key={category}
                    role="tab"
                    type="button"
                    aria-selected={active}
                    onClick={() => handleCategoryChange(category)}
                    className={`relative rounded-full px-4 py-2 text-[13px] font-medium transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E1916] ${
                      active ? 'text-[#1E1916]' : 'text-[#574B43] hover:text-[#1E1916]'
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="catalog-category-pill"
                        transition={
                          shouldReduceMotion
                            ? { duration: 0.1 }
                            : { type: 'spring', stiffness: 420, damping: 32 }
                        }
                        className="absolute inset-0 rounded-full bg-white/95 border border-white shadow-[0_6px_18px_-4px_rgba(60,42,28,0.16)]"
                      />
                    )}
                    <span className="relative z-10">{category}</span>
                  </button>
                );
              })}
            </div>

            {/* Right Search Pill */}
            <div className="relative flex items-center">
              <Search className="w-4 h-4 text-[#75655A] absolute left-3.5 pointer-events-none" />
              <label htmlFor="catalog-search" className="sr-only">
                Cari layanan atau kain
              </label>
              <input
                id="catalog-search"
                type="text"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setSelectedIndex(0);
                }}
                placeholder="Cari blazer, tweed, kebaya"
                className="w-full lg:w-64 rounded-full bg-white/72 border border-white/90 pl-9 pr-8 py-2 text-[13px] text-[#1E1916] placeholder:text-[#7D6C5F] focus:outline-none focus:bg-white/95 focus:ring-2 focus:ring-[#1E1916]/25 shadow-2xs"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Hapus pencarian"
                  className="absolute right-2.5 text-[#75655A] hover:text-[#1E1916] cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>

          {/* Empty Search Fallback */}
          {filteredItems.length === 0 ? (
            <div className="py-16 text-center">
              <p className="font-serif-editorial text-2xl text-[#1E1916]">
                Tidak ada artikel yang cocok dengan &ldquo;{searchQuery}&rdquo;
              </p>
              <p className="mt-2 text-sm text-[#574B43]">
                Coba kata kunci lain atau tampilkan seluruh koleksi layanan Salawasna.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setActiveCategory('Semua');
                }}
                className="mt-5 inline-flex items-center gap-2 rounded-full bg-[#1E1916] text-[#F7F0E8] px-5 py-2.5 text-sm font-medium cursor-pointer"
              >
                Reset Filter Katalog
              </button>
            </div>
          ) : (
            /* MAIN 3-COLUMN NOVARA BENTO SHOWCASE */
            <div className="mt-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* PANEL KIRI (4 cols): Detail Layanan, Swatch Kain, MOQ & Kartu Spesifikasi */}
              <div className="lg:col-span-4 flex flex-col justify-between gap-5">
                <div className="flex gap-3.5">
                  {/* Subtle Vertical Utility Rail */}
                  <div className="hidden sm:flex flex-col gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => setLeftRailTab('spec')}
                      aria-label="Tampilkan deskripsi konstruksi"
                      title="Deskripsi Konstruksi"
                      className={`w-10 h-10 rounded-2xl flex items-center justify-center border transition-all cursor-pointer ${
                        leftRailTab === 'spec'
                          ? 'bg-[#1E1916] text-[#F7F0E8] border-[#1E1916] shadow-sm'
                          : 'bg-white/68 text-[#574B43] border-white hover:bg-white'
                      }`}
                    >
                      <Layers className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setLeftRailTab('fabric')}
                      aria-label="Tampilkan pilihan material kain"
                      title="Material Kain"
                      className={`w-10 h-10 rounded-2xl flex items-center justify-center border transition-all cursor-pointer ${
                        leftRailTab === 'fabric'
                          ? 'bg-[#1E1916] text-[#F7F0E8] border-[#1E1916] shadow-sm'
                          : 'bg-white/68 text-[#574B43] border-white hover:bg-white'
                      }`}
                    >
                      <Sparkles className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setLeftRailTab('qc')}
                      aria-label="Tampilkan keunggulan produksi"
                      title="Keunggulan QC"
                      className={`w-10 h-10 rounded-2xl flex items-center justify-center border transition-all cursor-pointer ${
                        leftRailTab === 'qc'
                          ? 'bg-[#1E1916] text-[#F7F0E8] border-[#1E1916] shadow-sm'
                          : 'bg-white/68 text-[#574B43] border-white hover:bg-white'
                      }`}
                    >
                      <ShieldCheck className="w-4 h-4" />
                    </button>
                  </div>

                  {/* Product / Service Main Header */}
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={currentItem.id}
                      initial={{ opacity: 0, y: shouldReduceMotion ? 0 : 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: shouldReduceMotion ? 0 : -10 }}
                      transition={{ duration: 0.24 }}
                      className="flex-1"
                    >
                      <span className="inline-block rounded-full bg-white/80 border border-white px-3 py-0.5 text-[11.5px] font-semibold text-[#4B3F37] mb-2.5 shadow-2xs">
                        {currentItem.category}
                      </span>

                      <h3 className="font-serif-editorial text-[26px] sm:text-[29px] leading-[1.16] text-[#1E1916] tracking-[-0.02em]">
                        {currentItem.title}
                      </h3>
                      <p className="mt-1.5 text-[13px] text-[#574B43] leading-relaxed">
                        {currentItem.subtitle}
                      </p>

                      {/* Price & MOQ */}
                      <div className="mt-4 flex flex-wrap items-baseline gap-x-4 gap-y-1.5">
                        <div>
                          <span className="block text-[11px] text-[#75655A]">Estimasi Mulai</span>
                          <span className="text-[20px] font-semibold text-[#1E1916] tracking-tight">
                            {currentItem.priceFrom}
                          </span>
                        </div>
                        <div className="rounded-xl bg-white/80 border border-white px-3 py-1 shadow-2xs">
                          <span className="text-[12px] font-semibold text-[#3B3028]">
                            {currentItem.moq}
                          </span>
                        </div>
                      </div>

                      {/* Interactive Woven Fabric Swatch Picker */}
                      <div className="mt-4 pt-3.5 border-t border-[#1E1916]/8">
                        <div className="flex items-center justify-between text-[12px] mb-2">
                          <span className="font-medium text-[#574B43]">Swatch Kain:</span>
                          <span className="font-semibold text-[#1E1916]">{currentSwatch.name}</span>
                        </div>
                        <div className="flex items-center gap-2.5">
                          {activeSwatches.map((sw, idx) => {
                            const isSelected = idx === selectedSwatchIdx;
                            return (
                              <button
                                key={sw.name}
                                type="button"
                                onClick={() => setSelectedSwatchIdx(idx)}
                                aria-label={`Pilih swatch ${sw.name}`}
                                title={`${sw.name} — ${sw.finish}`}
                                style={{ backgroundColor: sw.color }}
                                className={`w-7 h-7 rounded-full swatch-weave cursor-pointer transition-transform ${
                                  isSelected
                                    ? 'ring-2 ring-[#1E1916] ring-offset-2 ring-offset-[#F4ECE3] scale-110'
                                    : 'border border-white/90 opacity-85 hover:opacity-100 hover:scale-105'
                                }`}
                              />
                            );
                          })}
                          <span className="ml-1 text-[11px] text-[#6E5E52]">
                            {currentSwatch.finish}
                          </span>
                        </div>
                      </div>

                      {/* Size / Grading Selector */}
                      <div className="mt-3.5">
                        <span className="text-[12px] font-medium text-[#574B43] block mb-1.5">
                          Rentang Ukuran &amp; Pola
                        </span>
                        <div className="flex flex-wrap items-center gap-1.5">
                          {currentItem.sizes.map((sz) => {
                            const active = selectedSize === sz;
                            return (
                              <button
                                key={sz}
                                type="button"
                                onClick={() => setSelectedSize(sz)}
                                className={`rounded-full px-3 py-1 text-[12px] font-medium transition-colors cursor-pointer ${
                                  active
                                    ? 'bg-[#1E1916] text-[#F7F0E8]'
                                    : 'bg-white/72 text-[#4B3F37] border border-white hover:bg-white'
                                }`}
                              >
                                {sz}
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      {/* Primary Consultation & Customizer CTAs */}
                      <div className="mt-5 flex flex-wrap items-center gap-2.5">
                        <button
                          type="button"
                          onClick={() =>
                            onOpenQuote(
                              `${currentItem.title} — Swatch: ${currentSwatch.name} (${currentItem.moq})`
                            )
                          }
                          className="inline-flex items-center justify-center gap-2 rounded-full bg-[#1E1916] text-[#F7F0E8] hover:bg-[#2E2621] px-5 py-3 text-[13px] font-medium shadow-[0_14px_30px_-10px_rgba(30,25,22,0.5)] transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E1916]"
                        >
                          <span>Pesan Konsultasi</span>
                          <ArrowRight className="w-4 h-4" />
                        </button>

                        <button
                          type="button"
                          onClick={handleLaunchCustomizer}
                          className="inline-flex items-center justify-center gap-2 rounded-full bg-white/85 hover:bg-white text-[#1E1916] border border-white px-4 py-3 text-[13px] font-semibold shadow-2xs transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E1916]"
                        >
                          <Palette className="w-4 h-4 text-[#8E6D4B]" />
                          <span>Kustomisasi Model Ini</span>
                        </button>
                      </div>
                    </motion.div>
                  </AnimatePresence>
                </div>

                {/* Bottom-Left Glass Card: Product Description / Fabrics / QC */}
                <div className="rounded-[24px] bg-white/68 border border-white/95 p-5 shadow-xs">
                  <div className="flex items-center justify-between gap-2 mb-2.5">
                    <div>
                      <h4 className="text-[13.5px] font-semibold text-[#1E1916]">
                        {leftRailTab === 'spec'
                          ? 'Spesifikasi & Konstruksi'
                          : leftRailTab === 'fabric'
                            ? 'Rekomendasi Material Kain'
                            : 'Standar Quality Control'}
                      </h4>
                      <p className="text-[11.5px] text-[#75655A]">
                        Estimasi pengerjaan: {currentItem.leadTimeDays}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        setLeftRailTab((prev) =>
                          prev === 'spec' ? 'fabric' : prev === 'fabric' ? 'qc' : 'spec'
                        )
                      }
                      aria-label="Ganti tab informasi spesifikasi"
                      className="flex h-8 w-8 items-center justify-center rounded-xl bg-white border border-[#E8D9C8] text-[#1E1916] hover:bg-[#F9F4EE] cursor-pointer"
                    >
                      <ArrowUpRight className="w-4 h-4" />
                    </button>
                  </div>

                  {leftRailTab === 'spec' && (
                    <p className="text-[12.5px] leading-[1.65] text-[#4A3F37]">
                      {currentItem.description}
                    </p>
                  )}

                  {leftRailTab === 'fabric' && (
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {currentItem.fabrics.map((fabric) => (
                        <span
                          key={fabric}
                          className="rounded-xl bg-[#EFE3D5] border border-white px-3 py-1.5 text-[12px] font-medium text-[#2E2621]"
                        >
                          {fabric}
                        </span>
                      ))}
                    </div>
                  )}

                  {leftRailTab === 'qc' && (
                    <ul className="space-y-1.5 text-[12.5px] text-[#4A3F37]">
                      {currentItem.craftHighlights.map((hl) => (
                        <li key={hl} className="flex items-start gap-2">
                          <Check className="w-3.5 h-3.5 text-[#1E1916] shrink-0 mt-0.5" />
                          <span>{hl}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>

              {/* PANEL TENGAH (4 cols): Visual Hasil Jahitan dalam Archway + Zoom Lightbox + Kartu Lead Tailor */}
              <div className="lg:col-span-4 flex flex-col gap-4">
                <div className="group relative h-[395px] sm:h-[440px] rounded-[30px] overflow-hidden bg-gradient-to-b from-[#EADBC9] to-[#DFCCB8] border-[1.5px] border-white shadow-[0_20px_48px_-18px_rgba(62,42,24,0.22),inset_0_2px_12px_rgba(255,255,255,0.75)] flex items-center justify-center">
                  <AnimatePresence mode="wait">
                    <motion.img
                      key={currentItem.id}
                      src={currentItem.image}
                      alt={currentItem.title}
                      onClick={() => setLightboxOpen(true)}
                      initial={{ opacity: 0, scale: shouldReduceMotion ? 1 : 0.96 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: shouldReduceMotion ? 1 : 1.03 }}
                      transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
                      className="w-full h-full object-cover object-top transition-transform duration-700 ease-out group-hover:scale-[1.045] cursor-zoom-in"
                    />
                  </AnimatePresence>

                  {/* Top-Right Detail Inspection Lightbox Trigger */}
                  <button
                    type="button"
                    onClick={() => setLightboxOpen(true)}
                    aria-label="Perbesar detail jahitan"
                    title="Inspeksi Detail Jahitan"
                    className="absolute top-3.5 right-3.5 flex items-center gap-1.5 rounded-full bg-white/80 hover:bg-white backdrop-blur-md border border-white px-3 py-1.5 text-[11.5px] font-medium text-[#1E1916] shadow-xs transition-all cursor-pointer"
                  >
                    <Maximize2 className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">Detail</span>
                  </button>

                  {/* Left / Right Navigation Arrows */}
                  {filteredItems.length > 1 && (
                    <div className="absolute inset-x-3 bottom-3.5 flex items-center justify-between">
                      <button
                        type="button"
                        onClick={handlePrev}
                        aria-label="Lihat busana sebelumnya"
                        className="flex h-10 w-10 items-center justify-center rounded-2xl bg-white/82 hover:bg-white backdrop-blur-md border border-white text-[#1E1916] shadow-sm transition-colors cursor-pointer"
                      >
                        <ArrowLeft className="w-4 h-4" />
                      </button>

                      {/* Carousel Indicator Pills */}
                      <div className="flex items-center gap-1.5 rounded-full bg-white/80 backdrop-blur-md px-3 py-1.5 border border-white">
                        {filteredItems.map((item, idx) => (
                          <button
                            key={item.id}
                            type="button"
                            onClick={() => setSelectedIndex(idx)}
                            aria-label={`Pilih ${item.title}`}
                            className={`h-1.5 rounded-full transition-all cursor-pointer ${
                              idx === selectedIndex % filteredItems.length
                                ? 'w-5 bg-[#1E1916]'
                                : 'w-1.5 bg-[#1E1916]/30 hover:bg-[#1E1916]/55'
                            }`}
                          />
                        ))}
                      </div>

                      <button
                        type="button"
                        onClick={handleNext}
                        aria-label="Lihat busana berikutnya"
                        className="flex h-10 w-10 items-center justify-center rounded-2xl bg-white/82 hover:bg-white backdrop-blur-md border border-white text-[#1E1916] shadow-sm transition-colors cursor-pointer"
                      >
                        <ArrowRight className="w-4 h-4" />
                      </button>
                    </div>
                  )}
                </div>

                {/* Bottom-Center Glass Card: Atelier Specialist / Workshop */}
                <div className="rounded-[24px] bg-white/68 border border-white/95 p-4 sm:p-5 flex items-center gap-3.5 shadow-xs">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#1E1916] text-[#F7F0E8] font-serif-editorial text-lg shadow-xs">
                    {currentItem.specialist.name
                      .split(' ')
                      .slice(0, 2)
                      .map((n) => n[0])
                      .join('')}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5">
                      <UserCheck className="w-3.5 h-3.5 text-[#8A6A4A]" />
                      <span className="text-[11.5px] font-medium text-[#75655A]">
                        {currentItem.specialist.role}
                      </span>
                    </div>
                    <p className="text-[14px] font-semibold text-[#1E1916] leading-snug">
                      {currentItem.specialist.name}
                    </p>
                    <p className="text-[12px] text-[#574B43] leading-snug mt-0.5">
                      {currentItem.specialist.atelier} · {currentItem.specialist.experience}
                    </p>
                  </div>
                </div>
              </div>

              {/* PANEL KANAN (4 cols): Atelier Concierge & Aksi Cepat */}
              <div className="lg:col-span-4 flex flex-col justify-between gap-4">
                {/* Concierge Action Suite */}
                <div className="rounded-[26px] bg-white/68 border border-white/95 p-5 shadow-xs">
                  <div className="flex items-start justify-between gap-2 mb-4">
                    <div>
                      <h4 className="text-[14.5px] font-semibold text-[#1E1916]">
                        Atelier Production Concierge
                      </h4>
                      <p className="text-[12px] text-[#6B5C51]">
                        Bagaimana kami dapat membantu rencana produksi Anda?
                      </p>
                    </div>
                    <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-white border border-[#E8D9C8] text-[#1E1916]">
                      <Sparkles className="w-3.5 h-3.5" />
                    </span>
                  </div>

                  {/* 3 Interactive Quick Action Pills */}
                  <div className="space-y-2.5">
                    <button
                      type="button"
                      onClick={() =>
                        setDrawerMode((prev) => (prev === 'fabric-size' ? null : 'fabric-size'))
                      }
                      className={`w-full flex items-center justify-between rounded-2xl px-4 py-3 text-left text-[13px] font-medium border transition-all cursor-pointer ${
                        drawerMode === 'fabric-size'
                          ? 'bg-[#1E1916] text-[#F7F0E8] border-[#1E1916]'
                          : 'bg-white/88 hover:bg-white text-[#1E1916] border-white shadow-2xs'
                      }`}
                    >
                      <span className="flex items-center gap-2.5">
                        <Ruler className="w-4 h-4 shrink-0" />
                        <span>Panduan Ukuran &amp; Kain</span>
                      </span>
                      <ArrowUpRight className="w-3.5 h-3.5 opacity-75" />
                    </button>

                    <a
                      href={whatsappUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="w-full flex items-center justify-between rounded-2xl px-4 py-3 text-left text-[13px] font-medium bg-white/88 hover:bg-white text-[#1E1916] border border-white shadow-2xs transition-all cursor-pointer"
                    >
                      <span className="flex items-center gap-2.5">
                        <MessageCircle className="w-4 h-4 shrink-0" />
                        <span>Konsultasi Desain (WhatsApp)</span>
                      </span>
                      <ArrowUpRight className="w-3.5 h-3.5 opacity-75" />
                    </a>

                    <button
                      type="button"
                      onClick={() =>
                        setDrawerMode((prev) => (prev === 'timeline' ? null : 'timeline'))
                      }
                      className={`w-full flex items-center justify-between rounded-2xl px-4 py-3 text-left text-[13px] font-medium border transition-all cursor-pointer ${
                        drawerMode === 'timeline'
                          ? 'bg-[#1E1916] text-[#F7F0E8] border-[#1E1916]'
                          : 'bg-white/88 hover:bg-white text-[#1E1916] border-white shadow-2xs'
                      }`}
                    >
                      <span className="flex items-center gap-2.5">
                        <Calculator className="w-4 h-4 shrink-0" />
                        <span>Estimasi Waktu Produksi</span>
                      </span>
                      <ArrowUpRight className="w-3.5 h-3.5 opacity-75" />
                    </button>
                  </div>

                  {/* Dynamic Inline Concierge Drawer */}
                  <AnimatePresence>
                    {drawerMode === 'fabric-size' && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.25 }}
                        className="overflow-hidden"
                      >
                        <div className="mt-3.5 pt-3.5 border-t border-[#1E1916]/10 space-y-2 max-h-[220px] overflow-y-auto pr-1">
                          <div className="flex items-center justify-between">
                            <span className="text-[12px] font-semibold text-[#1E1916]">
                              Katalog Swatch Material Utama
                            </span>
                            <button
                              type="button"
                              onClick={() => setDrawerMode(null)}
                              aria-label="Tutup panduan kain"
                              className="text-[#75655A] hover:text-[#1E1916] cursor-pointer"
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                          </div>
                          {FABRIC_GUIDE_ITEMS.slice(0, 3).map((fab) => (
                            <div
                              key={fab.name}
                              className="rounded-xl bg-white/85 border border-white p-2.5 text-[11.5px]"
                            >
                              <div className="flex items-center justify-between font-semibold text-[#1E1916]">
                                <span>{fab.name}</span>
                                <span className="text-[#75655A] font-normal">{fab.gsm}</span>
                              </div>
                              <p className="text-[#574B43] mt-0.5 leading-snug">{fab.feel}</p>
                            </div>
                          ))}
                        </div>
                      </motion.div>
                    )}

                    {drawerMode === 'timeline' && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.25 }}
                        className="overflow-hidden"
                      >
                        <div className="mt-3.5 pt-3.5 border-t border-[#1E1916]/10">
                          <div className="flex items-center justify-between mb-2">
                            <label
                              htmlFor="qty-estimator"
                              className="text-[12px] font-semibold text-[#1E1916]"
                            >
                              Simulasi Kuantitas: {estimateQty} pcs
                            </label>
                            <button
                              type="button"
                              onClick={() => setDrawerMode(null)}
                              aria-label="Tutup simulasi waktu"
                              className="text-[#75655A] hover:text-[#1E1916] cursor-pointer"
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                          </div>
                          <input
                            id="qty-estimator"
                            type="range"
                            min={12}
                            max={500}
                            step={12}
                            value={estimateQty}
                            onChange={(e) => setEstimateQty(Number(e.target.value))}
                            className="w-full accent-[#1E1916] cursor-pointer"
                          />
                          <div className="mt-2.5 grid grid-cols-3 gap-1.5 text-center text-[11px]">
                            <div className="rounded-xl bg-white/88 p-2 border border-white">
                              <span className="block text-[#75655A]">Sampling</span>
                              <strong className="text-[#1E1916]">{computedLeadTime.sample}</strong>
                            </div>
                            <div className="rounded-xl bg-white/88 p-2 border border-white">
                              <span className="block text-[#75655A]">Jahit</span>
                              <strong className="text-[#1E1916]">{computedLeadTime.sewing}</strong>
                            </div>
                            <div className="rounded-xl bg-white/88 p-2 border border-white">
                              <span className="block text-[#75655A]">QC &amp; Press</span>
                              <strong className="text-[#1E1916]">{computedLeadTime.qc}</strong>
                            </div>
                          </div>
                          <div className="mt-2 flex items-center justify-between rounded-xl bg-[#1E1916] text-[#F7F0E8] px-3 py-2 text-[12px]">
                            <span className="flex items-center gap-1.5">
                              <Clock className="w-3.5 h-3.5" />
                              Total Estimasi
                            </span>
                            <strong>{computedLeadTime.total}</strong>
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                {/* Quick Brief Prompt Box */}
                <form
                  onSubmit={handleConciergeAsk}
                  className="rounded-[24px] bg-white/68 border border-white/95 p-4 shadow-xs"
                >
                  <label
                    htmlFor="concierge-quick-ask"
                    className="block text-[12px] font-medium text-[#4A3F37] mb-2"
                  >
                    Tanyakan kebutuhan kustom (mis. &ldquo;120 blazer seragam bank&rdquo;)
                  </label>
                  <input
                    id="concierge-quick-ask"
                    type="text"
                    value={conciergePrompt}
                    onChange={(e) => setConciergePrompt(e.target.value)}
                    placeholder="Ketik jumlah & jenis pakaian..."
                    className="w-full rounded-xl bg-white/90 border border-[#E5D5C4] px-3.5 py-2 text-[12.5px] text-[#1E1916] placeholder:text-[#867465] focus:outline-none focus:ring-2 focus:ring-[#1E1916]/20"
                  />
                  <div className="mt-3 flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() =>
                          setConciergePrompt(`80 pcs ${currentItem.category.toLowerCase()}`)
                        }
                        aria-label="Isi contoh 80 pcs"
                        className="rounded-xl bg-white hover:bg-[#F8F2EC] border border-[#E5D5C4] px-2.5 py-1.5 text-[11px] font-medium text-[#4A3F37] cursor-pointer"
                      >
                        80 pcs
                      </button>
                      <button
                        type="button"
                        onClick={() => onOpenQuote(currentItem.title)}
                        aria-label="Lampirkan tech-pack atau referensi desain"
                        title="Lampirkan referensi desain di form Quote"
                        className="flex h-8 w-8 items-center justify-center rounded-xl bg-white hover:bg-[#F8F2EC] border border-[#E5D5C4] text-[#4A3F37] cursor-pointer"
                      >
                        <Paperclip className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <button
                      type="submit"
                      className="inline-flex items-center gap-1.5 rounded-xl bg-[#1E1916] text-[#F7F0E8] hover:bg-[#2F2722] px-4 py-2 text-[12.5px] font-medium cursor-pointer"
                    >
                      <span>Kirim</span>
                      <Send className="w-3 h-3" />
                    </button>
                  </div>

                  {conciergeReply && (
                    <motion.p
                      initial={{ opacity: 0, y: 4 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="mt-3 rounded-xl bg-[#EFE3D5] border border-white p-3 text-[12px] leading-relaxed text-[#2E2621]"
                    >
                      {conciergeReply}
                    </motion.p>
                  )}
                </form>

                {/* Bottom-Right Glass Card: Payment Scheme & QC Guarantee */}
                <div className="rounded-[24px] bg-white/68 border border-white/95 p-4 sm:p-5 shadow-xs">
                  <div className="flex items-center justify-between mb-2">
                    <div>
                      <h4 className="text-[13.5px] font-semibold text-[#1E1916]">
                        Skema Pembayaran &amp; Jaminan
                      </h4>
                      <p className="text-[11.5px] text-[#75655A]">
                        Transaksi aman untuk korporat &amp; brand
                      </p>
                    </div>
                    <CreditCard className="w-4 h-4 text-[#574B43]" />
                  </div>
                  <div className="mt-2.5 flex items-center justify-between gap-3 rounded-2xl bg-white/90 border border-white px-3.5 py-2.5">
                    <div className="min-w-0">
                      <p className="text-[12.5px] font-semibold text-[#1E1916] leading-snug">
                        {currentItem.paymentTerms.scheme}
                      </p>
                      <p className="text-[11px] text-[#6B5C51] leading-snug mt-0.5">
                        {currentItem.paymentTerms.qcGuarantee}
                      </p>
                    </div>
                    <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 border-[#1E1916]">
                      <span className="h-2.5 w-2.5 rounded-full bg-[#1E1916]" />
                    </span>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* GARMENT DETAIL INSPECTION LIGHTBOX MODAL */}
      <AnimatePresence>
        {lightboxOpen && (
          <div
            role="dialog"
            aria-modal="true"
            aria-label={`Detail ${currentItem.title}`}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
          >
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setLightboxOpen(false)}
              className="fixed inset-0 bg-[#1E1916]/55 backdrop-blur-lg"
            />
            <motion.div
              initial={{ opacity: 0, scale: shouldReduceMotion ? 1 : 0.95, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: shouldReduceMotion ? 1 : 0.96, y: 10 }}
              transition={{ type: 'spring', stiffness: 360, damping: 28 }}
              className="relative z-10 w-full max-w-3xl rounded-[34px] bg-[#F8F2EC]/95 border border-white p-5 sm:p-7 shadow-[0_36px_90px_-20px_rgba(18,12,8,0.5)] grid grid-cols-1 md:grid-cols-12 gap-6 items-center max-h-[92vh] overflow-y-auto"
            >
              <button
                type="button"
                onClick={() => setLightboxOpen(false)}
                aria-label="Tutup pratinjau detail"
                className="absolute top-4 right-4 z-20 flex h-9 w-9 items-center justify-center rounded-full bg-white/90 hover:bg-white border border-[#E5D5C4] text-[#1E1916] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>

              <div className="md:col-span-6 overflow-hidden rounded-[26px] border border-white bg-[#EADBC9]">
                <img
                  src={currentItem.image}
                  alt={currentItem.title}
                  className="w-full h-[380px] sm:h-[440px] object-cover object-top"
                />
              </div>

              <div className="md:col-span-6 space-y-4">
                <span className="inline-block rounded-full bg-[#EFE3D5] border border-white px-3 py-1 text-xs font-semibold text-[#3C322B]">
                  {currentItem.code} · {currentItem.category}
                </span>
                <h3 className="font-serif-editorial text-2xl sm:text-3xl text-[#1E1916] leading-tight">
                  {currentItem.title}
                </h3>
                <p className="text-[13.5px] leading-relaxed text-[#574B43]">
                  {currentItem.description}
                </p>

                <div className="rounded-2xl bg-white/80 border border-white p-3.5 space-y-1.5 text-[12.5px]">
                  <div className="flex justify-between">
                    <span className="text-[#75655A]">Swatch Dipilih</span>
                    <strong className="text-[#1E1916]">{currentSwatch.name}</strong>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#75655A]">Minimum Order</span>
                    <strong className="text-[#1E1916]">{currentItem.moq}</strong>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#75655A]">Waktu Produksi</span>
                    <strong className="text-[#1E1916]">{currentItem.leadTimeDays}</strong>
                  </div>
                </div>

                <ul className="space-y-1.5 text-[12.5px] text-[#4A3F37]">
                  {currentItem.craftHighlights.map((hl) => (
                    <li key={hl} className="flex items-start gap-2">
                      <Check className="w-4 h-4 text-[#1E1916] shrink-0 mt-0.5" />
                      <span>{hl}</span>
                    </li>
                  ))}
                </ul>

                <div className="space-y-2.5">
                  <button
                    type="button"
                    onClick={() => {
                      setLightboxOpen(false);
                      handleLaunchCustomizer();
                    }}
                    className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-white hover:bg-[#F9F4EE] border border-[#DFCBB5] text-[#1E1916] px-6 py-3 text-sm font-semibold cursor-pointer"
                  >
                    <Palette className="w-4 h-4 text-[#8E6D4B]" />
                    <span>Kustomisasi Model Ini di Studio</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setLightboxOpen(false);
                      onOpenQuote(
                        `${currentItem.title} — Swatch: ${currentSwatch.name} (${currentItem.moq})`
                      );
                    }}
                    className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-[#1E1916] hover:bg-[#2E2621] text-[#F7F0E8] px-6 py-3 text-sm font-medium cursor-pointer"
                  >
                    <span>Minta Penawaran Artikel Ini</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </section>
  );
}
