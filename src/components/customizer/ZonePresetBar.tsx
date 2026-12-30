import { Eye, EyeOff, MapPin } from 'lucide-react';
import { PlacementZonePreset, ViewSide } from '../../types/studio';

interface ZonePresetBarProps {
  zones: PlacementZonePreset[];
  activeSide: ViewSide;
  hasSelectedArtwork: boolean;
  showSafeZone: boolean;
  onToggleSafeZone: () => void;
  onApplyZone: (zone: PlacementZonePreset) => void;
}

export function ZonePresetBar({
  zones,
  hasSelectedArtwork,
  showSafeZone,
  onToggleSafeZone,
  onApplyZone,
}: ZonePresetBarProps) {
  return (
    <div className="rounded-2xl bg-white/75 border border-white px-3.5 py-2.5 space-y-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 text-[11.5px] font-semibold text-[#574B43]">
          <MapPin className="w-3.5 h-3.5 text-[#8E6D4B]" />
          <span>
            {hasSelectedArtwork
              ? 'Pindah Cepat Logo Terpilih ke Zona (Skala cm):'
              : 'Zona Tempel Standar Konveksi (Skala cm):'}
          </span>
        </span>

        <button
          type="button"
          onClick={onToggleSafeZone}
          className="inline-flex items-center gap-1 rounded-full bg-white border border-[#E5D5C4] px-2.5 py-1 text-[11px] font-medium text-[#3C322B] hover:bg-[#F9F4EE] cursor-pointer"
        >
          {showSafeZone ? (
            <>
              <Eye className="w-3 h-3 text-[#8E6D4B]" />
              <span>Area Aman: Aktif</span>
            </>
          ) : (
            <>
              <EyeOff className="w-3 h-3 text-[#8E6D4B]" />
              <span>Area Aman: Mati</span>
            </>
          )}
        </button>
      </div>

      <div className="flex flex-wrap gap-1.5">
        {zones.map((zone) => (
          <button
            key={zone.id}
            type="button"
            onClick={() => onApplyZone(zone)}
            title={zone.hint}
            className="rounded-full bg-white hover:bg-[#1E1916] hover:text-[#F7F0E8] border border-[#E5D5C4] px-3 py-1 text-[11px] font-semibold text-[#3C322B] transition-colors cursor-pointer tabular-nums"
          >
            {zone.label} · {zone.defaultWidthCm}×{zone.defaultHeightCm} cm
          </button>
        ))}
      </div>
    </div>
  );
}
