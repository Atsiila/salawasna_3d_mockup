import { Shield } from 'lucide-react';
import { PatchConfig, PatchEdge, PatchShape, PlacedArtwork } from '../../types/studio';

interface PatchGeneratorPanelProps {
  artwork: PlacedArtwork | null;
  onUpdatePatch: (artworkId: string, patch: PatchConfig) => void;
}

const PATCH_SHAPES: { id: PatchShape; label: string }[] = [
  { id: 'circle', label: 'Lingkaran' },
  { id: 'oval', label: 'Oval' },
  { id: 'shield', label: 'Perisai' },
  { id: 'rounded_rect', label: 'Kotak' },
  { id: 'auto', label: 'Ikuti Gambar' },
];

const PATCH_EDGES: { id: PatchEdge; label: string }[] = [
  { id: 'merrow', label: 'Merrow Tebal' },
  { id: 'satin', label: 'Satin Stitch' },
  { id: 'laser_cut', label: 'Potongan Laser' },
];

export function PatchGeneratorPanel({
  artwork,
  onUpdatePatch,
}: PatchGeneratorPanelProps) {
  if (!artwork) {
    return (
      <div className="rounded-2xl bg-white/70 border border-white p-3.5 text-xs text-[#6B5C52]">
        Unggah atau pilih salah satu logo di kanvas untuk mengubahnya menjadi{' '}
        <strong>Patch / Emblem</strong> bertepi jahit.
      </div>
    );
  }

  const patch = artwork.patch;

  const update = (partial: Partial<PatchConfig>) => {
    onUpdatePatch(artwork.id, { ...patch, ...partial });
  };

  return (
    <div className="rounded-2xl bg-white/80 border border-white p-4 space-y-3">
      <div className="flex items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#1E1916]">
          <Shield className="w-4 h-4 text-[#8E6D4B]" />
          <span>Patch / Emblem Generator</span>
        </span>
        <button
          type="button"
          onClick={() => update({ enabled: !patch.enabled })}
          className={`rounded-full px-3 py-1 text-[11px] font-semibold cursor-pointer ${
            patch.enabled
              ? 'bg-[#1E1916] text-[#F7F0E8]'
              : 'bg-[#EFE3D5] text-[#3C322B]'
          }`}
        >
          {patch.enabled ? 'Patch Aktif' : 'Jadikan Patch'}
        </button>
      </div>

      {patch.enabled && (
        <div className="space-y-3 pt-1">
          {/* Gaya Tekstur Patch */}
          <div className="grid grid-cols-2 gap-2">
            {(
              [
                { id: 'bordir', label: 'Patch Bordir (Timbul)' },
                { id: 'woven', label: 'Patch Woven (Detail Rapat)' },
              ] as const
            ).map((st) => (
              <button
                key={st.id}
                type="button"
                onClick={() => update({ style: st.id })}
                className={`rounded-xl px-2.5 py-2 text-[11px] font-semibold border cursor-pointer ${
                  patch.style === st.id
                    ? 'bg-[#1E1916] text-[#F7F0E8] border-[#1E1916]'
                    : 'bg-white text-[#3C322B] border-[#DFCBB5]'
                }`}
              >
                {st.label}
              </button>
            ))}
          </div>

          {/* Bentuk Dasar Patch */}
          <div>
            <span className="block text-[11px] font-semibold text-[#574B43] mb-1">
              Bentuk Dasar Emblem
            </span>
            <div className="flex flex-wrap gap-1.5">
              {PATCH_SHAPES.map((sh) => (
                <button
                  key={sh.id}
                  type="button"
                  onClick={() => update({ shape: sh.id })}
                  className={`rounded-full px-2.5 py-1 text-[11px] font-medium cursor-pointer ${
                    patch.shape === sh.id
                      ? 'bg-[#1E1916] text-[#F7F0E8]'
                      : 'bg-white border border-[#DFCBB5] text-[#3C322B]'
                  }`}
                >
                  {sh.label}
                </button>
              ))}
            </div>
          </div>

          {/* Gaya Tepi Jahit */}
          <div>
            <span className="block text-[11px] font-semibold text-[#574B43] mb-1">
              Gaya Jahitan Tepi
            </span>
            <div className="grid grid-cols-3 gap-1.5">
              {PATCH_EDGES.map((ed) => (
                <button
                  key={ed.id}
                  type="button"
                  onClick={() => update({ edge: ed.id })}
                  className={`rounded-xl py-1.5 px-2 text-[11px] font-medium border cursor-pointer ${
                    patch.edge === ed.id
                      ? 'bg-[#1E1916] text-[#F7F0E8] border-[#1E1916]'
                      : 'bg-white border-[#DFCBB5] text-[#3C322B]'
                  }`}
                >
                  {ed.label}
                </button>
              ))}
            </div>
          </div>

          {/* Warna Benang Tepi & Latar Patch */}
          <div className="grid grid-cols-2 gap-3 pt-1">
            <label className="flex items-center gap-2 text-[11px] font-medium text-[#3C322B]">
              <input
                type="color"
                value={patch.borderColor}
                onChange={(e) => update({ borderColor: e.target.value })}
                className="w-7 h-7 rounded border border-[#DFCBB5] cursor-pointer"
              />
              <span>Benang Tepi</span>
            </label>
            <label className="flex items-center gap-2 text-[11px] font-medium text-[#3C322B]">
              <input
                type="color"
                value={patch.backingColor ?? '#F7F5F0'}
                onChange={(e) => update({ backingColor: e.target.value })}
                className="w-7 h-7 rounded border border-[#DFCBB5] cursor-pointer"
              />
              <span>Latar Patch</span>
            </label>
          </div>
        </div>
      )}
    </div>
  );
}
