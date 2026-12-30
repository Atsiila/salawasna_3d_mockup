import React, { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  ArrowRight,
  CalendarCheck2,
  CheckCircle2,
  Clock,
  Layers,
  MessageSquare,
  PackageCheck,
  Pause,
  Play,
  Shirt,
  Sparkles,
} from 'lucide-react';
import { useSalawasnaStore } from '../context/SalawasnaStore';
import { AdminSectionId } from '../data/salawasnaData';
import { AdminQuickEditBadge } from './AdminQuickEditBadge';
import { TailorStar } from './BrandIcons';
import { MagneticButton } from './MagneticButton';

interface ProcessSectionProps {
  onOpenQuote: (defaultService?: string) => void;
  onQuickEdit?: (section: AdminSectionId) => void;
}

function formatDateShort(baseDate: Date, offsetDays: number): string {
  const d = new Date(baseDate);
  d.setDate(d.getDate() + offsetDays);
  return d.toLocaleDateString('id-ID', { day: 'numeric', month: 'short' });
}

function formatDateFull(baseDate: Date, offsetDays: number): string {
  const d = new Date(baseDate);
  d.setDate(d.getDate() + offsetDays);
  return d.toLocaleDateString('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

function todayIsoDate(): string {
  const now = new Date();
  const yyyy = now.getFullYear();
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const dd = String(now.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

export function ProcessSection({ onOpenQuote, onQuickEdit }: ProcessSectionProps) {
  const shouldReduceMotion = useReducedMotion();
  const { process, settings } = useSalawasnaStore();

  const [selectedPresetIdx, setSelectedPresetIdx] = useState<number>(0);
  const [activeStep, setActiveStep] = useState<number>(0);
  const [isAutoPlaying, setIsAutoPlaying] = useState<boolean>(false);
  const [orderDateStr, setOrderDateStr] = useState<string>(todayIsoDate);
  const [sampleQty, setSampleQty] = useState<number>(48);
  const [quickBrief, setQuickBrief] = useState('');

  const presets = process.garmentPresets;
  const activePreset = presets[selectedPresetIdx % Math.max(presets.length, 1)] ?? presets[0];
  const steps = process.steps;
  const currentStep = steps[activeStep] ?? steps[0];

  useEffect(() => {
    if (!isAutoPlaying) return;
    const timer = window.setInterval(() => {
      setActiveStep((prev) => (prev + 1) % steps.length);
    }, 2900);
    return () => window.clearInterval(timer);
  }, [isAutoPlaying, steps.length]);

  const parsedStartDate = useMemo(() => {
    const d = new Date(`${orderDateStr}T08:00:00`);
    return Number.isNaN(d.getTime()) ? new Date() : d;
  }, [orderDateStr]);

  const readyDateText = useMemo(
    () => formatDateFull(parsedStartDate, Math.max(process.guaranteedDays - 1, 1)),
    [parsedStartDate, process.guaranteedDays]
  );

  const handleQuickQuoteSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onOpenQuote(
      quickBrief.trim() ||
        `${activePreset.label} (${sampleQty} pcs) — Target Selesai ${process.guaranteedDays} Hari (${readyDateText})`
    );
    setQuickBrief('');
  };

  return (
    <section id="process" className="relative scroll-mt-24 py-20 sm:py-28 overflow-hidden">
      <div className="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-10">
        {/* Section Header + Admin Quick Edit */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
          <div className="max-w-[720px]">
            <div className="flex flex-wrap items-center gap-2.5 mb-3.5">
              <div className="inline-flex items-center gap-2 rounded-full bg-white/75 border border-white px-3.5 py-1 backdrop-blur-md shadow-2xs">
                <span className="h-2 w-2 rounded-full bg-[#1E1916] animate-pulse" />
                <span className="text-xs font-semibold text-[#2E251F]">{process.badge}</span>
                <TailorStar className="w-2.5 h-2.5 text-[#8E6D4B]" />
              </div>
              <AdminQuickEditBadge
                section="process"
                label="Edit Alur 14 Hari & CTA"
                onQuickEdit={onQuickEdit}
              />
            </div>

            <h2 className="font-serif-editorial text-[32px] sm:text-[44px] leading-[1.12] text-[#1E1916] tracking-[-0.022em]">
              {process.title}
            </h2>
            <p className="mt-3.5 text-[15px] leading-[1.7] text-[#574B43]">{process.subtitle}</p>
          </div>

          {/* Play/Pause Interactive Walkthrough Button */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setIsAutoPlaying((prev) => !prev)}
              className={`inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs sm:text-[13px] font-semibold border transition-all cursor-pointer ${
                isAutoPlaying
                  ? 'bg-[#1E1916] text-[#F7F0E8] border-[#1E1916] shadow-md'
                  : 'bg-white/80 hover:bg-white text-[#1E1916] border-white shadow-xs'
              }`}
            >
              {isAutoPlaying ? (
                <>
                  <Pause className="w-3.5 h-3.5" />
                  <span>Hentikan Simulasi Otomatis</span>
                </>
              ) : (
                <>
                  <Play className="w-3.5 h-3.5 fill-current" />
                  <span>Putar Simulasi {process.guaranteedDays} Hari</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* ==================================================================== */}
        {/* INTERACTIVE 14-DAY GARMENT SIMULATOR CONSOLE                         */}
        {/* ==================================================================== */}
        <div className="rounded-[34px] glass-panel-strong p-5 sm:p-7 lg:p-8 mb-8">
          {/* Row 1: Garment Type Preset Selector + Live 14-Day Calendar Calculator */}
          <div className="space-y-4 pb-6 border-b border-[#1E1916]/10">
            <div>
              <span className="text-[11.5px] font-semibold uppercase tracking-[0.06em] text-[#7A5E42] block mb-2">
                1. Pilih Jenis Pakaian Custom Anda
              </span>
              <div
                role="tablist"
                aria-label="Pilih jenis pakaian untuk simulasi proses 14 hari"
                className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2 rounded-2xl bg-[#E6D5C3]/65 border border-white p-1.5"
              >
                {presets.map((preset, idx) => {
                  const active = idx === selectedPresetIdx;
                  return (
                    <button
                      key={preset.id}
                      role="tab"
                      type="button"
                      aria-selected={active}
                      onClick={() => {
                        setSelectedPresetIdx(idx);
                      }}
                      className={`relative flex items-center justify-center gap-2 rounded-xl px-3.5 py-2.5 text-xs sm:text-[13px] font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                        active ? 'text-[#1E1916]' : 'text-[#594D45] hover:text-[#1E1916]'
                      }`}
                    >
                      {active && (
                        <motion.span
                          layoutId="process-preset-pill"
                          transition={
                            shouldReduceMotion
                              ? { duration: 0.1 }
                              : { type: 'spring', stiffness: 420, damping: 32 }
                          }
                          className="absolute inset-0 rounded-xl bg-white shadow-xs border border-white"
                        />
                      )}
                      <Shirt className="w-3.5 h-3.5 relative z-10 text-[#8E6D4B] shrink-0" />
                      <span className="relative z-10">{preset.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Live Calendar Start Date + Quantity + Wide 14-Day Ready Date Guarantee */}
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-stretch">
              <div className="sm:col-span-4 lg:col-span-3 rounded-2xl bg-white/85 border border-white px-4 py-2.5 flex flex-col justify-center">
                <label
                  htmlFor="sim-start-date"
                  className="block text-[11px] font-semibold text-[#6E5E52]"
                >
                  2. Mulai Order Tanggal
                </label>
                <input
                  id="sim-start-date"
                  type="date"
                  value={orderDateStr}
                  onChange={(e) => setOrderDateStr(e.target.value)}
                  className="mt-0.5 bg-transparent text-[13.5px] font-semibold text-[#1E1916] focus:outline-none cursor-pointer"
                />
              </div>

              <div className="sm:col-span-4 lg:col-span-3 rounded-2xl bg-white/85 border border-white px-4 py-2.5 flex flex-col justify-center">
                <label
                  htmlFor="sim-qty-select"
                  className="block text-[11px] font-semibold text-[#6E5E52]"
                >
                  3. Estimasi Jumlah
                </label>
                <select
                  id="sim-qty-select"
                  value={sampleQty}
                  onChange={(e) => setSampleQty(Number(e.target.value))}
                  className="mt-0.5 w-full bg-transparent text-[13.5px] font-semibold text-[#1E1916] focus:outline-none cursor-pointer"
                >
                  <option value={12}>12 – 24 pcs</option>
                  <option value={48}>25 – 60 pcs</option>
                  <option value={120}>61 – 150 pcs</option>
                  <option value={250}>150 – 300+ pcs</option>
                </select>
              </div>

              {/* Guaranteed Ready Date Seal */}
              <div className="sm:col-span-4 lg:col-span-6 rounded-2xl bg-[#1E1916] text-[#F7F0E8] px-5 py-3 flex items-center justify-between gap-3 shadow-md">
                <div className="flex items-center gap-3">
                  <CalendarCheck2 className="w-5 h-5 text-[#D4B492] shrink-0" />
                  <div>
                    <span className="block text-[10.5px] uppercase tracking-[0.05em] text-[#D4B492] font-semibold">
                      Estimasi Pasti Jadi &amp; Siap Kirim ({process.guaranteedDays} Hari)
                    </span>
                    <strong className="text-[13.5px] sm:text-[15px] leading-snug block">
                      {readyDateText}
                    </strong>
                  </div>
                </div>
                <span className="hidden md:inline-block rounded-full bg-[#D4B492]/20 border border-[#D4B492]/40 px-3 py-1 text-[11px] font-semibold text-[#F7F0E8] whitespace-nowrap">
                  Garansi Tepat Jadwal
                </span>
              </div>
            </div>
          </div>

          {/* Row 2: Active Workshop Spotlight (Changes dynamically per Garment + Active Step!) */}
          {activePreset && currentStep && (
            <div className="pt-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
              {/* Left: Live Stage Action Breakdown (7 cols) */}
              <div className="lg:col-span-7">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={`${activePreset.id}-${currentStep.number}`}
                    initial={{ opacity: 0, y: shouldReduceMotion ? 0 : 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: shouldReduceMotion ? 0 : -8 }}
                    transition={{ duration: 0.22 }}
                    className="space-y-3"
                  >
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-full bg-[#1E1916] text-[#F7F0E8] px-3 py-1 text-xs font-semibold">
                        Tahap {currentStep.number} · {currentStep.duration}
                      </span>
                      <span className="rounded-full bg-white border border-[#E5D5C4] px-3 py-1 text-xs font-semibold text-[#5B493B]">
                        Jadwal Kalender:{' '}
                        {formatDateShort(parsedStartDate, currentStep.startDay - 1)} –{' '}
                        {formatDateShort(parsedStartDate, currentStep.endDay - 1)}
                      </span>
                    </div>

                    <h3 className="font-serif-editorial text-2xl sm:text-[28px] text-[#1E1916] leading-snug">
                      {activePreset.label}: {currentStep.title}
                    </h3>

                    <p className="text-[14.5px] leading-[1.7] text-[#3E332B] bg-white/75 rounded-2xl p-4 border border-white">
                      {activePreset.stageActions[activeStep] ?? currentStep.detail}
                    </p>

                    <div className="flex flex-wrap items-center gap-2 pt-1">
                      {activePreset.workshopSpecs.map((spec) => (
                        <span
                          key={spec}
                          className="inline-flex items-center gap-1.5 rounded-full bg-[#EFE3D5] border border-white px-3 py-1 text-xs font-medium text-[#2E251F]"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5 text-[#1E1916]" />
                          {spec}
                        </span>
                      ))}
                    </div>
                  </motion.div>
                </AnimatePresence>
              </div>

              {/* Right: Live Progress Meter, Recommended Fabric & Direct Slot Lock CTA (5 cols) */}
              <div className="lg:col-span-5 rounded-[26px] bg-white/82 border border-white p-5 space-y-4 shadow-xs">
                <div className="flex items-center justify-between">
                  <div>
                    <span className="text-[11.5px] text-[#75655A] font-medium block">
                      Progres Lini Produksi
                    </span>
                    <strong className="text-lg font-bold text-[#1E1916]">
                      {currentStep.progressPercent}% Selesai
                    </strong>
                  </div>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[#EFE3D5] px-3 py-1 text-xs font-semibold text-[#3C322B]">
                    <Clock className="w-3.5 h-3.5 text-[#8E6D4B]" />
                    {activePreset.minOrder}
                  </span>
                </div>

                {/* Progress Bar */}
                <div className="h-2.5 w-full rounded-full bg-[#E6D5C3] overflow-hidden">
                  <motion.div
                    animate={{ width: `${currentStep.progressPercent}%` }}
                    transition={
                      shouldReduceMotion
                        ? { duration: 0.1 }
                        : { type: 'spring', stiffness: 260, damping: 28 }
                    }
                    className="h-full rounded-full bg-gradient-to-r from-[#B89470] to-[#1E1916]"
                  />
                </div>

                <div className="rounded-xl bg-[#FAF6F1] border border-[#EAE0D5] p-3 text-xs space-y-1">
                  <div className="flex items-center gap-1.5 font-semibold text-[#1E1916]">
                    <Layers className="w-3.5 h-3.5 text-[#8E6D4B]" />
                    <span>Rekomendasi Bahan Utama:</span>
                  </div>
                  <p className="text-[#574B43]">{activePreset.recommendedFabric}</p>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    onOpenQuote(
                      `${activePreset.label} (~${sampleQty} pcs) — Mulai ${orderDateStr}, Target Pasti Jadi ${readyDateText}`
                    )
                  }
                  className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-[#1E1916] hover:bg-[#2E2621] text-[#F7F0E8] px-5 py-3 text-[13px] font-medium shadow-md transition-colors cursor-pointer"
                >
                  <Sparkles className="w-4 h-4 text-[#D4B492]" />
                  <span>Pesan {activePreset.label} (Jadi {formatDateShort(parsedStartDate, Math.max(process.guaranteedDays - 1, 1))})</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}
        </div>

        {/* ==================================================================== */}
        {/* INTERACTIVE 4-STAGE 14-DAY CARDS + SEWING THREAD PROGRESS LINE       */}
        {/* ==================================================================== */}
        <div className="hidden lg:block relative mb-7 px-6" aria-hidden="true">
          <div className="relative h-[2.5px] w-full bg-[#1E1916]/12 rounded-full overflow-hidden">
            <motion.div
              animate={{ width: `${((activeStep + 1) / steps.length) * 100}%` }}
              transition={
                shouldReduceMotion
                  ? { duration: 0.1 }
                  : { type: 'spring', stiffness: 260, damping: 30 }
              }
              className="h-full bg-gradient-to-r from-[#B89470] to-[#1E1916] rounded-full"
            />
          </div>
          <div className="grid grid-cols-4 -mt-[8px]">
            {steps.map((st, idx) => {
              const reached = idx <= activeStep;
              return (
                <div key={st.number} className="flex items-center">
                  <span
                    className={`h-3.5 w-3.5 rounded-full border-2 transition-colors duration-300 ${
                      reached
                        ? 'bg-[#1E1916] border-[#F8F2EC] shadow-xs'
                        : 'bg-[#E8D8C6] border-white'
                    }`}
                  />
                </div>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {steps.map((step, index) => {
            const isSelected = activeStep === index;
            const dateRangeLabel = `${formatDateShort(parsedStartDate, step.startDay - 1)} – ${formatDateShort(parsedStartDate, step.endDay - 1)}`;

            return (
              <motion.div
                key={step.number}
                initial={{ opacity: 0, y: shouldReduceMotion ? 0 : 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-60px' }}
                transition={{
                  duration: 0.55,
                  delay: shouldReduceMotion ? 0 : index * 0.07,
                  ease: [0.22, 1, 0.36, 1],
                }}
                whileHover={shouldReduceMotion ? undefined : { y: -5 }}
                onClick={() => {
                  setIsAutoPlaying(false);
                  setActiveStep(index);
                }}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setIsAutoPlaying(false);
                    setActiveStep(index);
                  }
                }}
                className={`group relative rounded-[30px] p-6 sm:p-7 flex flex-col justify-between transition-all duration-300 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E1916] ${
                  isSelected
                    ? 'glass-panel-strong border-[#1E1916]/35 ring-1 ring-[#1E1916]/15 shadow-[0_28px_62px_-18px_rgba(58,40,25,0.22)]'
                    : 'glass-panel hover:border-white/95'
                }`}
              >
                <div>
                  {/* Top Row: Number + Day Pill + Live Date */}
                  <div className="flex items-start justify-between gap-2 mb-5">
                    <span
                      className={`font-serif-editorial text-[48px] sm:text-[54px] font-normal leading-none tracking-[-0.03em] transition-colors ${
                        isSelected ? 'text-[#1E1916]' : 'text-[#1E1916]/55'
                      }`}
                    >
                      {step.number}
                    </span>
                    <div className="text-right">
                      <span
                        className={`inline-block rounded-full px-3 py-1 text-[11.5px] font-semibold transition-colors ${
                          isSelected
                            ? 'bg-[#1E1916] text-[#F7F0E8]'
                            : 'bg-white/80 text-[#3C322B] border border-white'
                        }`}
                      >
                        {step.duration}
                      </span>
                      <span className="block text-[10.5px] font-medium text-[#7A5E42] mt-1">
                        {dateRangeLabel}
                      </span>
                    </div>
                  </div>

                  {/* Title & Summary */}
                  <h3 className="font-serif-editorial text-[21px] leading-[1.24] text-[#1E1916] mb-1.5">
                    {step.title}
                  </h3>
                  <p className="text-[13px] font-semibold text-[#3B3028] mb-2.5">{step.summary}</p>
                  <p className="text-[12.5px] leading-[1.65] text-[#574B43]">
                    {activePreset?.stageActions[index] ?? step.detail}
                  </p>
                </div>

                {/* Tangible Output Badge */}
                <div className="mt-5 pt-4 border-t border-[#1E1916]/8">
                  <div className="flex items-center gap-1.5 text-[11.5px] font-medium text-[#6C5849]">
                    <PackageCheck className="w-3.5 h-3.5 text-[#8E6D4B] shrink-0" />
                    <span>{step.deliverable}</span>
                  </div>

                  {isSelected && (
                    <motion.div
                      layoutId="active-process-bar"
                      transition={
                        shouldReduceMotion
                          ? { duration: 0.1 }
                          : { type: 'spring', stiffness: 380, damping: 30 }
                      }
                      className="mt-3.5 h-1 w-16 rounded-full bg-[#1E1916]"
                    />
                  )}
                </div>
              </motion.div>
            );
          })}
        </div>

        {/* ==================================================================== */}
        {/* STAGE 4 CALL-TO-ACTION BANNER                                        */}
        {/* ==================================================================== */}
        <motion.div
          id="contact"
          initial={{ opacity: 0, y: shouldReduceMotion ? 0 : 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
          className="relative scroll-mt-24 mt-20 sm:mt-24 overflow-hidden rounded-[38px] glass-panel-strong px-6 py-10 sm:px-12 sm:py-14 lg:px-16"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-20 -bottom-24 w-96 h-96 rounded-full bg-[#DEC4A8]/50 blur-3xl"
          />
          <svg
            viewBox="0 0 600 320"
            fill="none"
            aria-hidden="true"
            className="pointer-events-none absolute right-0 top-0 h-full w-auto opacity-55"
          >
            <circle
              cx="480"
              cy="160"
              r="210"
              stroke="#B89470"
              strokeWidth="1.2"
              strokeDasharray="6 6"
            />
            <circle cx="480" cy="160" r="145" stroke="#FFFFFF" strokeWidth="1.8" />
          </svg>

          <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
            <div className="lg:col-span-7">
              <div className="inline-flex items-center gap-2 rounded-full bg-white/80 border border-white px-3.5 py-1 shadow-2xs mb-4">
                <span className="h-1.5 w-1.5 rounded-full bg-[#B89470]" />
                <span className="text-xs font-medium text-[#3C322B]">{process.ctaBadge}</span>
                <TailorStar className="w-2.5 h-2.5 text-[#8E6D4B]" />
              </div>

              <h2 className="font-serif-editorial text-[32px] sm:text-[44px] leading-[1.12] text-[#1E1916] tracking-[-0.022em]">
                {process.ctaTitle}
              </h2>
              <p className="mt-3.5 max-w-[540px] text-[15px] sm:text-[15.5px] leading-[1.7] text-[#574B43]">
                {process.ctaSubtitle}
              </p>

              <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-2 text-[13px] font-medium text-[#3D322A]">
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-[#1E1916]" />
                  {process.ctaBullet1}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-[#1E1916]" />
                  {process.ctaBullet2}
                </span>
              </div>
            </div>

            {/* Quick Quote Input Form */}
            <div className="lg:col-span-5">
              <form
                onSubmit={handleQuickQuoteSubmit}
                className="rounded-[30px] bg-white/85 border border-white p-5 sm:p-6 shadow-[0_20px_48px_-18px_rgba(45,32,20,0.18)]"
              >
                <label
                  htmlFor="cta-quick-input"
                  className="block text-[13px] font-semibold text-[#1E1916] mb-2"
                >
                  Mau bikin baju apa &amp; berapa pcs?
                </label>
                <input
                  id="cta-quick-input"
                  type="text"
                  value={quickBrief}
                  onChange={(e) => setQuickBrief(e.target.value)}
                  placeholder="Contoh: 85 pcs Custom PDH Himpunan / Kemeja Kantor"
                  className="w-full rounded-2xl bg-white border border-[#DFCBB5] px-4 py-3 text-[14px] text-[#1E1916] placeholder:text-[#867465] focus:outline-none focus:ring-2 focus:ring-[#1E1916]"
                />
                <div className="mt-3.5 flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
                  <MagneticButton
                    type="submit"
                    variant="dark"
                    className="w-full sm:w-auto flex-1 !py-3"
                  >
                    <span>Kunci Slot 14 Hari</span>
                    <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1" />
                  </MagneticButton>

                  <a
                    href={`https://wa.me/${settings.whatsappNumber}?text=${encodeURIComponent(
                      `Halo Salawasna, saya ingin konsultasi pembuatan ${activePreset?.label ?? 'Custom Baju/PDH'} dengan jadwal Pasti Jadi ${process.guaranteedDays} Hari.`
                    )}`}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center justify-center gap-2 rounded-full bg-white hover:bg-[#F8F2EC] border border-[#DFCBB5] text-[#1E1916] px-5 py-3 text-[13.5px] font-medium transition-colors cursor-pointer"
                  >
                    <MessageSquare className="w-4 h-4" />
                    <span>WhatsApp</span>
                  </a>
                </div>
              </form>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
