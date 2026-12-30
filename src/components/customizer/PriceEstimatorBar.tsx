import { useState } from 'react';
import { ArrowRight, ChevronDown, ChevronUp, FileText } from 'lucide-react';
import { PricingBreakdown } from '../../utils/pricingCalculator';

interface PriceEstimatorBarProps {
  pricing: PricingBreakdown;
  moq: number;
  isPriceFromCms: boolean;
  guaranteedDays: number;
  estimatedReadyDate: string;
  onOpenSpecSheet: () => void;
}

function fmtRp(n: number): string {
  return `Rp ${Math.round(n).toLocaleString('id-ID')}`;
}

export function PriceEstimatorBar({
  pricing,
  moq,
  isPriceFromCms,
  guaranteedDays,
  estimatedReadyDate,
  onOpenSpecSheet,
}: PriceEstimatorBarProps) {
  const [showBreakdown, setShowBreakdown] = useState(false);

  return (
    <div className="rounded-[26px] bg-white/88 border border-white p-4 sm:p-5 space-y-3 shadow-xs">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-medium text-[#6B5C52] tabular-nums">
              {pricing.tierLabel} · MOQ {moq} pcs
            </span>
            <span className="rounded-full bg-[#EFE3D5] px-2.5 py-0.5 text-[10.5px] font-semibold text-[#5B493B]">
              {isPriceFromCms ? 'Sinkron Katalog Admin' : 'Standar HPP'}
            </span>
          </div>

          <div className="flex flex-wrap items-baseline gap-2.5 tabular-nums">
            <strong className="font-serif-editorial text-2xl sm:text-[28px] text-[#1E1916]">
              {fmtRp(pricing.estimatedUnitPrice)}
            </strong>
            <span className="text-xs text-[#6B5C52]">
              / pcs · Total ~<strong>{fmtRp(pricing.estimatedTotalPrice)}</strong> ({pricing.totalPcs} pcs)
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-[#7A6B60]">
            <span>Estimasi sementara — harga final dikonfirmasi admin Salawasna.</span>
            <button
              type="button"
              onClick={() => setShowBreakdown((p) => !p)}
              className="inline-flex items-center gap-0.5 font-semibold text-[#1E1916] hover:underline cursor-pointer"
            >
              <span>{showBreakdown ? 'Tutup Rincian' : 'Lihat Rincian'}</span>
              {showBreakdown ? (
                <ChevronUp className="w-3 h-3" />
              ) : (
                <ChevronDown className="w-3 h-3" />
              )}
            </button>
          </div>
        </div>

        <button
          type="button"
          onClick={onOpenSpecSheet}
          className="inline-flex items-center justify-center gap-2 rounded-full bg-[#1E1916] hover:bg-[#2E2621] text-[#F7F0E8] px-5 py-3.5 text-xs sm:text-sm font-semibold shadow-md transition-colors cursor-pointer shrink-0"
        >
          <FileText className="w-4 h-4 text-[#D4B492]" />
          <span>Ringkasan &amp; Ajukan Penawaran</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>

      {/* Expandable Wholesale Breakdown */}
      {showBreakdown && (
        <div className="pt-3 border-t border-[#1E1916]/10 grid grid-cols-2 sm:grid-cols-3 gap-2 text-[11.5px] tabular-nums">
          <div className="rounded-xl bg-[#FAF6F1] px-3 py-2 border border-[#EAE0D5]">
            <span className="block text-[#6B5C52]">Harga Dasar Model</span>
            <strong className="text-[#1E1916]">{fmtRp(pricing.baseModelPrice)}</strong>
          </div>
          <div className="rounded-xl bg-[#FAF6F1] px-3 py-2 border border-[#EAE0D5]">
            <span className="block text-[#6B5C52]">Selisih Bahan Kain</span>
            <strong className="text-[#1E1916]">
              {pricing.fabricDeltaPerPcs >= 0 ? '+' : '-'}
              {fmtRp(Math.abs(pricing.fabricDeltaPerPcs))}
            </strong>
          </div>
          <div className="rounded-xl bg-[#FAF6F1] px-3 py-2 border border-[#EAE0D5]">
            <span className="block text-[#6B5C52]">Lengan &amp; Konstruksi</span>
            <strong className="text-[#1E1916]">+{fmtRp(pricing.constructionPerPcs)}</strong>
          </div>
          <div className="rounded-xl bg-[#FAF6F1] px-3 py-2 border border-[#EAE0D5]">
            <span className="block text-[#6B5C52]">Titik Logo / Patch</span>
            <strong className="text-[#1E1916]">+{fmtRp(pricing.artworkPrintPerPcs)}</strong>
          </div>
          <div className="rounded-xl bg-[#FAF6F1] px-3 py-2 border border-[#EAE0D5]">
            <span className="block text-[#6B5C52]">Rata-rata Jumbo XXL+</span>
            <strong className="text-[#1E1916]">+{fmtRp(pricing.averageSizeSurchargePerPcs)}</strong>
          </div>
          <div className="rounded-xl bg-[#EFE3D5] px-3 py-2 border border-[#DFCBB5]">
            <span className="block text-[#5B493B]">
              Pasti Jadi ({guaranteedDays} Hari)
            </span>
            <strong className="text-[#1E1916]">{estimatedReadyDate}</strong>
          </div>
        </div>
      )}
    </div>
  );
}
