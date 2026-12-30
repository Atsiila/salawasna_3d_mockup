import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  ArrowDown,
  ArrowUp,
  Award,
  BookOpen,
  Check,
  Clock,
  Copy,
  Download,
  ExternalLink,
  HelpCircle,
  Home,
  ImagePlus,
  Inbox,
  KeyRound,
  Layers,
  Lock,
  LogOut,
  MessageCircle,
  Palette,
  Plus,
  RotateCcw,
  Save,
  Settings,
  Trash2,
  Upload,
} from 'lucide-react';
import {
  AboutContentConfig,
  AdminSectionId,
  BUILTIN_STUDIO_IMAGES,
  DEFAULT_SITE_SETTINGS,
  FabricSwatch,
  GarmentShowcaseItem,
  HeroContentConfig,
  ProcessContentConfig,
  QuoteLeadItem,
  TestimonialsContentConfig,
} from '../data/salawasnaData';
import { useSalawasnaStore } from '../context/SalawasnaStore';
import { SalawasnaLogoMark } from './BrandIcons';

interface AdminDashboardProps {
  initialTab?: AdminSectionId;
  onNavigateStorefront: () => void;
}

function compressImageFile(file: File, maxWidth = 960, quality = 0.84): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const scale = img.width > maxWidth ? maxWidth / img.width : 1;
        const targetW = Math.round(img.width * scale);
        const targetH = Math.round(img.height * scale);
        const canvas = document.createElement('canvas');
        canvas.width = targetW;
        canvas.height = targetH;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(reader.result as string);
          return;
        }
        ctx.drawImage(img, 0, 0, targetW, targetH);
        resolve(canvas.toDataURL('image/jpeg', quality));
      };
      img.onerror = () => reject(new Error('Gagal membaca file gambar.'));
      img.src = reader.result as string;
    };
    reader.onerror = () => reject(new Error('Gagal memuat file.'));
    reader.readAsDataURL(file);
  });
}

function createBlankProduct(): GarmentShowcaseItem {
  const stamp = String(Date.now()).slice(-3);
  return {
    id: `item-${Date.now()}`,
    code: `SLW-NEW-${stamp}`,
    category: 'Seragam Korporat',
    title: 'Artikel Layanan Baru Salawasna',
    subtitle: 'Custom PDH, Custom Baju, atau Seragam — Pasti Jadi 14 Hari',
    priceFrom: 'Rp 165.000 / pcs',
    moq: 'Min. 12 pcs',
    leadTimeDays: 'Pasti Jadi 14 Hari',
    image: '/images/catalog-hospitality.jpg',
    sizes: ['S', 'M', 'L', 'XL', 'XXL'],
    fabrics: ['Nagata Drill', 'American Drill', 'Cotton Twill'],
    swatches: [
      { name: 'Khaki Sand', color: '#C9B399', finish: 'Nagata Drill' },
      { name: 'Deep Navy', color: '#232B38', finish: 'American Drill' },
    ],
    description:
      'Tuliskan spesifikasi jahitan, konstruksi pola, jenis bordir/sablon, serta detail finishing untuk artikel ini.',
    craftHighlights: [
      'Jaminan produksi selesai tepat 14 hari (2 minggu)',
      'Quality control 3-tahap & steam-press rapi',
    ],
    specialist: {
      name: 'Raka Suryadinata',
      role: 'Kepala Produksi',
      atelier: 'Workshop Salawasna — Bandung',
      experience: '11 Tahun Konveksi & Tailoring',
    },
    paymentTerms: {
      scheme: 'DP 50% · Pelunasan Setelah QC Lulus',
      qcGuarantee: 'Garansi Tepat Waktu 14 Hari & Revisi Jahitan',
    },
  };
}

export function AdminDashboard({
  initialTab = 'hero',
  onNavigateStorefront,
}: AdminDashboardProps) {
  const shouldReduceMotion = useReducedMotion();
  const {
    settings,
    hero,
    about,
    process,
    testimonials,
    catalog,
    quotes,
    isAdminUnlocked,
    setAdminUnlocked,
    updateSettings,
    updateHero,
    updateAbout,
    updateProcess,
    updateTestimonials,
    upsertCatalogItem,
    deleteCatalogItem,
    moveCatalogItem,
    duplicateCatalogItem,
    updateQuoteStatus,
    deleteQuoteLead,
    exportJsonSnapshot,
    importJsonSnapshot,
    resetSectionToDefault,
    resetToDefaults,
  } = useSalawasnaStore();

  const [pinInput, setPinInput] = useState('');
  const [pinError, setPinError] = useState('');
  const [activeTab, setActiveTab] = useState<AdminSectionId>(initialTab);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  useEffect(() => {
    setActiveTab(initialTab);
  }, [initialTab]);

  // Section drafts
  const [heroDraft, setHeroDraft] = useState<HeroContentConfig>(() =>
    structuredClone(hero)
  );
  const [marqueeText, setMarqueeText] = useState(() => hero.marqueeItems.join('\n'));
  const [aboutDraft, setAboutDraft] = useState<AboutContentConfig>(() =>
    structuredClone(about)
  );
  const [processDraft, setProcessDraft] = useState<ProcessContentConfig>(() =>
    structuredClone(process)
  );
  const [activePresetEditorIdx, setActivePresetEditorIdx] = useState(0);
  const [testimonialsDraft, setTestimonialsDraft] = useState<TestimonialsContentConfig>(
    () => structuredClone(testimonials)
  );
  const [settingsDraft, setSettingsDraft] = useState(settings);

  // Catalog editor draft
  const [selectedId, setSelectedId] = useState<string>(() => catalog[0]?.id ?? '');
  const [draft, setDraft] = useState<GarmentShowcaseItem>(() =>
    catalog[0] ? structuredClone(catalog[0]) : createBlankProduct()
  );
  const [sizesInput, setSizesInput] = useState('');
  const [fabricsInput, setFabricsInput] = useState('');
  const [highlightsInput, setHighlightsInput] = useState('');

  // File input refs
  const importInputRef = useRef<HTMLInputElement>(null);
  const photoUploadRef = useRef<HTMLInputElement>(null);
  const heroPhotoRef = useRef<HTMLInputElement>(null);
  const aboutPhotoRef = useRef<HTMLInputElement>(null);

  const showToast = (msg: string) => setToastMsg(msg);

  useEffect(() => {
    if (!toastMsg) return;
    const t = window.setTimeout(() => setToastMsg(null), 3500);
    return () => window.clearTimeout(t);
  }, [toastMsg]);

  // Keep drafts synced when reset occurs
  useEffect(() => {
    setHeroDraft(structuredClone(hero));
    setMarqueeText(hero.marqueeItems.join('\n'));
  }, [hero]);

  useEffect(() => {
    setAboutDraft(structuredClone(about));
  }, [about]);

  useEffect(() => {
    setProcessDraft(structuredClone(process));
  }, [process]);

  useEffect(() => {
    setTestimonialsDraft(structuredClone(testimonials));
  }, [testimonials]);

  useEffect(() => {
    setSettingsDraft(settings);
  }, [settings]);

  const loadItemIntoEditor = (item: GarmentShowcaseItem) => {
    setSelectedId(item.id);
    const cloned = structuredClone(item);
    setDraft(cloned);
    setSizesInput(cloned.sizes.join(', '));
    setFabricsInput(cloned.fabrics.join(', '));
    setHighlightsInput(cloned.craftHighlights.join('\n'));
  };

  useEffect(() => {
    const found = catalog.find((c) => c.id === selectedId) ?? catalog[0];
    if (found) loadItemIntoEditor(found);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedId]);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (pinInput.trim() === settings.adminPin) {
      setAdminUnlocked(true);
      setPinError('');
      setPinInput('');
    } else {
      setPinError('PIN / Kata sandi admin tidak sesuai. Silakan periksa kembali.');
    }
  };

  // ============================================================================
  // SAVE HANDLERS PER SECTION
  // ============================================================================
  const handleSaveHero = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanedMarquee = marqueeText
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean);
    updateHero({
      ...heroDraft,
      marqueeItems: cleanedMarquee.length > 0 ? cleanedMarquee : ['Pasti Jadi 14 Hari'],
    });
    showToast('Tampilan Beranda (Hero), Keunggulan, & Pita Berjalan berhasil disimpan!');
  };

  const handleSaveAbout = (e: React.FormEvent) => {
    e.preventDefault();
    updateAbout(aboutDraft);
    updateSettings({ stats: settingsDraft.stats });
    showToast('Konten Tentang Kami & Angka Statistik berhasil disimpan!');
  };

  const handleSaveProcess = (e: React.FormEvent) => {
    e.preventDefault();
    updateProcess(processDraft);
    showToast('Alur Produksi Pasti Jadi 14 Hari & Banner CTA berhasil disimpan!');
  };

  const handleSaveTestimonials = (e: React.FormEvent) => {
    e.preventDefault();
    updateTestimonials(testimonialsDraft);
    showToast('Standar Kualitas & Testimoni Klien berhasil disimpan!');
  };

  const handleSaveProduct = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanedSizes = sizesInput
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    const cleanedFabrics = fabricsInput
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    const cleanedHighlights = highlightsInput
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean);

    const finalItem: GarmentShowcaseItem = {
      ...draft,
      sizes: cleanedSizes.length > 0 ? cleanedSizes : ['All Size'],
      fabrics: cleanedFabrics.length > 0 ? cleanedFabrics : ['Premium Fabric'],
      craftHighlights:
        cleanedHighlights.length > 0 ? cleanedHighlights : ['Pasti Jadi 14 Hari'],
      swatches:
        draft.swatches.length > 0
          ? draft.swatches
          : [{ name: 'Signature Tone', color: '#6E6055', finish: 'Standard Weave' }],
    };

    upsertCatalogItem(finalItem);
    setDraft(finalItem);
    showToast(`Produk "${finalItem.title}" berhasil disimpan!`);
  };

  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanedWa = settingsDraft.whatsappNumber.replace(/[^0-9]/g, '');
    updateSettings({
      ...settingsDraft,
      whatsappNumber: cleanedWa || DEFAULT_SITE_SETTINGS.whatsappNumber,
    });
    showToast('Kontak WhatsApp, Footer, & PIN Admin berhasil disimpan!');
  };

  // Image upload helpers
  const handleGenericImageUpload = async (
    e: React.ChangeEvent<HTMLInputElement>,
    onResult: (dataUrl: string) => void
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await compressImageFile(file);
      onResult(dataUrl);
      showToast('Foto berhasil diunggah! Jangan lupa klik tombol Simpan di bawah.');
    } catch {
      showToast('Gagal memproses file foto. Gunakan format JPG/PNG/WebP.');
    } finally {
      e.target.value = '';
    }
  };

  const handleExportJson = () => {
    const json = exportJsonSnapshot();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    const dateStr = new Date().toISOString().slice(0, 10);
    a.href = url;
    a.download = `salawasna-full-cms-${dateStr}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Backup seluruh konten website berhasil diunduh (.json).');
  };

  const handleImportFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const res = importJsonSnapshot(String(reader.result ?? ''));
      if (res.ok) {
        showToast('Seluruh konten website berhasil dipulihkan dari file backup!');
      } else {
        showToast(res.error ?? 'Gagal mengimpor file JSON.');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const newQuotesCount = quotes.filter((q) => q.status === 'Baru').length;

  // ============================================================================
  // LOGIN GATE
  // ============================================================================
  if (!isAdminUnlocked) {
    const isDefaultPin = settings.adminPin === DEFAULT_SITE_SETTINGS.adminPin;
    return (
      <div className="min-h-screen silk-canvas-bg flex items-center justify-center p-4 relative">
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 silk-grain-overlay"
        />
        <motion.div
          initial={{ opacity: 0, y: shouldReduceMotion ? 0 : 16 }}
          animate={{ opacity: 1, y: 0 }}
          className="relative z-10 w-full max-w-md rounded-[34px] glass-panel-strong p-7 sm:p-9"
        >
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-2.5">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#1E1916] text-[#F7F0E8]">
                <SalawasnaLogoMark className="w-6 h-6" />
              </div>
              <div>
                <h1 className="font-serif-editorial text-2xl text-[#1E1916] leading-tight">
                  Admin Website Salawasna
                </h1>
                <p className="text-xs text-[#6B5C52]">
                  Kelola seluruh teks, foto, katalog &amp; proses 14 hari
                </p>
              </div>
            </div>
            <Lock className="w-5 h-5 text-[#8E6D4B]" />
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label
                htmlFor="admin-pin-input"
                className="block text-xs font-semibold text-[#3C322B] mb-1.5"
              >
                Masukkan Kata Sandi / PIN Admin
              </label>
              <input
                id="admin-pin-input"
                type="password"
                required
                autoFocus
                value={pinInput}
                onChange={(e) => setPinInput(e.target.value)}
                placeholder="Ketik kata sandi admin..."
                className="w-full rounded-2xl bg-white border border-[#DFCBB5] px-4 py-3 text-sm text-[#1E1916] focus:outline-none focus:ring-2 focus:ring-[#1E1916]"
              />
              {isDefaultPin && (
                <p className="mt-2 text-[11.5px] text-[#6E5E52] bg-white/75 rounded-xl px-3 py-2 border border-white">
                  Sandi awal: <code className="font-semibold text-[#1E1916]">salawasna2026</code>{' '}
                  (bisa diganti di menu Kontak &amp; Pengaturan).
                </p>
              )}
              {pinError && (
                <p className="mt-2 text-xs font-medium text-[#9F2D20]">{pinError}</p>
              )}
            </div>

            <button
              type="submit"
              className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-[#1E1916] hover:bg-[#2E2621] text-[#F7F0E8] px-6 py-3.5 text-sm font-medium transition-colors cursor-pointer"
            >
              <KeyRound className="w-4 h-4" />
              <span>Buka Pengaturan Website</span>
            </button>

            <button
              type="button"
              onClick={onNavigateStorefront}
              className="w-full rounded-full bg-white/70 hover:bg-white border border-white text-[#1E1916] px-6 py-3 text-xs font-medium transition-colors cursor-pointer"
            >
              &larr; Kembali Lihat Website Publik
            </button>
          </form>
        </motion.div>
      </div>
    );
  }

  const NAV_MODULES: {
    id: AdminSectionId;
    stepNum: string;
    title: string;
    hint: string;
    badge?: number;
    icon: React.ComponentType<{ className?: string }>;
  }[] = [
    {
      id: 'hero',
      stepNum: '1',
      title: 'Beranda & Keunggulan',
      hint: 'Judul atas, foto manekin & 4 keunggulan',
      icon: Home,
    },
    {
      id: 'about',
      stepNum: '2',
      title: 'Tentang Kami & Angka',
      hint: 'Cerita usaha, foto jahit & angka 500+',
      icon: BookOpen,
    },
    {
      id: 'catalog',
      stepNum: '3',
      title: `Katalog Produk (${catalog.length})`,
      hint: 'PDH, custom baju, harga, foto & warna',
      icon: Layers,
    },
    {
      id: 'process',
      stepNum: '4',
      title: 'Proses 14 Hari & CTA',
      hint: 'Simulasi 2 minggu PDH/Baju & banner bawah',
      icon: Clock,
    },
    {
      id: 'testimonials',
      stepNum: '5',
      title: 'Kualitas & Testimoni',
      hint: 'Standar jahitan & ulasan pelanggan',
      icon: Award,
    },
    {
      id: 'settings',
      stepNum: '6',
      title: 'Kontak, Footer & PIN',
      hint: 'Nomor WhatsApp, alamat & sandi admin',
      icon: Settings,
    },
    {
      id: 'quotes',
      stepNum: '7',
      title: `Kotak Masuk (${quotes.length})`,
      hint: 'Pesanan / tanya harga dari pengunjung',
      badge: newQuotesCount,
      icon: Inbox,
    },
  ];

  // ============================================================================
  // MAIN BEGINNER-FRIENDLY FULL-WEBSITE CMS WORKSPACE
  // ============================================================================
  return (
    <div className="min-h-screen silk-canvas-bg text-[#1E1916] pb-16 relative">
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-[1] silk-grain-overlay"
      />

      {/* Hidden File Upload Inputs */}
      <input
        ref={importInputRef}
        type="file"
        accept="application/json,.json"
        onChange={handleImportFile}
        className="hidden"
      />
      <input
        ref={photoUploadRef}
        type="file"
        accept="image/*"
        onChange={(e) =>
          handleGenericImageUpload(e, (url) =>
            setDraft((prev) => ({ ...prev, image: url }))
          )
        }
        className="hidden"
      />
      <input
        ref={heroPhotoRef}
        type="file"
        accept="image/*"
        onChange={(e) =>
          handleGenericImageUpload(e, (url) =>
            setHeroDraft((prev) => ({ ...prev, heroImage: url }))
          )
        }
        className="hidden"
      />
      <input
        ref={aboutPhotoRef}
        type="file"
        accept="image/*"
        onChange={(e) =>
          handleGenericImageUpload(e, (url) =>
            setAboutDraft((prev) => ({ ...prev, image: url }))
          )
        }
        className="hidden"
      />

      {/* Toast Confirmation */}
      <AnimatePresence>
        {toastMsg && (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 16 }}
            className="fixed bottom-6 right-6 z-50 max-w-md rounded-2xl bg-[#1E1916] text-[#F7F0E8] px-4 py-3.5 shadow-2xl border border-[#D4B492]/40 flex items-center gap-2.5 text-xs sm:text-sm"
          >
            <Check className="w-4 h-4 text-[#8CE071] shrink-0" />
            <span>{toastMsg}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Top Sticky Header */}
      <header className="sticky top-0 z-40 px-4 sm:px-6 lg:px-10 pt-4 pb-3 bg-gradient-to-b from-[#F4EBE1]/95 via-[#F4EBE1]/80 to-transparent backdrop-blur-md">
        <div className="mx-auto max-w-[1400px] rounded-3xl sm:rounded-full glass-panel-strong px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#1E1916] text-[#F7F0E8] shrink-0">
              <SalawasnaLogoMark className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-serif-editorial text-lg sm:text-xl font-medium">
                  Pusat Admin Salawasna
                </span>
                <span className="rounded-full bg-[#EFE3D5] border border-white px-2.5 py-0.5 text-[10.5px] font-semibold text-[#5B493B]">
                  Full Website CMS
                </span>
              </div>
              <p className="text-[11.5px] text-[#6B5C52] hidden md:block">
                Urutan menu di kiri sesuai urutan halaman website dari atas ke bawah
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleExportJson}
              title="Simpan cadangan seluruh isi website ke file komputer"
              className="inline-flex items-center gap-1.5 rounded-full bg-white/85 hover:bg-white border border-white px-3.5 py-2 text-xs font-medium text-[#1E1916] cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Backup Data</span>
            </button>
            <button
              type="button"
              onClick={() => importInputRef.current?.click()}
              title="Muat file cadangan .json"
              className="inline-flex items-center gap-1.5 rounded-full bg-white/85 hover:bg-white border border-white px-3.5 py-2 text-xs font-medium text-[#1E1916] cursor-pointer"
            >
              <Upload className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Pulihkan Data</span>
            </button>
            <button
              type="button"
              onClick={onNavigateStorefront}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#1E1916] hover:bg-[#2E2621] text-[#F7F0E8] px-4 py-2 text-xs font-semibold shadow-sm cursor-pointer"
            >
              <span>Lihat Hasil di Website</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setAdminUnlocked(false)}
              aria-label="Kunci Admin"
              title="Kunci / Logout Admin"
              className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-white/80 hover:bg-white border border-white text-[#594D45] hover:text-[#1E1916] cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Main Layout: Left Step-by-Step Section Guide (3 cols) + Right Form Workspace (9 cols) */}
      <main className="relative z-10 mx-auto max-w-[1400px] px-4 sm:px-6 lg:px-10 pt-5">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* LEFT SIDEBAR: Beginner-Friendly Page Map (Top to Bottom) */}
          <aside className="lg:col-span-3 rounded-[30px] glass-panel-strong p-4 space-y-3 lg:sticky lg:top-24">
            <div className="px-2 pt-1">
              <span className="text-[11px] font-bold uppercase tracking-[0.06em] text-[#7A5E42]">
                Pilih Bagian Website
              </span>
              <p className="text-[11.5px] text-[#6B5C52] mt-0.5">
                Klik bagian yang ingin Anda ubah tulisannya atau fotonya:
              </p>
            </div>

            <nav aria-label="Daftar Bagian Website" className="space-y-1.5">
              {NAV_MODULES.map((mod) => {
                const Icon = mod.icon;
                const active = activeTab === mod.id;
                return (
                  <button
                    key={mod.id}
                    type="button"
                    onClick={() => setActiveTab(mod.id)}
                    className={`w-full text-left rounded-2xl px-3.5 py-3 transition-all flex items-start gap-3 cursor-pointer ${
                      active
                        ? 'bg-[#1E1916] text-[#F7F0E8] shadow-md'
                        : 'bg-white/70 hover:bg-white text-[#1E1916] border border-white'
                    }`}
                  >
                    <div
                      className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-xl text-xs font-bold ${
                        active
                          ? 'bg-[#D4B492] text-[#1E1916]'
                          : 'bg-[#EFE3D5] text-[#3C322B]'
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-1">
                        <span className="text-[13px] font-semibold leading-tight">
                          {mod.stepNum}. {mod.title}
                        </span>
                        {mod.badge ? (
                          <span className="rounded-full bg-[#D4B492] text-[#1E1916] px-1.5 py-0.2 text-[10px] font-bold">
                            {mod.badge}
                          </span>
                        ) : null}
                      </div>
                      <span
                        className={`block text-[11px] mt-0.5 leading-snug ${
                          active ? 'text-[#F7F0E8]/75' : 'text-[#6B5C52]'
                        }`}
                      >
                        {mod.hint}
                      </span>
                    </div>
                  </button>
                );
              })}
            </nav>

            <div className="pt-3 border-t border-[#1E1916]/10 px-2 space-y-2">
              <div className="rounded-2xl bg-white/75 border border-white p-3 text-[11.5px] text-[#574B43] flex items-start gap-2">
                <HelpCircle className="w-4 h-4 text-[#8E6D4B] shrink-0 mt-0.5" />
                <span>
                  <strong>Tips Pemula:</strong> Klik <strong>Lihat Hasil di Website</strong> di
                  kanan atas untuk mengedit langsung sambil melihat halaman depan.
                </span>
              </div>
              <button
                type="button"
                onClick={() => {
                  if (
                    window.confirm(
                      'Kembalikan SELURUH bagian website ke teks & foto awal bawaan Salawasna?'
                    )
                  ) {
                    resetToDefaults();
                    showToast('Seluruh website dikembalikan ke setelan awal.');
                  }
                }}
                className="w-full inline-flex items-center justify-center gap-1.5 rounded-xl py-2 text-xs font-medium text-[#7A5E42] hover:bg-white/60 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset Semua ke Awal</span>
              </button>
            </div>
          </aside>

          {/* RIGHT WORKSPACE (9 cols) */}
          <div className="lg:col-span-9">
            {/* ============================================================== */}
            {/* 1. HERO, KEUNGGULAN & PITA BERJALAN EDITOR                      */}
            {/* ============================================================== */}
            {activeTab === 'hero' && (
              <form
                onSubmit={handleSaveHero}
                className="rounded-[32px] glass-panel-strong p-6 sm:p-8 space-y-6"
              >
                <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#1E1916]/10">
                  <div>
                    <span className="text-xs font-bold text-[#7A5E42]">
                      BAGIAN 1 — PALING ATAS WEBSITE
                    </span>
                    <h2 className="font-serif-editorial text-2xl text-[#1E1916]">
                      Beranda Utama (Hero), 4 Keunggulan &amp; Pita Teks Berjalan
                    </h2>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        if (window.confirm('Kembalikan bagian Beranda ke teks bawaan?')) {
                          resetSectionToDefault('hero');
                          showToast('Bagian Beranda dikembalikan ke bawaan.');
                        }
                      }}
                      className="rounded-full bg-white border border-[#DFCBB5] px-4 py-2 text-xs font-medium cursor-pointer"
                    >
                      Reset Bagian Ini
                    </button>
                    <button
                      type="submit"
                      className="inline-flex items-center gap-2 rounded-full bg-[#1E1916] text-[#F7F0E8] px-6 py-2.5 text-xs sm:text-sm font-semibold shadow-md cursor-pointer"
                    >
                      <Save className="w-4 h-4" />
                      <span>Simpan Beranda</span>
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
                  {/* Hero Image Upload */}
                  <div className="md:col-span-4 space-y-3">
                    <span className="block text-xs font-semibold text-[#3C322B]">
                      Foto Utama Beranda (Manekin Kanan)
                    </span>
                    <div className="rounded-[26px] overflow-hidden border border-white bg-[#EADBC9] h-64">
                      <img
                        src={heroDraft.heroImage}
                        alt="Preview Hero"
                        className="w-full h-full object-cover object-top"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() => heroPhotoRef.current?.click()}
                      className="w-full inline-flex items-center justify-center gap-2 rounded-2xl bg-[#1E1916] text-[#F7F0E8] px-4 py-2.5 text-xs font-medium cursor-pointer"
                    >
                      <ImagePlus className="w-4 h-4" />
                      <span>Ganti Foto dari Komputer</span>
                    </button>
                    <input
                      type="text"
                      aria-label="Label Kecil di Atas Foto Manekin"
                      value={heroDraft.vitrineTag}
                      onChange={(e) =>
                        setHeroDraft((p) => ({ ...p, vitrineTag: e.target.value }))
                      }
                      placeholder="Label atas foto (mis. PASTI JADI 14 HARI)"
                      className="w-full rounded-xl bg-white border border-[#DFCBB5] px-3 py-2 text-xs"
                    />
                  </div>

                  {/* Hero Main Texts */}
                  <div className="md:col-span-8 space-y-4">
                    <div>
                      <label className="block text-xs font-semibold text-[#3C322B] mb-1">
                        Label Kapsul Kecil di Atas Judul
                      </label>
                      <input
                        type="text"
                        value={heroDraft.badge}
                        onChange={(e) =>
                          setHeroDraft((p) => ({ ...p, badge: e.target.value }))
                        }
                        className="w-full rounded-xl bg-white border border-[#DFCBB5] px-3.5 py-2 text-sm"
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-semibold text-[#3C322B] mb-1">
                          Judul Besar Utama (Nama Brand)
                        </label>
                        <input
                          type="text"
                          value={heroDraft.brandTitle}
                          onChange={(e) =>
                            setHeroDraft((p) => ({ ...p, brandTitle: e.target.value }))
                          }
                          className="w-full rounded-xl bg-white border border-[#DFCBB5] px-3.5 py-2 text-sm font-semibold"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-[#3C322B] mb-1">
                          Slogan Baris 1
                        </label>
                        <input
                          type="text"
                          value={heroDraft.headlineLine1}
                          onChange={(e) =>
                            setHeroDraft((p) => ({ ...p, headlineLine1: e.target.value }))
                          }
                          className="w-full rounded-xl bg-white border border-[#DFCBB5] px-3.5 py-2 text-sm"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-semibold text-[#3C322B] mb-1">
                          Slogan Baris 2 (Awal)
                        </label>
                        <input
                          type="text"
                          value={heroDraft.headlineLine2Prefix}
                          onChange={(e) =>
                            setHeroDraft((p) => ({
                              ...p,
                              headlineLine2Prefix: e.target.value,
                            }))
                          }
                          className="w-full rounded-xl bg-white border border-[#DFCBB5] px-3.5 py-2 text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-[#3C322B] mb-1">
                          Kata Miring Penutup (Italic)
                        </label>
                        <input
                          type="text"
                          value={heroDraft.headlineLine2Italic}
                          onChange={(e) =>
                            setHeroDraft((p) => ({
                              ...p,
                              headlineLine2Italic: e.target.value,
                            }))
                          }
                          className="w-full rounded-xl bg-white border border-[#DFCBB5] px-3.5 py-2 text-sm italic"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-[#3C322B] mb-1">
                        Paragraf Penjelasan Singkat di Bawah Judul
                      </label>
                      <textarea
                        rows={3}
                        value={heroDraft.subheadline}
                        onChange={(e) =>
                          setHeroDraft((p) => ({ ...p, subheadline: e.target.value }))
                        }
                        className="w-full resize-none rounded-xl bg-white border border-[#DFCBB5] px-3.5 py-2 text-sm"
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div>
                        <label className="block text-xs font-semibold text-[#3C322B] mb-1">
                          Info Kecil Kiri
                        </label>
                        <input
                          type="text"
                          value={heroDraft.atelierMeta1}
                          onChange={(e) =>
                            setHeroDraft((p) => ({ ...p, atelierMeta1: e.target.value }))
                          }
                          className="w-full rounded-xl bg-white border border-[#DFCBB5] px-3 py-2 text-xs"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-[#3C322B] mb-1">
                          Info Jaminan Tengah
                        </label>
                        <input
                          type="text"
                          value={heroDraft.atelierMeta2}
                          onChange={(e) =>
                            setHeroDraft((p) => ({ ...p, atelierMeta2: e.target.value }))
                          }
                          className="w-full rounded-xl bg-white border border-[#DFCBB5] px-3 py-2 text-xs font-semibold"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-[#3C322B] mb-1">
                          Info MOQ Kanan
                        </label>
                        <input
                          type="text"
                          value={heroDraft.atelierMeta3}
                          onChange={(e) =>
                            setHeroDraft((p) => ({ ...p, atelierMeta3: e.target.value }))
                          }
                          className="w-full rounded-xl bg-white border border-[#DFCBB5] px-3 py-2 text-xs"
                        />
                      </div>
                    </div>
                  </div>
                </div>

                {/* 4 Feature Cards Strip */}
                <div className="rounded-2xl bg-white/75 border border-white p-5 space-y-3">
                  <h3 className="text-sm font-semibold text-[#1E1916]">
                    4 Kotak Keunggulan Utama (Baris Kaca di Bawah Beranda)
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {heroDraft.features.map((feat, idx) => (
                      <div
                        key={feat.id}
                        className="rounded-xl bg-white border border-[#EAE0D5] p-3 space-y-2"
                      >
                        <span className="text-[11px] font-bold text-[#7A5E42]">
                          Kotak Keunggulan #{idx + 1}
                        </span>
                        <input
                          type="text"
                          value={feat.title}
                          onChange={(e) =>
                            setHeroDraft((p) => ({
                              ...p,
                              features: p.features.map((f, i) =>
                                i === idx ? { ...f, title: e.target.value } : f
                              ),
                            }))
                          }
                          placeholder="Judul keunggulan"
                          className="w-full rounded-lg bg-[#FAF6F1] border border-[#DFCBB5] px-3 py-1.5 text-xs font-semibold"
                        />
                        <input
                          type="text"
                          value={feat.subtitle}
                          onChange={(e) =>
                            setHeroDraft((p) => ({
                              ...p,
                              features: p.features.map((f, i) =>
                                i === idx ? { ...f, subtitle: e.target.value } : f
                              ),
                            }))
                          }
                          placeholder="Penjelasan singkat"
                          className="w-full rounded-lg bg-[#FAF6F1] border border-[#DFCBB5] px-3 py-1.5 text-xs"
                        />
                      </div>
                    ))}
                  </div>
                </div>

                {/* Marquee Ribbon Text */}
                <div>
                  <label className="block text-xs font-semibold text-[#3C322B] mb-1">
                    Teks Pita Berjalan / Selvedge (1 baris = 1 kalimat keunggulan)
                  </label>
                  <textarea
                    rows={4}
                    value={marqueeText}
                    onChange={(e) => setMarqueeText(e.target.value)}
                    className="w-full resize-none rounded-xl bg-white border border-[#DFCBB5] px-3.5 py-2.5 text-xs"
                  />
                </div>

                <div className="flex justify-end">
                  <button
                    type="submit"
                    className="inline-flex items-center gap-2 rounded-full bg-[#1E1916] text-[#F7F0E8] px-7 py-3 text-sm font-semibold shadow-md cursor-pointer"
                  >
                    <Save className="w-4 h-4" />
                    <span>Simpan Perubahan Beranda</span>
                  </button>
                </div>
              </form>
            )}

            {/* ============================================================== */}
            {/* 2. TENTANG KAMI & STATISTIK EDITOR                              */}
            {/* ============================================================== */}
            {activeTab === 'about' && (
              <form
                onSubmit={handleSaveAbout}
                className="rounded-[32px] glass-panel-strong p-6 sm:p-8 space-y-6"
              >
                <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#1E1916]/10">
                  <div>
                    <span className="text-xs font-bold text-[#7A5E42]">
                      BAGIAN 2 — PROFIL &amp; KREDIBILITAS
                    </span>
                    <h2 className="font-serif-editorial text-2xl text-[#1E1916]">
                      Tentang Kami, Foto Mesin Jahit &amp; Angka Statistik
                    </h2>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        if (window.confirm('Kembalikan Tentang Kami ke teks bawaan?')) {
                          resetSectionToDefault('about');
                          showToast('Bagian Tentang Kami dikembalikan ke bawaan.');
                        }
                      }}
                      className="rounded-full bg-white border border-[#DFCBB5] px-4 py-2 text-xs font-medium cursor-pointer"
                    >
                      Reset Bagian Ini
                    </button>
                    <button
                      type="submit"
                      className="inline-flex items-center gap-2 rounded-full bg-[#1E1916] text-[#F7F0E8] px-6 py-2.5 text-xs sm:text-sm font-semibold shadow-md cursor-pointer"
                    >
                      <Save className="w-4 h-4" />
                      <span>Simpan Tentang Kami</span>
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
                  <div className="md:col-span-5 space-y-3">
                    <span className="block text-xs font-semibold text-[#3C322B]">
                      Foto Workshop / Mesin Jahit
                    </span>
                    <div className="rounded-[24px] overflow-hidden border border-white bg-[#EADBC9] h-52">
                      <img
                        src={aboutDraft.image}
                        alt="Tentang Salawasna"
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() => aboutPhotoRef.current?.click()}
                      className="w-full inline-flex items-center justify-center gap-2 rounded-2xl bg-[#1E1916] text-[#F7F0E8] px-4 py-2.5 text-xs font-medium cursor-pointer"
                    >
                      <ImagePlus className="w-4 h-4" />
                      <span>Upload Foto Workshop Baru</span>
                    </button>
                    <div className="grid grid-cols-2 gap-2">
                      <input
                        type="text"
                        value={aboutDraft.overlayTitle}
                        onChange={(e) =>
                          setAboutDraft((p) => ({ ...p, overlayTitle: e.target.value }))
                        }
                        placeholder="Sejak 2020"
                        className="rounded-xl bg-white border border-[#DFCBB5] px-3 py-2 text-xs font-semibold"
                      />
                      <input
                        type="text"
                        value={aboutDraft.overlaySubtitle}
                        onChange={(e) =>
                          setAboutDraft((p) => ({
                            ...p,
                            overlaySubtitle: e.target.value,
                          }))
                        }
                        placeholder="Melayani sepenuh hati"
                        className="rounded-xl bg-white border border-[#DFCBB5] px-3 py-2 text-xs"
                      />
                    </div>
                  </div>

                  <div className="md:col-span-7 space-y-4">
                    <div>
                      <label className="block text-xs font-semibold text-[#3C322B] mb-1">
                        Judul Tentang Kami
                      </label>
                      <input
                        type="text"
                        value={aboutDraft.title}
                        onChange={(e) =>
                          setAboutDraft((p) => ({ ...p, title: e.target.value }))
                        }
                        className="w-full rounded-xl bg-white border border-[#DFCBB5] px-3.5 py-2 text-sm font-semibold"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#3C322B] mb-1">
                        Paragraf Cerita &amp; Komitmen Salawasna
                      </label>
                      <textarea
                        rows={4}
                        value={aboutDraft.description}
                        onChange={(e) =>
                          setAboutDraft((p) => ({ ...p, description: e.target.value }))
                        }
                        className="w-full resize-none rounded-xl bg-white border border-[#DFCBB5] px-3.5 py-2 text-sm"
                      />
                    </div>

                    {/* 3 Stats Numbers */}
                    <div className="rounded-2xl bg-white/80 border border-white p-4">
                      <span className="block text-xs font-bold text-[#7A5E42] mb-2.5">
                        3 Angka Kredibilitas (Kolom Kanan Tentang Kami)
                      </span>
                      <div className="grid grid-cols-3 gap-3">
                        <div>
                          <label className="block text-[11px] font-semibold mb-1">
                            Project Selesai (+)
                          </label>
                          <input
                            type="number"
                            value={settingsDraft.stats.projects}
                            onChange={(e) =>
                              setSettingsDraft((p) => ({
                                ...p,
                                stats: {
                                  ...p.stats,
                                  projects: Number(e.target.value) || 0,
                                },
                              }))
                            }
                            className="w-full rounded-xl bg-white border border-[#DFCBB5] px-3 py-2 text-sm font-semibold"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-semibold mb-1">
                            Kepuasan Klien (%)
                          </label>
                          <input
                            type="number"
                            max={100}
                            value={settingsDraft.stats.satisfaction}
                            onChange={(e) =>
                              setSettingsDraft((p) => ({
                                ...p,
                                stats: {
                                  ...p.stats,
                                  satisfaction: Number(e.target.value) || 0,
                                },
                              }))
                            }
                            className="w-full rounded-xl bg-white border border-[#DFCBB5] px-3 py-2 text-sm font-semibold"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-semibold mb-1">
                            Tahun Pengalaman (+)
                          </label>
                          <input
                            type="number"
                            value={settingsDraft.stats.years}
                            onChange={(e) =>
                              setSettingsDraft((p) => ({
                                ...p,
                                stats: {
                                  ...p.stats,
                                  years: Number(e.target.value) || 0,
                                },
                              }))
                            }
                            className="w-full rounded-xl bg-white border border-[#DFCBB5] px-3 py-2 text-sm font-semibold"
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* 3 Expandable Workshop Pillars */}
                <div className="rounded-2xl bg-white/75 border border-white p-5 space-y-3">
                  <h3 className="text-sm font-semibold text-[#1E1916]">
                    3 Poin Detail Saat Pengunjung Klik Tombol &ldquo;Kenal Lebih Dekat&rdquo;
                  </h3>
                  {aboutDraft.pillars.map((pil, idx) => (
                    <div
                      key={idx}
                      className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-center"
                    >
                      <input
                        type="text"
                        value={pil.title}
                        onChange={(e) =>
                          setAboutDraft((p) => ({
                            ...p,
                            pillars: p.pillars.map((item, i) =>
                              i === idx ? { ...item, title: e.target.value } : item
                            ),
                          }))
                        }
                        className="sm:col-span-4 rounded-xl bg-white border border-[#DFCBB5] px-3 py-2 text-xs font-semibold"
                      />
                      <input
                        type="text"
                        value={pil.detail}
                        onChange={(e) =>
                          setAboutDraft((p) => ({
                            ...p,
                            pillars: p.pillars.map((item, i) =>
                              i === idx ? { ...item, detail: e.target.value } : item
                            ),
                          }))
                        }
                        className="sm:col-span-8 rounded-xl bg-white border border-[#DFCBB5] px-3 py-2 text-xs"
                      />
                    </div>
                  ))}
                </div>

                <div className="flex justify-end">
                  <button
                    type="submit"
                    className="inline-flex items-center gap-2 rounded-full bg-[#1E1916] text-[#F7F0E8] px-7 py-3 text-sm font-semibold shadow-md cursor-pointer"
                  >
                    <Save className="w-4 h-4" />
                    <span>Simpan Tentang Kami</span>
                  </button>
                </div>
              </form>
            )}

            {/* ============================================================== */}
            {/* 3. KATALOG PRODUK, HARGA, MOQ, SWATCH & FOTO                    */}
            {/* ============================================================== */}
            {activeTab === 'catalog' && (
              <div className="space-y-5">
                {/* Horizontal Product Picker Bar */}
                <div className="rounded-[28px] glass-panel-strong p-5 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <span className="text-xs font-bold text-[#7A5E42]">
                        BAGIAN 3 — KATALOG LAYANAN &amp; PORTOFOLIO
                      </span>
                      <h2 className="font-serif-editorial text-xl text-[#1E1916]">
                        Pilih Produk untuk Diedit atau Tambah Produk Baru
                      </h2>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        const fresh = createBlankProduct();
                        upsertCatalogItem(fresh);
                        loadItemIntoEditor(fresh);
                        showToast('Produk baru dibuat! Silakan isi detail di bawah.');
                      }}
                      className="inline-flex items-center gap-1.5 rounded-full bg-[#1E1916] text-[#F7F0E8] px-4 py-2 text-xs font-semibold cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Tambah Produk Baru</span>
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-2.5">
                    {catalog.map((item, idx) => {
                      const active = item.id === selectedId;
                      return (
                        <div
                          key={item.id}
                          onClick={() => loadItemIntoEditor(item)}
                          role="button"
                          tabIndex={0}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' || e.key === ' ') {
                              e.preventDefault();
                              loadItemIntoEditor(item);
                            }
                          }}
                          className={`rounded-2xl p-2.5 border transition-all cursor-pointer flex items-center gap-2.5 ${
                            active
                              ? 'bg-white border-[#1E1916] ring-1 ring-[#1E1916] shadow-sm'
                              : 'bg-white/65 border-white hover:bg-white'
                          }`}
                        >
                          <img
                            src={item.image}
                            alt={item.title}
                            className="w-12 h-14 rounded-xl object-cover object-top bg-[#EADBC9] shrink-0"
                          />
                          <div className="min-w-0 flex-1">
                            <span className="text-[10px] font-bold text-[#7A5E42] block">
                              {item.code} · {item.category}
                            </span>
                            <p className="text-xs font-semibold text-[#1E1916] truncate">
                              {item.title}
                            </p>
                            <p className="text-[11px] text-[#574B43]">{item.priceFrom}</p>
                          </div>
                          <div
                            className="flex flex-col gap-0.5"
                            onClick={(e) => e.stopPropagation()}
                          >
                            <button
                              type="button"
                              disabled={idx === 0}
                              onClick={() => moveCatalogItem(item.id, 'up')}
                              aria-label="Geser ke kiri/atas"
                              className="p-1 rounded hover:bg-[#EFE3D5] disabled:opacity-30 cursor-pointer"
                            >
                              <ArrowUp className="w-3 h-3" />
                            </button>
                            <button
                              type="button"
                              disabled={idx === catalog.length - 1}
                              onClick={() => moveCatalogItem(item.id, 'down')}
                              aria-label="Geser ke kanan/bawah"
                              className="p-1 rounded hover:bg-[#EFE3D5] disabled:opacity-30 cursor-pointer"
                            >
                              <ArrowDown className="w-3 h-3" />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Product Detail Editor */}
                <form
                  onSubmit={handleSaveProduct}
                  className="rounded-[32px] glass-panel-strong p-6 sm:p-8 space-y-6"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#1E1916]/10">
                    <h3 className="font-serif-editorial text-2xl text-[#1E1916]">
                      Mengedit: {draft.title}
                    </h3>
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          const dup = duplicateCatalogItem(draft.id);
                          if (dup) {
                            loadItemIntoEditor(dup);
                            showToast('Produk berhasil diduplikat.');
                          }
                        }}
                        className="inline-flex items-center gap-1.5 rounded-full bg-white border border-[#DFCBB5] px-4 py-2 text-xs font-medium cursor-pointer"
                      >
                        <Copy className="w-3.5 h-3.5" />
                        <span>Duplikat</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          if (catalog.length <= 1) {
                            showToast('Minimal harus ada 1 produk di katalog.');
                            return;
                          }
                          if (window.confirm(`Hapus "${draft.title}"?`)) {
                            deleteCatalogItem(draft.id);
                            const next = catalog.find((c) => c.id !== draft.id);
                            if (next) loadItemIntoEditor(next);
                            showToast('Produk dihapus.');
                          }
                        }}
                        className="inline-flex items-center gap-1.5 rounded-full bg-white hover:bg-[#FEECEB] border border-[#E6C5C2] px-4 py-2 text-xs font-medium text-[#9F2D20] cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Hapus</span>
                      </button>
                      <button
                        type="submit"
                        className="inline-flex items-center gap-2 rounded-full bg-[#1E1916] text-[#F7F0E8] px-6 py-2.5 text-xs sm:text-sm font-semibold shadow-md cursor-pointer"
                      >
                        <Save className="w-4 h-4" />
                        <span>Simpan Produk</span>
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
                    <div className="md:col-span-4 space-y-3">
                      <span className="block text-xs font-semibold text-[#3C322B]">
                        Foto Produk
                      </span>
                      <div className="rounded-[24px] overflow-hidden border border-white bg-[#EADBC9] h-60">
                        <img
                          src={draft.image}
                          alt={draft.title}
                          className="w-full h-full object-cover object-top"
                        />
                      </div>
                      <button
                        type="button"
                        onClick={() => photoUploadRef.current?.click()}
                        className="w-full inline-flex items-center justify-center gap-2 rounded-2xl bg-[#1E1916] text-[#F7F0E8] px-4 py-2.5 text-xs font-medium cursor-pointer"
                      >
                        <ImagePlus className="w-4 h-4" />
                        <span>Upload Foto dari Komputer</span>
                      </button>
                      <select
                        aria-label="Pilih foto studio bawaan"
                        value={
                          BUILTIN_STUDIO_IMAGES.some((i) => i.url === draft.image)
                            ? draft.image
                            : ''
                        }
                        onChange={(e) => {
                          if (e.target.value) {
                            setDraft((p) => ({ ...p, image: e.target.value }));
                          }
                        }}
                        className="w-full rounded-xl bg-white border border-[#DFCBB5] px-3 py-2 text-xs"
                      >
                        <option value="">-- Foto Upload Sendiri --</option>
                        {BUILTIN_STUDIO_IMAGES.map((img) => (
                          <option key={img.url} value={img.url}>
                            {img.label}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="md:col-span-8 space-y-4">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <label className="block text-xs font-semibold mb-1">
                            Kode Produk
                          </label>
                          <input
                            type="text"
                            required
                            value={draft.code}
                            onChange={(e) =>
                              setDraft((p) => ({ ...p, code: e.target.value }))
                            }
                            className="w-full rounded-xl bg-white border border-[#DFCBB5] px-3.5 py-2 text-sm"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-semibold mb-1">
                            Tab Kategori
                          </label>
                          <select
                            value={draft.category}
                            onChange={(e) =>
                              setDraft((p) => ({
                                ...p,
                                category: e.target.value as GarmentShowcaseItem['category'],
                              }))
                            }
                            className="w-full rounded-xl bg-white border border-[#DFCBB5] px-3.5 py-2 text-sm"
                          >
                            <option value="Seragam Korporat">Seragam Korporat</option>
                            <option value="Fashion Brand">Fashion Brand</option>
                            <option value="Custom Outfit">Custom Outfit</option>
                          </select>
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs font-semibold mb-1">
                          Nama Produk / Layanan *
                        </label>
                        <input
                          type="text"
                          required
                          value={draft.title}
                          onChange={(e) =>
                            setDraft((p) => ({ ...p, title: e.target.value }))
                          }
                          className="w-full rounded-xl bg-white border border-[#DFCBB5] px-3.5 py-2 text-sm font-semibold"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-semibold mb-1">
                          Subjudul Singkat
                        </label>
                        <input
                          type="text"
                          value={draft.subtitle}
                          onChange={(e) =>
                            setDraft((p) => ({ ...p, subtitle: e.target.value }))
                          }
                          className="w-full rounded-xl bg-white border border-[#DFCBB5] px-3.5 py-2 text-sm"
                        />
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <div>
                          <label className="block text-xs font-semibold mb-1">
                            Harga Mulai *
                          </label>
                          <input
                            type="text"
                            required
                            value={draft.priceFrom}
                            onChange={(e) =>
                              setDraft((p) => ({ ...p, priceFrom: e.target.value }))
                            }
                            className="w-full rounded-xl bg-white border border-[#DFCBB5] px-3 py-2 text-sm font-semibold"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-semibold mb-1">
                            Minimal Pesan (MOQ) *
                          </label>
                          <input
                            type="text"
                            required
                            value={draft.moq}
                            onChange={(e) =>
                              setDraft((p) => ({ ...p, moq: e.target.value }))
                            }
                            className="w-full rounded-xl bg-white border border-[#DFCBB5] px-3 py-2 text-sm"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-semibold mb-1">
                            Lama Pembuatan
                          </label>
                          <input
                            type="text"
                            value={draft.leadTimeDays}
                            onChange={(e) =>
                              setDraft((p) => ({ ...p, leadTimeDays: e.target.value }))
                            }
                            className="w-full rounded-xl bg-white border border-[#DFCBB5] px-3 py-2 text-sm"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs font-semibold mb-1">
                          Penjelasan Detail Produk &amp; Bahan
                        </label>
                        <textarea
                          rows={3}
                          value={draft.description}
                          onChange={(e) =>
                            setDraft((p) => ({ ...p, description: e.target.value }))
                          }
                          className="w-full resize-none rounded-xl bg-white border border-[#DFCBB5] px-3.5 py-2 text-sm"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Swatch Editor */}
                  <div className="rounded-2xl bg-white/80 border border-white p-4 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="flex items-center gap-2 text-xs font-bold text-[#1E1916]">
                        <Palette className="w-4 h-4 text-[#8E6D4B]" />
                        Pilihan Lingkaran Warna Kain (Swatch)
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          setDraft((p) => ({
                            ...p,
                            swatches: [
                              ...p.swatches,
                              {
                                name: 'Warna Baru',
                                color: '#C9B399',
                                finish: 'Nagata Drill',
                              },
                            ],
                          }))
                        }
                        className="rounded-full bg-[#EFE3D5] px-3 py-1 text-xs font-semibold cursor-pointer"
                      >
                        + Tambah Warna
                      </button>
                    </div>
                    {draft.swatches.map((sw: FabricSwatch, idx: number) => (
                      <div
                        key={idx}
                        className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center bg-white rounded-xl p-2 border border-[#EAE0D5]"
                      >
                        <div className="sm:col-span-2 flex items-center gap-2">
                          <input
                            type="color"
                            value={sw.color}
                            onChange={(e) =>
                              setDraft((p) => ({
                                ...p,
                                swatches: p.swatches.map((s, i) =>
                                  i === idx ? { ...s, color: e.target.value } : s
                                ),
                              }))
                            }
                            className="w-8 h-8 rounded cursor-pointer"
                          />
                          <span className="text-[11px] font-mono">{sw.color}</span>
                        </div>
                        <input
                          type="text"
                          value={sw.name}
                          onChange={(e) =>
                            setDraft((p) => ({
                              ...p,
                              swatches: p.swatches.map((s, i) =>
                                i === idx ? { ...s, name: e.target.value } : s
                              ),
                            }))
                          }
                          placeholder="Nama warna"
                          className="sm:col-span-5 rounded-lg bg-[#FAF6F1] border border-[#DFCBB5] px-3 py-1.5 text-xs"
                        />
                        <input
                          type="text"
                          value={sw.finish}
                          onChange={(e) =>
                            setDraft((p) => ({
                              ...p,
                              swatches: p.swatches.map((s, i) =>
                                i === idx ? { ...s, finish: e.target.value } : s
                              ),
                            }))
                          }
                          placeholder="Jenis kain"
                          className="sm:col-span-4 rounded-lg bg-[#FAF6F1] border border-[#DFCBB5] px-3 py-1.5 text-xs"
                        />
                        <div className="sm:col-span-1 flex justify-end">
                          <button
                            type="button"
                            disabled={draft.swatches.length <= 1}
                            onClick={() =>
                              setDraft((p) => ({
                                ...p,
                                swatches: p.swatches.filter((_, i) => i !== idx),
                              }))
                            }
                            className="p-1.5 text-[#9F2D20] disabled:opacity-30 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold mb-1">
                        Pilihan Ukuran (pisahkan koma)
                      </label>
                      <input
                        type="text"
                        value={sizesInput}
                        onChange={(e) => setSizesInput(e.target.value)}
                        className="w-full rounded-xl bg-white border border-[#DFCBB5] px-3.5 py-2 text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold mb-1">
                        Daftar Bahan Kain (pisahkan koma)
                      </label>
                      <input
                        type="text"
                        value={fabricsInput}
                        onChange={(e) => setFabricsInput(e.target.value)}
                        className="w-full rounded-xl bg-white border border-[#DFCBB5] px-3.5 py-2 text-xs"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold mb-1">
                        Keunggulan QC (1 baris = 1 poin)
                      </label>
                      <textarea
                        rows={3}
                        value={highlightsInput}
                        onChange={(e) => setHighlightsInput(e.target.value)}
                        className="w-full resize-none rounded-xl bg-white border border-[#DFCBB5] px-3.5 py-2 text-xs"
                      />
                    </div>
                    <div className="space-y-2.5">
                      <div>
                        <label className="block text-xs font-semibold mb-1">
                          Nama Penanggung Jawab Produksi
                        </label>
                        <input
                          type="text"
                          value={draft.specialist.name}
                          onChange={(e) =>
                            setDraft((p) => ({
                              ...p,
                              specialist: { ...p.specialist, name: e.target.value },
                            }))
                          }
                          className="w-full rounded-xl bg-white border border-[#DFCBB5] px-3.5 py-1.5 text-xs"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold mb-1">
                          Skema Pembayaran
                        </label>
                        <input
                          type="text"
                          value={draft.paymentTerms.scheme}
                          onChange={(e) =>
                            setDraft((p) => ({
                              ...p,
                              paymentTerms: {
                                ...p.paymentTerms,
                                scheme: e.target.value,
                              },
                            }))
                          }
                          className="w-full rounded-xl bg-white border border-[#DFCBB5] px-3.5 py-1.5 text-xs"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="flex justify-end">
                    <button
                      type="submit"
                      className="inline-flex items-center gap-2 rounded-full bg-[#1E1916] text-[#F7F0E8] px-7 py-3 text-sm font-semibold shadow-md cursor-pointer"
                    >
                      <Save className="w-4 h-4" />
                      <span>Simpan Perubahan Produk</span>
                    </button>
                  </div>
                </form>
              </div>
            )}

            {/* ============================================================== */}
            {/* 4. PROSES INTERAKTIF 14 HARI (CUSTOM PDH, BAJU, DLL.) & CTA     */}
            {/* ============================================================== */}
            {activeTab === 'process' && (
              <form
                onSubmit={handleSaveProcess}
                className="rounded-[32px] glass-panel-strong p-6 sm:p-8 space-y-6"
              >
                <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#1E1916]/10">
                  <div>
                    <span className="text-xs font-bold text-[#7A5E42]">
                      BAGIAN 4 — SIMULASI PROSES PASTI JADI 2 MINGGU
                    </span>
                    <h2 className="font-serif-editorial text-2xl text-[#1E1916]">
                      Alur Pembuatan 14 Hari (Custom PDH, Custom Baju, dll.) &amp; Banner CTA
                    </h2>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        if (window.confirm('Kembalikan Alur Proses 14 Hari ke bawaan?')) {
                          resetSectionToDefault('process');
                          showToast('Alur Proses 14 Hari dikembalikan ke bawaan.');
                        }
                      }}
                      className="rounded-full bg-white border border-[#DFCBB5] px-4 py-2 text-xs font-medium cursor-pointer"
                    >
                      Reset Bagian Ini
                    </button>
                    <button
                      type="submit"
                      className="inline-flex items-center gap-2 rounded-full bg-[#1E1916] text-[#F7F0E8] px-6 py-2.5 text-xs sm:text-sm font-semibold shadow-md cursor-pointer"
                    >
                      <Save className="w-4 h-4" />
                      <span>Simpan Alur Proses</span>
                    </button>
                  </div>
                </div>

                {/* Header & Guarantee Days */}
                <div className="grid grid-cols-1 sm:grid-cols-12 gap-4">
                  <div className="sm:col-span-8">
                    <label className="block text-xs font-semibold mb-1">
                      Judul Utama Bagian Proses
                    </label>
                    <input
                      type="text"
                      value={processDraft.title}
                      onChange={(e) =>
                        setProcessDraft((p) => ({ ...p, title: e.target.value }))
                      }
                      className="w-full rounded-xl bg-white border border-[#DFCBB5] px-3.5 py-2 text-sm font-semibold"
                    />
                  </div>
                  <div className="sm:col-span-4">
                    <label className="block text-xs font-semibold mb-1">
                      Jaminan Selesai (Jumlah Hari)
                    </label>
                    <input
                      type="number"
                      min={3}
                      max={60}
                      value={processDraft.guaranteedDays}
                      onChange={(e) =>
                        setProcessDraft((p) => ({
                          ...p,
                          guaranteedDays: Number(e.target.value) || 14,
                        }))
                      }
                      className="w-full rounded-xl bg-white border border-[#DFCBB5] px-3.5 py-2 text-sm font-bold"
                    />
                  </div>
                  <div className="sm:col-span-12">
                    <label className="block text-xs font-semibold mb-1">
                      Subjudul Penjelasan Simulasi
                    </label>
                    <textarea
                      rows={2}
                      value={processDraft.subtitle}
                      onChange={(e) =>
                        setProcessDraft((p) => ({ ...p, subtitle: e.target.value }))
                      }
                      className="w-full resize-none rounded-xl bg-white border border-[#DFCBB5] px-3.5 py-2 text-sm"
                    />
                  </div>
                </div>

                {/* 4 Step Cards (01 - 04) */}
                <div className="rounded-2xl bg-white/80 border border-white p-5 space-y-3">
                  <h3 className="text-sm font-semibold text-[#1E1916]">
                    4 Kartu Tahapan Waktu (01 s/d 04)
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                    {processDraft.steps.map((st, idx) => (
                      <div
                        key={st.number}
                        className="rounded-xl bg-white border border-[#EAE0D5] p-3.5 space-y-2"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-serif-editorial text-lg font-bold">
                            Tahap {st.number}
                          </span>
                          <input
                            type="text"
                            value={st.duration}
                            onChange={(e) =>
                              setProcessDraft((p) => ({
                                ...p,
                                steps: p.steps.map((s, i) =>
                                  i === idx ? { ...s, duration: e.target.value } : s
                                ),
                              }))
                            }
                            placeholder="Hari 1–2"
                            className="w-28 rounded-lg bg-[#FAF6F1] border border-[#DFCBB5] px-2.5 py-1 text-xs font-semibold text-right"
                          />
                        </div>
                        <input
                          type="text"
                          value={st.title}
                          onChange={(e) =>
                            setProcessDraft((p) => ({
                              ...p,
                              steps: p.steps.map((s, i) =>
                                i === idx ? { ...s, title: e.target.value } : s
                              ),
                            }))
                          }
                          placeholder="Judul tahap"
                          className="w-full rounded-lg bg-[#FAF6F1] border border-[#DFCBB5] px-3 py-1.5 text-xs font-semibold"
                        />
                        <input
                          type="text"
                          value={st.deliverable}
                          onChange={(e) =>
                            setProcessDraft((p) => ({
                              ...p,
                              steps: p.steps.map((s, i) =>
                                i === idx ? { ...s, deliverable: e.target.value } : s
                              ),
                            }))
                          }
                          placeholder="Hasil tahap ini"
                          className="w-full rounded-lg bg-[#FAF6F1] border border-[#DFCBB5] px-3 py-1.5 text-xs"
                        />
                      </div>
                    ))}
                  </div>
                </div>

                {/* Interactive Garment Presets (Custom PDH, Custom Baju, Jaket, Blazer) */}
                <div className="rounded-2xl bg-white/80 border border-white p-5 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h3 className="text-sm font-semibold text-[#1E1916]">
                        Tombol Pilihan Jenis Baju Interaktif (Custom PDH, Custom Baju, dll.)
                      </h3>
                      <p className="text-xs text-[#6B5C52]">
                        Klik salah satu tombol di bawah untuk mengedit detail proses pembuatan baju
                        tersebut:
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {processDraft.garmentPresets.map((preset, idx) => (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() => setActivePresetEditorIdx(idx)}
                        className={`rounded-full px-4 py-2 text-xs font-semibold cursor-pointer ${
                          activePresetEditorIdx === idx
                            ? 'bg-[#1E1916] text-[#F7F0E8]'
                            : 'bg-white border border-[#DFCBB5] text-[#1E1916]'
                        }`}
                      >
                        {preset.label}
                      </button>
                    ))}
                  </div>

                  {processDraft.garmentPresets[activePresetEditorIdx] && (
                    <div className="rounded-xl bg-white border border-[#EAE0D5] p-4 space-y-3">
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <div>
                          <label className="block text-[11px] font-semibold mb-1">
                            Nama Tombol Pakaian
                          </label>
                          <input
                            type="text"
                            value={processDraft.garmentPresets[activePresetEditorIdx].label}
                            onChange={(e) =>
                              setProcessDraft((p) => ({
                                ...p,
                                garmentPresets: p.garmentPresets.map((pr, i) =>
                                  i === activePresetEditorIdx
                                    ? { ...pr, label: e.target.value }
                                    : pr
                                ),
                              }))
                            }
                            className="w-full rounded-lg bg-[#FAF6F1] border border-[#DFCBB5] px-3 py-1.5 text-xs font-semibold"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-semibold mb-1">
                            Rekomendasi Kain Utama
                          </label>
                          <input
                            type="text"
                            value={
                              processDraft.garmentPresets[activePresetEditorIdx]
                                .recommendedFabric
                            }
                            onChange={(e) =>
                              setProcessDraft((p) => ({
                                ...p,
                                garmentPresets: p.garmentPresets.map((pr, i) =>
                                  i === activePresetEditorIdx
                                    ? { ...pr, recommendedFabric: e.target.value }
                                    : pr
                                ),
                              }))
                            }
                            className="w-full rounded-lg bg-[#FAF6F1] border border-[#DFCBB5] px-3 py-1.5 text-xs"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-semibold mb-1">
                            Info Minimal Order
                          </label>
                          <input
                            type="text"
                            value={
                              processDraft.garmentPresets[activePresetEditorIdx].minOrder
                            }
                            onChange={(e) =>
                              setProcessDraft((p) => ({
                                ...p,
                                garmentPresets: p.garmentPresets.map((pr, i) =>
                                  i === activePresetEditorIdx
                                    ? { ...pr, minOrder: e.target.value }
                                    : pr
                                ),
                              }))
                            }
                            className="w-full rounded-lg bg-[#FAF6F1] border border-[#DFCBB5] px-3 py-1.5 text-xs"
                          />
                        </div>
                      </div>

                      <div className="space-y-2 pt-1">
                        <span className="block text-[11px] font-bold text-[#7A5E42]">
                          Penjelasan Pengerjaan di Tiap Tahap untuk{' '}
                          {processDraft.garmentPresets[activePresetEditorIdx].label}:
                        </span>
                        {[0, 1, 2, 3].map((stageIdx) => (
                          <div key={stageIdx}>
                            <label className="block text-[11px] font-medium text-[#574B43] mb-0.5">
                              Tahap 0{stageIdx + 1} ({processDraft.steps[stageIdx]?.duration}):
                            </label>
                            <input
                              type="text"
                              value={
                                processDraft.garmentPresets[activePresetEditorIdx]
                                  .stageActions[stageIdx]
                              }
                              onChange={(e) =>
                                setProcessDraft((p) => ({
                                  ...p,
                                  garmentPresets: p.garmentPresets.map((pr, i) => {
                                    if (i !== activePresetEditorIdx) return pr;
                                    const nextActions: [string, string, string, string] = [
                                      ...pr.stageActions,
                                    ];
                                    nextActions[stageIdx] = e.target.value;
                                    return { ...pr, stageActions: nextActions };
                                  }),
                                }))
                              }
                              className="w-full rounded-lg bg-[#FAF6F1] border border-[#DFCBB5] px-3 py-1.5 text-xs"
                            />
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {/* Bottom CTA Banner */}
                <div className="rounded-2xl bg-white/80 border border-white p-5 space-y-3">
                  <h3 className="text-sm font-semibold text-[#1E1916]">
                    Banner Ajakan Order di Bawah Proses (CTA)
                  </h3>
                  <input
                    type="text"
                    value={processDraft.ctaTitle}
                    onChange={(e) =>
                      setProcessDraft((p) => ({ ...p, ctaTitle: e.target.value }))
                    }
                    placeholder="Judul besar ajakan order"
                    className="w-full rounded-xl bg-white border border-[#DFCBB5] px-3.5 py-2 text-sm font-semibold"
                  />
                  <textarea
                    rows={2}
                    value={processDraft.ctaSubtitle}
                    onChange={(e) =>
                      setProcessDraft((p) => ({ ...p, ctaSubtitle: e.target.value }))
                    }
                    className="w-full resize-none rounded-xl bg-white border border-[#DFCBB5] px-3.5 py-2 text-xs"
                  />
                </div>

                <div className="flex justify-end">
                  <button
                    type="submit"
                    className="inline-flex items-center gap-2 rounded-full bg-[#1E1916] text-[#F7F0E8] px-7 py-3 text-sm font-semibold shadow-md cursor-pointer"
                  >
                    <Save className="w-4 h-4" />
                    <span>Simpan Alur 14 Hari &amp; CTA</span>
                  </button>
                </div>
              </form>
            )}

            {/* ============================================================== */}
            {/* 5. STANDAR KUALITAS & TESTIMONI PELANGGAN                       */}
            {/* ============================================================== */}
            {activeTab === 'testimonials' && (
              <form
                onSubmit={handleSaveTestimonials}
                className="rounded-[32px] glass-panel-strong p-6 sm:p-8 space-y-6"
              >
                <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#1E1916]/10">
                  <div>
                    <span className="text-xs font-bold text-[#7A5E42]">
                      BAGIAN 5 — BUKTI KUALITAS &amp; ULASAN PELANGGAN
                    </span>
                    <h2 className="font-serif-editorial text-2xl text-[#1E1916]">
                      Standar Jahitan &amp; Testimoni Klien Terverifikasi
                    </h2>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        if (window.confirm('Kembalikan Testimoni ke bawaan?')) {
                          resetSectionToDefault('testimonials');
                          showToast('Bagian Testimoni dikembalikan ke bawaan.');
                        }
                      }}
                      className="rounded-full bg-white border border-[#DFCBB5] px-4 py-2 text-xs font-medium cursor-pointer"
                    >
                      Reset Bagian Ini
                    </button>
                    <button
                      type="submit"
                      className="inline-flex items-center gap-2 rounded-full bg-[#1E1916] text-[#F7F0E8] px-6 py-2.5 text-xs sm:text-sm font-semibold shadow-md cursor-pointer"
                    >
                      <Save className="w-4 h-4" />
                      <span>Simpan Testimoni</span>
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className="block text-xs font-semibold mb-1">Judul Section</label>
                    <input
                      type="text"
                      value={testimonialsDraft.title}
                      onChange={(e) =>
                        setTestimonialsDraft((p) => ({ ...p, title: e.target.value }))
                      }
                      className="w-full rounded-xl bg-white border border-[#DFCBB5] px-3.5 py-2 text-sm font-semibold"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold mb-1">
                      Label Garansi Bawah Kartu
                    </label>
                    <input
                      type="text"
                      value={testimonialsDraft.guaranteeNote}
                      onChange={(e) =>
                        setTestimonialsDraft((p) => ({
                          ...p,
                          guaranteeNote: e.target.value,
                        }))
                      }
                      className="w-full rounded-xl bg-white border border-[#DFCBB5] px-3.5 py-2 text-sm"
                    />
                  </div>
                </div>

                {/* Client Testimonials List */}
                <div className="rounded-2xl bg-white/80 border border-white p-5 space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-semibold text-[#1E1916]">
                      Daftar Kartu Testimoni Pelanggan
                    </h3>
                    <button
                      type="button"
                      onClick={() =>
                        setTestimonialsDraft((p) => ({
                          ...p,
                          voices: [
                            ...p.voices,
                            {
                              id: `voice-${Date.now()}`,
                              author: 'Nama Pelanggan Baru',
                              role: 'Instansi / Komunitas / Kota',
                              orderTag: '100 Pcs Custom PDH',
                              quote:
                                'Tuliskan pengalaman positif pelanggan mengenai hasil jahitan dan ketepatan waktu 2 minggu Salawasna.',
                            },
                          ],
                        }))
                      }
                      className="inline-flex items-center gap-1 rounded-full bg-[#1E1916] text-[#F7F0E8] px-3.5 py-1.5 text-xs font-semibold cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Tambah Testimoni</span>
                    </button>
                  </div>

                  {testimonialsDraft.voices.map((v, idx) => (
                    <div
                      key={v.id}
                      className="rounded-xl bg-white border border-[#EAE0D5] p-4 space-y-2.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-bold text-[#7A5E42]">
                          Testimoni #{idx + 1}
                        </span>
                        <button
                          type="button"
                          disabled={testimonialsDraft.voices.length <= 1}
                          onClick={() =>
                            setTestimonialsDraft((p) => ({
                              ...p,
                              voices: p.voices.filter((_, i) => i !== idx),
                            }))
                          }
                          className="text-xs text-[#9F2D20] hover:underline disabled:opacity-30 cursor-pointer"
                        >
                          Hapus Testimoni
                        </button>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                        <input
                          type="text"
                          value={v.author}
                          onChange={(e) =>
                            setTestimonialsDraft((p) => ({
                              ...p,
                              voices: p.voices.map((item, i) =>
                                i === idx ? { ...item, author: e.target.value } : item
                              ),
                            }))
                          }
                          placeholder="Nama klien"
                          className="rounded-lg bg-[#FAF6F1] border border-[#DFCBB5] px-3 py-1.5 text-xs font-semibold"
                        />
                        <input
                          type="text"
                          value={v.role}
                          onChange={(e) =>
                            setTestimonialsDraft((p) => ({
                              ...p,
                              voices: p.voices.map((item, i) =>
                                i === idx ? { ...item, role: e.target.value } : item
                              ),
                            }))
                          }
                          placeholder="Jabatan / Instansi"
                          className="rounded-lg bg-[#FAF6F1] border border-[#DFCBB5] px-3 py-1.5 text-xs"
                        />
                        <input
                          type="text"
                          value={v.orderTag}
                          onChange={(e) =>
                            setTestimonialsDraft((p) => ({
                              ...p,
                              voices: p.voices.map((item, i) =>
                                i === idx ? { ...item, orderTag: e.target.value } : item
                              ),
                            }))
                          }
                          placeholder="Pesanan (mis. 145 Pcs PDH)"
                          className="rounded-lg bg-[#FAF6F1] border border-[#DFCBB5] px-3 py-1.5 text-xs font-medium"
                        />
                      </div>
                      <textarea
                        rows={2}
                        value={v.quote}
                        onChange={(e) =>
                          setTestimonialsDraft((p) => ({
                            ...p,
                            voices: p.voices.map((item, i) =>
                              i === idx ? { ...item, quote: e.target.value } : item
                            ),
                          }))
                        }
                        className="w-full resize-none rounded-lg bg-[#FAF6F1] border border-[#DFCBB5] px-3 py-1.5 text-xs"
                      />
                    </div>
                  ))}
                </div>

                {/* 3 Anatomy Tabs */}
                <div className="rounded-2xl bg-white/80 border border-white p-5 space-y-3">
                  <h3 className="text-sm font-semibold text-[#1E1916]">
                    3 Tab Standar Kualitas Jahitan (Kartu Kiri)
                  </h3>
                  {testimonialsDraft.anatomySpecs.map((sp, idx) => (
                    <div
                      key={sp.id}
                      className="rounded-xl bg-white border border-[#EAE0D5] p-3.5 space-y-2"
                    >
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                        <input
                          type="text"
                          value={sp.badge}
                          onChange={(e) =>
                            setTestimonialsDraft((p) => ({
                              ...p,
                              anatomySpecs: p.anatomySpecs.map((item, i) =>
                                i === idx ? { ...item, badge: e.target.value } : item
                              ),
                            }))
                          }
                          placeholder="Nama Tab"
                          className="rounded-lg bg-[#FAF6F1] border border-[#DFCBB5] px-3 py-1.5 text-xs font-semibold"
                        />
                        <input
                          type="text"
                          value={sp.title}
                          onChange={(e) =>
                            setTestimonialsDraft((p) => ({
                              ...p,
                              anatomySpecs: p.anatomySpecs.map((item, i) =>
                                i === idx ? { ...item, title: e.target.value } : item
                              ),
                            }))
                          }
                          placeholder="Judul standar"
                          className="sm:col-span-2 rounded-lg bg-[#FAF6F1] border border-[#DFCBB5] px-3 py-1.5 text-xs font-semibold"
                        />
                      </div>
                      <textarea
                        rows={2}
                        value={sp.description}
                        onChange={(e) =>
                          setTestimonialsDraft((p) => ({
                            ...p,
                            anatomySpecs: p.anatomySpecs.map((item, i) =>
                              i === idx ? { ...item, description: e.target.value } : item
                            ),
                          }))
                        }
                        className="w-full resize-none rounded-lg bg-[#FAF6F1] border border-[#DFCBB5] px-3 py-1.5 text-xs"
                      />
                    </div>
                  ))}
                </div>

                <div className="flex justify-end">
                  <button
                    type="submit"
                    className="inline-flex items-center gap-2 rounded-full bg-[#1E1916] text-[#F7F0E8] px-7 py-3 text-sm font-semibold shadow-md cursor-pointer"
                  >
                    <Save className="w-4 h-4" />
                    <span>Simpan Kualitas &amp; Testimoni</span>
                  </button>
                </div>
              </form>
            )}

            {/* ============================================================== */}
            {/* 6. KONTAK WHATSAPP, FOOTER & SANDI ADMIN                        */}
            {/* ============================================================== */}
            {activeTab === 'settings' && (
              <form
                onSubmit={handleSaveSettings}
                className="rounded-[32px] glass-panel-strong p-6 sm:p-8 space-y-6"
              >
                <div className="border-b border-[#1E1916]/10 pb-4 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <span className="text-xs font-bold text-[#7A5E42]">
                      BAGIAN 6 — KONTAK ORDER &amp; FOOTER BAWAH
                    </span>
                    <h2 className="font-serif-editorial text-2xl text-[#1E1916]">
                      Nomor WhatsApp, Alamat Workshop, Sosmed &amp; Sandi Admin
                    </h2>
                  </div>
                  <button
                    type="submit"
                    className="inline-flex items-center gap-2 rounded-full bg-[#1E1916] text-[#F7F0E8] px-6 py-2.5 text-xs sm:text-sm font-semibold shadow-md cursor-pointer"
                  >
                    <Save className="w-4 h-4" />
                    <span>Simpan Kontak</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold mb-1">
                      Nomor WhatsApp Tujuan Order (awali 628...) *
                    </label>
                    <input
                      type="text"
                      required
                      value={settingsDraft.whatsappNumber}
                      onChange={(e) =>
                        setSettingsDraft((p) => ({
                          ...p,
                          whatsappNumber: e.target.value,
                        }))
                      }
                      placeholder="6281223456789"
                      className="w-full rounded-xl bg-white border border-[#DFCBB5] px-3.5 py-2.5 text-sm font-semibold"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold mb-1">
                      Tampilan Nomor Telepon di Footer
                    </label>
                    <input
                      type="text"
                      value={settingsDraft.phoneDisplay}
                      onChange={(e) =>
                        setSettingsDraft((p) => ({ ...p, phoneDisplay: e.target.value }))
                      }
                      className="w-full rounded-xl bg-white border border-[#DFCBB5] px-3.5 py-2.5 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold mb-1">Email Resmi</label>
                    <input
                      type="email"
                      value={settingsDraft.email}
                      onChange={(e) =>
                        setSettingsDraft((p) => ({ ...p, email: e.target.value }))
                      }
                      className="w-full rounded-xl bg-white border border-[#DFCBB5] px-3.5 py-2.5 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold mb-1">
                      Jam Buka Workshop
                    </label>
                    <input
                      type="text"
                      value={settingsDraft.operationalHours}
                      onChange={(e) =>
                        setSettingsDraft((p) => ({
                          ...p,
                          operationalHours: e.target.value,
                        }))
                      }
                      className="w-full rounded-xl bg-white border border-[#DFCBB5] px-3.5 py-2.5 text-sm"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold mb-1">
                    Alamat Lengkap Workshop
                  </label>
                  <textarea
                    rows={2}
                    value={settingsDraft.address}
                    onChange={(e) =>
                      setSettingsDraft((p) => ({ ...p, address: e.target.value }))
                    }
                    className="w-full resize-none rounded-xl bg-white border border-[#DFCBB5] px-3.5 py-2 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold mb-1">
                    Deskripsi Singkat Brand di Footer
                  </label>
                  <textarea
                    rows={2}
                    value={settingsDraft.footerDescription}
                    onChange={(e) =>
                      setSettingsDraft((p) => ({
                        ...p,
                        footerDescription: e.target.value,
                      }))
                    }
                    className="w-full resize-none rounded-xl bg-white border border-[#DFCBB5] px-3.5 py-2 text-sm"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold mb-1">
                      Link Instagram
                    </label>
                    <input
                      type="url"
                      value={settingsDraft.instagramUrl}
                      onChange={(e) =>
                        setSettingsDraft((p) => ({ ...p, instagramUrl: e.target.value }))
                      }
                      className="w-full rounded-xl bg-white border border-[#DFCBB5] px-3.5 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold mb-1">
                      Kata Sandi / PIN Masuk Admin *
                    </label>
                    <input
                      type="text"
                      required
                      value={settingsDraft.adminPin}
                      onChange={(e) =>
                        setSettingsDraft((p) => ({ ...p, adminPin: e.target.value }))
                      }
                      className="w-full rounded-xl bg-white border border-[#DFCBB5] px-3.5 py-2 text-sm font-mono"
                    />
                  </div>
                </div>

                <div className="flex justify-end">
                  <button
                    type="submit"
                    className="inline-flex items-center gap-2 rounded-full bg-[#1E1916] text-[#F7F0E8] px-7 py-3 text-sm font-semibold shadow-md cursor-pointer"
                  >
                    <Save className="w-4 h-4" />
                    <span>Simpan Kontak &amp; Pengaturan</span>
                  </button>
                </div>
              </form>
            )}

            {/* ============================================================== */}
            {/* 7. KOTAK MASUK PENAWARAN (QUOTE INBOX)                          */}
            {/* ============================================================== */}
            {activeTab === 'quotes' && (
              <div className="rounded-[32px] glass-panel-strong p-6 sm:p-8 space-y-5">
                <div>
                  <span className="text-xs font-bold text-[#7A5E42]">
                    BAGIAN 7 — PESANAN &amp; TANYA HARGA DARI PENGUNJUNG
                  </span>
                  <h2 className="font-serif-editorial text-2xl text-[#1E1916]">
                    Kotak Masuk Permintaan Penawaran
                  </h2>
                </div>

                {quotes.length === 0 ? (
                  <div className="py-14 text-center text-sm text-[#6B5C52]">
                    Belum ada permintaan penawaran yang masuk.
                  </div>
                ) : (
                  <div className="space-y-3">
                    {quotes.map((lead) => {
                      const cleanDigits = lead.contact.replace(/[^0-9]/g, '');
                      const waReplyNumber = cleanDigits.startsWith('0')
                        ? `62${cleanDigits.slice(1)}`
                        : cleanDigits;
                      const waHref = waReplyNumber
                        ? `https://wa.me/${waReplyNumber}?text=${encodeURIComponent(
                            `Halo ${lead.name}, terima kasih telah menghubungi Salawasna mengenai kebutuhan ${lead.category} (${lead.quantity}) dengan jaminan Pasti Jadi 14 Hari. Berikut estimasi dari tim kami:`
                          )}`
                        : undefined;

                      return (
                        <div
                          key={lead.id}
                          className="rounded-2xl bg-white/85 border border-white p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4"
                        >
                          <div className="flex items-start gap-3.5 max-w-xl">
                            {lead.customDesign?.thumbnailDataUrl && (
                              <img
                                src={lead.customDesign.thumbnailDataUrl}
                                alt={lead.customDesign.modelName}
                                className="w-16 h-20 rounded-xl object-contain bg-[#F3E9DF] border border-[#E5D5C4] shrink-0"
                              />
                            )}
                            <div className="space-y-1 min-w-0">
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="text-sm font-semibold text-[#1E1916]">
                                  {lead.name}
                                </span>
                                {lead.company && (
                                  <span className="text-xs text-[#6B5C52]">
                                    · {lead.company}
                                  </span>
                                )}
                                <span className="rounded-full bg-[#EFE3D5] px-2.5 py-0.5 text-[11px] font-semibold text-[#3C322B]">
                                  {lead.category} · {lead.quantity}
                                </span>
                                {lead.customDesign && (
                                  <span className="rounded-full bg-[#1E1916] text-[#F7F0E8] px-2.5 py-0.5 text-[10.5px] font-semibold">
                                    Custom Studio
                                  </span>
                                )}
                              </div>
                              <p className="text-xs text-[#574B43]">
                                Kontak: <strong>{lead.contact}</strong> ·{' '}
                                {new Date(lead.createdAt).toLocaleString('id-ID')}
                              </p>
                              {lead.customDesign && (
                                <p className="text-[11px] text-[#5B493B] font-medium">
                                  {lead.customDesign.modelName} · {lead.customDesign.fabricName} · Est. Rp{' '}
                                  {lead.customDesign.estimatedTotalPrice.toLocaleString('id-ID')}
                                </p>
                              )}
                              <p className="text-xs text-[#3C322B] bg-[#FAF6F1] rounded-xl p-2.5 border border-[#EAE0D5] mt-1 whitespace-pre-line">
                                {lead.notes || 'Tidak ada catatan tambahan.'}
                              </p>
                            </div>
                          </div>

                          <div className="flex flex-wrap items-center gap-2 shrink-0">
                            <select
                              aria-label="Status Penawaran"
                              value={lead.status}
                              onChange={(e) =>
                                updateQuoteStatus(
                                  lead.id,
                                  e.target.value as QuoteLeadItem['status']
                                )
                              }
                              className="rounded-full bg-white border border-[#DFCBB5] px-3.5 py-2 text-xs font-semibold cursor-pointer"
                            >
                              <option value="Baru">Status: Baru</option>
                              <option value="Dihubungi">Status: Dihubungi</option>
                              <option value="Sampling">Status: Produksi 14 Hari</option>
                              <option value="Selesai">Status: Selesai</option>
                            </select>

                            {waHref && (
                              <a
                                href={waHref}
                                target="_blank"
                                rel="noreferrer"
                                className="inline-flex items-center gap-1.5 rounded-full bg-[#1E1916] text-[#F7F0E8] px-4 py-2 text-xs font-medium cursor-pointer"
                              >
                                <MessageCircle className="w-3.5 h-3.5" />
                                <span>Balas WA</span>
                              </a>
                            )}

                            <button
                              type="button"
                              onClick={() => deleteQuoteLead(lead.id)}
                              aria-label="Hapus penawaran"
                              className="p-2 rounded-full bg-white hover:bg-[#FEECEB] border border-[#E6C5C2] text-[#9F2D20] cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
