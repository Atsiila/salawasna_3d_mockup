import { useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  AlertTriangle,
  Check,
  Copy,
  Download,
  MessageCircle,
  Printer,
  Send,
  X,
} from 'lucide-react';
import {
  COLLAR_STYLE_LABELS,
  GARMENT_PART_LABELS,
  POCKET_STYLE_LABELS,
  SLEEVE_STYLE_LABELS,
} from '../../data/garments';
import { getPrintMethodById } from '../../data/printMethods';
import { ALL_SIZE_CODES } from '../../data/sizeChart';
import {
  buildSpecSheetPlainText,
  buildWhatsappOrderUrl,
} from '../../services/whatsappService';
import {
  CustomDesignState,
  CustomQuoteSummary,
  FabricDefinition,
  GarmentModelDefinition,
  GarmentPartKey,
  ViewSide,
} from '../../types/studio';
import { PricingBreakdown } from '../../utils/pricingCalculator';
import { validatePlacedArtwork } from '../../utils/printValidator';

export interface CapturedSnapshots {
  front?: string;
  back?: string;
  left_sleeve?: string;
  right_sleeve?: string;
  microThumbnail?: string;
}

interface SpecSheetPrintViewProps {
  isOpen: boolean;
  onClose: () => void;
  design: CustomDesignState;
  modelDef: GarmentModelDefinition;
  fabric: FabricDefinition;
  pricing: PricingBreakdown;
  snapshots: CapturedSnapshots;
  guaranteedDays: number;
  estimatedReadyDate: string;
  whatsappNumber: string;
  isPlaceholderWhatsapp: boolean;
  onProceedToQuoteModal: (summary: CustomQuoteSummary, textSummary: string) => void;
}

const SIDE_LABELS: Record<ViewSide, string> = {
  front: 'Depan',
  back: 'Belakang',
  left_sleeve: 'Lengan Kiri',
  right_sleeve: 'Lengan Kanan',
};

function fmtRp(n: number): string {
  return `Rp ${Math.round(n).toLocaleString('id-ID')}`;
}

export function SpecSheetPrintView({
  isOpen,
  onClose,
  design,
  modelDef,
  fabric,
  pricing,
  snapshots,
  guaranteedDays,
  estimatedReadyDate,
  whatsappNumber,
  isPlaceholderWhatsapp,
  onProceedToQuoteModal,
}: SpecSheetPrintViewProps) {
  const shouldReduceMotion = useReducedMotion();
  const [customerName, setCustomerName] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [copied, setCopied] = useState(false);

  const plainTextSummary = buildSpecSheetPlainText({
    orderName: customerName.trim(),
    companyName: companyName.trim(),
    design,
    modelDef,
    fabric,
    pricing,
    guaranteedDays,
    readyDateText: estimatedReadyDate,
  });

  const waHref = buildWhatsappOrderUrl(whatsappNumber, plainTextSummary);

  const handleCopySummary = async () => {
    try {
      await navigator.clipboard.writeText(plainTextSummary);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2400);
    } catch {
      // ignore clipboard restrictions
    }
  };

  const handleDownloadMockupPng = () => {
    const targetSrc =
      snapshots.front ?? snapshots.back ?? snapshots.left_sleeve ?? snapshots.right_sleeve;
    if (!targetSrc) return;
    const a = document.createElement('a');
    a.href = targetSrc;
    a.download = `mockup-${modelDef.id}-salawasna.png`;
    a.click();
  };

  const handlePrintPdf = () => {
    window.print();
  };

  const handleSaveToQuote = () => {
    const summary: CustomQuoteSummary = {
      modelId: design.modelId,
      modelName: modelDef.name,
      fabricName: fabric.name,
      totalPcs: pricing.totalPcs,
      estimatedUnitPrice: pricing.estimatedUnitPrice,
      estimatedTotalPrice: pricing.estimatedTotalPrice,
      estimatedReadyDate,
      colorsSummary: `Badan ${design.colors.front.toUpperCase()} · Kerah ${design.colors.collar.toUpperCase()} · Lengan ${design.colors.sleeveL.toUpperCase()}`,
      artworksSummary: design.artworks.map(
        (a) =>
          `${a.name} (${SIDE_LABELS[a.side]}, ${getPrintMethodById(a.printMethod).shortLabel}, ${a.widthCm}×${a.heightCm} cm)`
      ),
      thumbnailDataUrl: snapshots.microThumbnail,
    };
    onProceedToQuoteModal(summary, plainTextSummary);
  };

  const activeSizes = ALL_SIZE_CODES.filter(
    (s) => (pricing.effectiveSizeQuantities[s] || 0) > 0
  );

  return (
    <>
      {/* SCREEN MODAL PREVIEW (Hidden when printing) */}
      <AnimatePresence>
        {isOpen && (
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Spec Sheet & Ringkasan Desain Salawasna"
            className="no-print fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6"
          >
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={onClose}
              className="fixed inset-0 bg-[#1E1916]/50 backdrop-blur-md"
            />

            <motion.div
              initial={{
                opacity: 0,
                scale: shouldReduceMotion ? 1 : 0.96,
                y: shouldReduceMotion ? 0 : 12,
              }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{
                opacity: 0,
                scale: shouldReduceMotion ? 1 : 0.96,
                y: shouldReduceMotion ? 0 : 10,
              }}
              className="relative z-10 w-full max-w-4xl max-h-[92vh] overflow-y-auto rounded-[32px] bg-[#F8F2EC] border border-white p-5 sm:p-7 shadow-2xl space-y-5"
            >
              {/* Modal Header */}
              <div className="flex items-start justify-between gap-4 pb-4 border-b border-[#1E1916]/10">
                <div>
                  <span className="text-xs font-bold uppercase tracking-[0.06em] text-[#7A5E42]">
                    SPEC SHEET PRODUKSI &amp; PENGAJUAN PENAWARAN
                  </span>
                  <h2 className="font-serif-editorial text-2xl sm:text-3xl text-[#1E1916]">
                    {modelDef.name}
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Tutup Spec Sheet"
                  className="flex h-9 w-9 items-center justify-center rounded-full bg-white border border-[#DFCBB5] text-[#1E1916] cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Optional Customer Info for PDF Spec Sheet */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="text"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Nama Pemesan (opsional untuk lembar cetak)"
                  className="rounded-xl bg-white border border-[#DFCBB5] px-3.5 py-2 text-xs sm:text-sm"
                />
                <input
                  type="text"
                  value={companyName}
                  onChange={(e) => setCompanyName(e.target.value)}
                  placeholder="Nama Instansi / Sekolah / Komunitas (opsional)"
                  className="rounded-xl bg-white border border-[#DFCBB5] px-3.5 py-2 text-xs sm:text-sm"
                />
              </div>

              {/* Captured Mockup Snapshots */}
              {(snapshots.front || snapshots.back || snapshots.left_sleeve || snapshots.right_sleeve) && (
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {(['front', 'back', 'left_sleeve', 'right_sleeve'] as ViewSide[]).map(
                    (side) =>
                      snapshots[side] ? (
                        <div
                          key={side}
                          className="rounded-2xl bg-white border border-[#E5D5C4] p-2 text-center"
                        >
                          <img
                            src={snapshots[side]}
                            alt={`Mockup ${SIDE_LABELS[side]}`}
                            className="w-full h-32 object-contain mx-auto"
                          />
                          <span className="block text-[11px] font-semibold text-[#574B43] mt-1">
                            {SIDE_LABELS[side]}
                          </span>
                        </div>
                      ) : null
                  )}
                </div>
              )}

              {/* Specs Summary Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                <div className="rounded-2xl bg-white/85 border border-white p-4 space-y-1.5">
                  <p className="font-bold text-[#1E1916] mb-1">Spesifikasi Kain &amp; Konstruksi</p>
                  <p>
                    <strong>Bahan:</strong> {fabric.name} ({fabric.gsmRange})
                  </p>
                  <p>
                    <strong>Kerah:</strong> {COLLAR_STYLE_LABELS[design.collar]}
                  </p>
                  <p>
                    <strong>Lengan:</strong> {SLEEVE_STYLE_LABELS[design.sleeve]}
                  </p>
                  <p>
                    <strong>Saku:</strong> {POCKET_STYLE_LABELS[design.pocket]}
                  </p>
                  <p>
                    <strong>Detail Tambahan:</strong>{' '}
                    {[
                      design.hasEpaulette && 'Lidah Bahu',
                      design.hasBackVent && 'Ventilasi Punggung',
                      design.hasPenSlot && 'Slot Pulpen',
                    ]
                      .filter(Boolean)
                      .join(', ') || 'Standar'}
                  </p>
                </div>

                <div className="rounded-2xl bg-white/85 border border-white p-4 space-y-2">
                  <p className="font-bold text-[#1E1916]">Kode Warna Kain (Hex)</p>
                  <div className="flex flex-wrap gap-1.5">
                    {(Object.keys(GARMENT_PART_LABELS) as GarmentPartKey[]).map((part) => (
                      <span
                        key={part}
                        className="inline-flex items-center gap-1.5 rounded-full bg-[#FAF6F1] border border-[#EAE0D5] px-2.5 py-1 text-[11px]"
                      >
                        <span
                          style={{ backgroundColor: design.colors[part] }}
                          className="w-3 h-3 rounded-full border border-black/15"
                        />
                        <span>
                          {GARMENT_PART_LABELS[part]}:{' '}
                          <strong className="font-mono">
                            {design.colors[part].toUpperCase()}
                          </strong>
                        </span>
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              {/* Artworks Table */}
              <div className="rounded-2xl bg-white/85 border border-white p-4 overflow-x-auto">
                <p className="text-xs font-bold text-[#1E1916] mb-2">
                  Daftar Logo / Patch &amp; Metode Cetak ({design.artworks.length})
                </p>
                {design.artworks.length === 0 ? (
                  <p className="text-xs text-[#6B5C52]">
                    Belum ada logo atau atribut tambahan yang dipasang pada baju.
                  </p>
                ) : (
                  <table className="w-full text-xs text-left tabular-nums">
                    <thead>
                      <tr className="border-b border-[#E5D5C4] text-[#7A5E42]">
                        <th className="py-1.5 pr-3">Nama Elemen</th>
                        <th className="py-1.5 px-2">Sisi</th>
                        <th className="py-1.5 px-2">Ukuran (cm)</th>
                        <th className="py-1.5 px-2">Metode</th>
                        <th className="py-1.5 pl-2">Validasi</th>
                      </tr>
                    </thead>
                    <tbody>
                      {design.artworks.map((art) => {
                        const val = validatePlacedArtwork(art, fabric, design.colors);
                        return (
                          <tr key={art.id} className="border-b border-[#F3E9DF] last:border-0">
                            <td className="py-1.5 pr-3 font-semibold">{art.name}</td>
                            <td className="py-1.5 px-2">{SIDE_LABELS[art.side]}</td>
                            <td className="py-1.5 px-2">
                              {art.widthCm} × {art.heightCm} cm
                            </td>
                            <td className="py-1.5 px-2">
                              {getPrintMethodById(art.printMethod).name}
                            </td>
                            <td className="py-1.5 pl-2 font-semibold">{val.badgeText}</td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                )}
              </div>

              {/* Size & Price Summary */}
              <div className="rounded-2xl bg-[#EFE3D5]/75 border border-white p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 tabular-nums">
                <div className="text-xs space-y-1">
                  <p>
                    <strong>Total Pesanan:</strong> {pricing.totalPcs} pcs (
                    {activeSizes
                      .map((s) => `${s}:${pricing.effectiveSizeQuantities[s]}`)
                      .join(', ') || '-'}
                    )
                  </p>
                  <p>
                    <strong>Target Pasti Jadi ({guaranteedDays} Hari):</strong>{' '}
                    {estimatedReadyDate}
                  </p>
                  <p className="text-[#5B493B]">
                    Estimasi sementara — harga final dikonfirmasi admin Salawasna.
                  </p>
                </div>
                <div className="text-left sm:text-right">
                  <span className="block text-[11px] text-[#6B5C52]">
                    Estimasi {fmtRp(pricing.estimatedUnitPrice)} / pcs
                  </span>
                  <strong className="font-serif-editorial text-2xl text-[#1E1916]">
                    {fmtRp(pricing.estimatedTotalPrice)}
                  </strong>
                </div>
              </div>

              {/* Placeholder WA Notice */}
              {isPlaceholderWhatsapp && (
                <div className="rounded-xl bg-[#FEF4E4] border border-[#F2D199] px-3.5 py-2.5 text-xs text-[#854D0E] flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 shrink-0" />
                  <span>
                    Nomor WhatsApp tujuan masih menggunakan nomor contoh default. Admin dapat
                    menggantinya di <code>/admin</code> → Kontak &amp; Pengaturan.
                  </span>
                </div>
              )}

              {/* Export & Submission Action Buttons */}
              <div className="flex flex-wrap items-center gap-2.5 pt-2 border-t border-[#1E1916]/10">
                <button
                  type="button"
                  onClick={handleDownloadMockupPng}
                  disabled={!snapshots.front && !snapshots.back}
                  className="inline-flex items-center gap-1.5 rounded-full bg-white hover:bg-[#F9F4EE] disabled:opacity-40 border border-[#DFCBB5] px-4 py-2.5 text-xs font-semibold text-[#1E1916] cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5 text-[#8E6D4B]" />
                  <span>Download Mockup PNG</span>
                </button>

                <button
                  type="button"
                  onClick={handlePrintPdf}
                  className="inline-flex items-center gap-1.5 rounded-full bg-white hover:bg-[#F9F4EE] border border-[#DFCBB5] px-4 py-2.5 text-xs font-semibold text-[#1E1916] cursor-pointer"
                >
                  <Printer className="w-3.5 h-3.5 text-[#8E6D4B]" />
                  <span>Cetak / Simpan PDF Spec Sheet</span>
                </button>

                <button
                  type="button"
                  onClick={handleCopySummary}
                  className="inline-flex items-center gap-1.5 rounded-full bg-white hover:bg-[#F9F4EE] border border-[#DFCBB5] px-4 py-2.5 text-xs font-semibold text-[#1E1916] cursor-pointer"
                >
                  {copied ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-[#1E5E1A]" />
                      <span>Tersalin!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5 text-[#8E6D4B]" />
                      <span>Salin Ringkasan Teks</span>
                    </>
                  )}
                </button>

                <a
                  href={waHref}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#244D36] hover:bg-[#1C3D2B] text-white px-4 py-2.5 text-xs font-semibold cursor-pointer"
                >
                  <MessageCircle className="w-3.5 h-3.5" />
                  <span>Kirim ke WhatsApp Admin</span>
                </a>

                <button
                  type="button"
                  onClick={handleSaveToQuote}
                  className="ml-auto inline-flex items-center gap-2 rounded-full bg-[#1E1916] hover:bg-[#2E2621] text-[#F7F0E8] px-5 py-2.5 text-xs sm:text-sm font-semibold shadow-md cursor-pointer"
                >
                  <Send className="w-3.5 h-3.5 text-[#D4B492]" />
                  <span>Simpan ke Penawaran</span>
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* PRINT-ONLY PLAIN WHITE SPEC SHEET (Zero Shading, Crisp Thin Table Borders) */}
      <div className="print-spec-sheet hidden">
        <div style={{ borderBottom: '2px solid #111', paddingBottom: '8px', marginBottom: '12px' }}>
          <h1 style={{ fontSize: '18px', fontWeight: 700, margin: 0 }}>
            LEMBAR SPESIFIKASI PRODUKSI — SALAWASNA CUSTOM STUDIO
          </h1>
          <p style={{ fontSize: '11px', margin: '4px 0 0 0' }}>
            Pemesan: {customerName || '-'} | Instansi/Brand: {companyName || '-'} | Tanggal Cetak:{' '}
            {new Date().toLocaleDateString('id-ID')}
          </p>
        </div>

        {(snapshots.front || snapshots.back) && (
          <div style={{ display: 'flex', gap: '12px', marginBottom: '12px' }}>
            {(['front', 'back', 'left_sleeve', 'right_sleeve'] as ViewSide[]).map((side) =>
              snapshots[side] ? (
                <div
                  key={side}
                  style={{
                    flex: 1,
                    border: '1px solid #333',
                    padding: '6px',
                    textAlign: 'center',
                  }}
                >
                  <img
                    src={snapshots[side]}
                    alt={SIDE_LABELS[side]}
                    style={{ maxHeight: '140px', margin: '0 auto', objectFit: 'contain' }}
                  />
                  <div style={{ fontSize: '10px', marginTop: '4px', fontWeight: 600 }}>
                    {SIDE_LABELS[side]}
                  </div>
                </div>
              ) : null
            )}
          </div>
        )}

        <table style={{ fontSize: '11px', marginBottom: '12px' }}>
          <tbody>
            <tr>
              <th style={{ width: '28%' }}>Model Pakaian</th>
              <td>{modelDef.name}</td>
              <th style={{ width: '22%' }}>Bahan Kain</th>
              <td>
                {fabric.name} ({fabric.gsmRange})
              </td>
            </tr>
            <tr>
              <th>Konstruksi</th>
              <td>
                {COLLAR_STYLE_LABELS[design.collar]} · {SLEEVE_STYLE_LABELS[design.sleeve]} ·{' '}
                {POCKET_STYLE_LABELS[design.pocket]}
              </td>
              <th>Target Selesai ({guaranteedDays} Hari)</th>
              <td>{estimatedReadyDate}</td>
            </tr>
            <tr>
              <th>Kode Warna (Hex)</th>
              <td colSpan={3}>
                Badan {design.colors.front.toUpperCase()} | Kerah{' '}
                {design.colors.collar.toUpperCase()} | Lengan{' '}
                {design.colors.sleeveL.toUpperCase()} | Manset{' '}
                {design.colors.cuff.toUpperCase()} | List {design.colors.piping.toUpperCase()}
              </td>
            </tr>
          </tbody>
        </table>

        <h2 style={{ fontSize: '13px', fontWeight: 700, margin: '10px 0 4px 0' }}>
          Daftar Aplikasi Logo / Patch
        </h2>
        <table style={{ fontSize: '11px', marginBottom: '12px' }}>
          <thead>
            <tr>
              <th>No</th>
              <th>Nama Elemen</th>
              <th>Posisi Sisi</th>
              <th>Dimensi (cm)</th>
              <th>Metode Cetak</th>
              <th>Status Validasi</th>
            </tr>
          </thead>
          <tbody>
            {design.artworks.length === 0 ? (
              <tr>
                <td colSpan={6}>Tidak ada logo/patch tambahan.</td>
              </tr>
            ) : (
              design.artworks.map((art, i) => (
                <tr key={art.id}>
                  <td>{i + 1}</td>
                  <td>{art.name}</td>
                  <td>{SIDE_LABELS[art.side]}</td>
                  <td>
                    {art.widthCm} × {art.heightCm} cm
                  </td>
                  <td>{getPrintMethodById(art.printMethod).name}</td>
                  <td>{validatePlacedArtwork(art, fabric, design.colors).badgeText}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>

        <h2 style={{ fontSize: '13px', fontWeight: 700, margin: '10px 0 4px 0' }}>
          Rekap Ukuran &amp; Estimasi Harga ({pricing.totalPcs} pcs)
        </h2>
        <table style={{ fontSize: '11px', marginBottom: '12px' }}>
          <thead>
            <tr>
              {ALL_SIZE_CODES.map((s) => (
                <th key={s}>{s}</th>
              ))}
              <th>Total</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              {ALL_SIZE_CODES.map((s) => (
                <td key={s}>{pricing.effectiveSizeQuantities[s] || 0}</td>
              ))}
              <td>
                <strong>{pricing.totalPcs} pcs</strong>
              </td>
            </tr>
          </tbody>
        </table>

        <p style={{ fontSize: '11px', margin: '0 0 10px 0' }}>
          <strong>Estimasi Harga:</strong> {fmtRp(pricing.estimatedUnitPrice)} / pcs · Total{' '}
          {fmtRp(pricing.estimatedTotalPrice)} —{' '}
          <em>Estimasi sementara, harga final dikonfirmasi admin Salawasna.</em>
        </p>

        {design.roster.length > 0 && (
          <>
            <h2 style={{ fontSize: '13px', fontWeight: 700, margin: '10px 0 4px 0' }}>
              Daftar Roster Nama Dada ({design.roster.length} Orang)
            </h2>
            <table style={{ fontSize: '10.5px' }}>
              <thead>
                <tr>
                  <th>No</th>
                  <th>Nama Dada</th>
                  <th>Ukuran</th>
                  <th>Lengan Opsional</th>
                  <th>Catatan</th>
                </tr>
              </thead>
              <tbody>
                {design.roster.map((row, idx) => (
                  <tr key={row.id}>
                    <td>{idx + 1}</td>
                    <td>{row.chestName}</td>
                    <td>{row.size}</td>
                    <td>{row.sleeveOverride ?? '-'}</td>
                    <td>{row.note ?? '-'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </>
        )}
      </div>
    </>
  );
}
