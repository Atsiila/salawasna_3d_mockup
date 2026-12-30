import { AlertTriangle, CheckCircle2, Sparkles, XCircle } from 'lucide-react';
import { PRICING_CONFIG } from '../../data/pricingConfig';
import { PRINT_METHODS } from '../../data/printMethods';
import {
  FabricDefinition,
  PlacedArtwork,
  PrintMethodId,
} from '../../types/studio';
import { validatePlacedArtwork } from '../../utils/printValidator';

interface PrintMethodPanelProps {
  artwork: PlacedArtwork | null;
  fabric: FabricDefinition;
  colors: Record<string, string>;
  onChangeMethod: (artworkId: string, method: PrintMethodId) => void;
}

export function PrintMethodPanel({
  artwork,
  fabric,
  colors,
  onChangeMethod,
}: PrintMethodPanelProps) {
  if (!artwork) {
    return (
      <div className="space-y-3">
        <div>
          <h2 className="font-serif-editorial text-xl text-[#1E1916]">
            6 Metode Cetak &amp; Validasi Bahan
          </h2>
          <p className="text-xs text-[#6B5C52] mt-0.5">
            Unggah atau klik salah satu logo di kanvas untuk mengatur metode cetak dan melihat
            evaluasi kecocokan otomatis.
          </p>
        </div>

        <div className="space-y-2 max-h-[380px] overflow-y-auto pr-1">
          {PRINT_METHODS.map((pm) => (
            <div
              key={pm.id}
              className="rounded-2xl bg-white/80 border border-white p-3.5 space-y-1"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-[#1E1916]">
                  {pm.groupNumber}. {pm.name}
                </span>
                <span className="text-[11px] font-semibold text-[#7A5E42] tabular-nums">
                  +Rp {PRICING_CONFIG.printMethodBaseFee[pm.id].toLocaleString('id-ID')}/titik
                </span>
              </div>
              <p className="text-[11.5px] text-[#574B43] leading-snug">{pm.summary}</p>
            </div>
          ))}
        </div>
      </div>
    );
  }

  const validation = validatePlacedArtwork(artwork, fabric, colors);

  const badgeStyle =
    validation.severity === 'cocok'
      ? 'bg-[#EAF6E8] border-[#B6DDB0] text-[#1E5E1A]'
      : validation.severity === 'perhatian'
        ? 'bg-[#FEF4E4] border-[#F2D199] text-[#854D0E]'
        : 'bg-[#FEECEB] border-[#F2B8B5] text-[#9F2D20]';

  const StatusIcon =
    validation.severity === 'cocok'
      ? CheckCircle2
      : validation.severity === 'perhatian'
        ? AlertTriangle
        : XCircle;

  return (
    <div className="space-y-3.5">
      <div>
        <h2 className="font-serif-editorial text-xl text-[#1E1916]">
          Metode Cetak: {artwork.name}
        </h2>
        <p className="text-xs text-[#6B5C52] mt-0.5">
          Dipasang pada kain <strong>{fabric.name}</strong> ({artwork.widthCm}×
          {artwork.heightCm} cm).
        </p>
      </div>

      {/* Smart Validation Card */}
      <div className={`rounded-2xl border p-3.5 space-y-2 ${badgeStyle}`}>
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 text-xs font-bold">
            <StatusIcon className="w-4 h-4 shrink-0" />
            <span>Status Validasi: {validation.badgeText}</span>
          </span>
          {validation.quickFixLabel && validation.suggestedMethod && (
            <button
              type="button"
              onClick={() => onChangeMethod(artwork.id, validation.suggestedMethod!)}
              className="inline-flex items-center gap-1 rounded-full bg-[#1E1916] text-[#F7F0E8] px-3 py-1 text-[11px] font-semibold cursor-pointer shrink-0"
            >
              <Sparkles className="w-3 h-3 text-[#D4B492]" />
              <span>{validation.quickFixLabel}</span>
            </button>
          )}
        </div>
        <p className="text-[11.5px] leading-relaxed">{validation.reason}</p>
      </div>

      {/* 6 Print Methods Picker */}
      <div className="space-y-2 max-h-[340px] overflow-y-auto pr-1">
        {PRINT_METHODS.map((pm) => {
          const active = artwork.printMethod === pm.id;
          return (
            <button
              key={pm.id}
              type="button"
              onClick={() => onChangeMethod(artwork.id, pm.id)}
              className={`w-full text-left rounded-2xl p-3 border transition-all cursor-pointer ${
                active
                  ? 'bg-white border-[#1E1916] ring-1 ring-[#1E1916] shadow-xs'
                  : 'bg-white/75 border-white hover:bg-white'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-[#1E1916]">
                  {pm.groupNumber}. {pm.name}
                </span>
                <span className="text-[11px] font-semibold text-[#7A5E42] tabular-nums">
                  +Rp {PRICING_CONFIG.printMethodBaseFee[pm.id].toLocaleString('id-ID')}/titik
                </span>
              </div>
              <p className="text-[11px] text-[#574B43] mt-0.5 leading-snug">
                {pm.summary}
              </p>
            </button>
          );
        })}
      </div>
    </div>
  );
}
