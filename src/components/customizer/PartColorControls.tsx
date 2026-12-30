import { useEffect, useState } from 'react';
import { Check, Pipette, Redo2, Undo2 } from 'lucide-react';
import {
  COLLAR_STYLE_LABELS,
  CONVECTION_COLOR_PALETTE,
  GARMENT_PART_LABELS,
  POCKET_STYLE_LABELS,
  SLEEVE_STYLE_LABELS,
} from '../../data/garments';
import { FabricSwatch } from '../../data/salawasnaData';
import {
  CollarStyle,
  CustomDesignState,
  GarmentModelDefinition,
  GarmentPartKey,
  PocketStyle,
  SleeveStyle,
} from '../../types/studio';

interface PartColorControlsProps {
  design: CustomDesignState;
  modelDef: GarmentModelDefinition;
  activePartKey: GarmentPartKey;
  catalogSwatches: FabricSwatch[];
  canUndo: boolean;
  canRedo: boolean;
  onSelectPart: (part: GarmentPartKey) => void;
  onChangeColor: (part: GarmentPartKey, hex: string) => void;
  onApplyAllBody: (hex: string) => void;
  onUpdateConstruction: (patch: Partial<CustomDesignState>) => void;
  onUndo: () => void;
  onRedo: () => void;
}

const HEX_6_REGEX = /^#[0-9A-Fa-f]{6}$/;
const HEX_3_REGEX = /^#[0-9A-Fa-f]{3}$/;

export function PartColorControls({
  design,
  modelDef,
  activePartKey,
  catalogSwatches,
  canUndo,
  canRedo,
  onSelectPart,
  onChangeColor,
  onApplyAllBody,
  onUpdateConstruction,
  onUndo,
  onRedo,
}: PartColorControlsProps) {
  const activeHex = design.colors[activePartKey];
  const [hexDraft, setHexDraft] = useState(activeHex.toUpperCase());
  const [hexInvalid, setHexInvalid] = useState(false);

  // Sinkronkan kotak input #HEX setiap kali bagian aktif atau warnanya berubah dari swatch/picker/undo
  useEffect(() => {
    setHexDraft(activeHex.toUpperCase());
    setHexInvalid(false);
  }, [activePartKey, activeHex]);

  const handleHexInputChange = (raw: string) => {
    // Izinkan user mengetik dengan atau tanpa '#', batasi karakter heksadesimal
    const stripped = raw.replace(/[^0-9A-Fa-f#]/g, '');
    const withoutHashes = stripped.replace(/#/g, '').slice(0, 6).toUpperCase();
    const formatted = `#${withoutHashes}`;
    setHexDraft(formatted);

    if (HEX_6_REGEX.test(formatted)) {
      setHexInvalid(false);
      if (formatted.toLowerCase() !== activeHex.toLowerCase()) {
        onChangeColor(activePartKey, formatted);
      }
    } else {
      setHexInvalid(withoutHashes.length > 0 && withoutHashes.length < 6);
    }
  };

  const handleHexInputBlur = () => {
    if (HEX_6_REGEX.test(hexDraft)) {
      setHexInvalid(false);
      return;
    }
    // Ekspansi otomatis shorthand 3-digit (#ABC -> #AABBCC) bila user menekan keluar/Enter
    if (HEX_3_REGEX.test(hexDraft)) {
      const r = hexDraft[1];
      const g = hexDraft[2];
      const b = hexDraft[3];
      const expanded = `#${r}${r}${g}${g}${b}${b}`.toUpperCase();
      setHexDraft(expanded);
      setHexInvalid(false);
      onChangeColor(activePartKey, expanded);
      return;
    }
    // Kembalikan ke warna valid terakhir bila belum lengkap
    setHexDraft(activeHex.toUpperCase());
    setHexInvalid(false);
  };

  const matchedPreset = CONVECTION_COLOR_PALETTE.find(
    (c) => c.hex.toLowerCase() === activeHex.toLowerCase()
  );

  return (
    <div className="space-y-4">
      <div className="flex items-start justify-between gap-2">
        <div>
          <h2 className="font-serif-editorial text-xl text-[#1E1916]">
            Warna Bagian &amp; Konstruksi {modelDef.shortLabel}
          </h2>
          <p className="text-xs text-[#6B5C52] mt-0.5">
            Pilih bagian baju lalu atur warna kain &amp; model jahitannya.
          </p>
        </div>

        {/* Undo / Redo Buttons */}
        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={onUndo}
            disabled={!canUndo}
            title="Urungkan perubahan (Undo)"
            aria-label="Undo"
            className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-white border border-[#DFCBB5] text-[#1E1916] disabled:opacity-35 hover:bg-[#F9F4EE] focus-visible:ring-2 focus-visible:ring-[#1E1916] cursor-pointer"
          >
            <Undo2 className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={onRedo}
            disabled={!canRedo}
            title="Ulangi perubahan (Redo)"
            aria-label="Redo"
            className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-white border border-[#DFCBB5] text-[#1E1916] disabled:opacity-35 hover:bg-[#F9F4EE] focus-visible:ring-2 focus-visible:ring-[#1E1916] cursor-pointer"
          >
            <Redo2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Part Selector Pills */}
      <div>
        <span className="block text-xs font-semibold text-[#3C322B] mb-1.5">
          Bagian yang Diwarnai:
        </span>
        <div className="flex flex-wrap gap-1.5">
          {(Object.keys(GARMENT_PART_LABELS) as GarmentPartKey[]).map((part) => {
            const active = activePartKey === part;
            return (
              <button
                key={part}
                type="button"
                onClick={() => onSelectPart(part)}
                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium border transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#1E1916] text-[#F7F0E8] border-[#1E1916]'
                    : 'bg-white/80 text-[#3C322B] border-white hover:bg-white'
                }`}
              >
                <span
                  style={{ backgroundColor: design.colors[part] }}
                  className="w-3 h-3 rounded-full border border-black/15"
                />
                <span>{GARMENT_PART_LABELS[part]}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Swatch dari SalawasnaStore Katalog */}
      {catalogSwatches.length > 0 && (
        <div className="rounded-2xl bg-white/75 border border-white p-3.5 space-y-2">
          <span className="block text-[11.5px] font-semibold text-[#7A5E42]">
            Swatch Resmi dari Katalog Admin:
          </span>
          <div className="flex flex-wrap gap-2">
            {catalogSwatches.map((sw) => (
              <button
                key={sw.name}
                type="button"
                onClick={() => onChangeColor(activePartKey, sw.color)}
                className="inline-flex items-center gap-2 rounded-full bg-white border border-[#E5D5C4] px-3 py-1 text-xs font-medium hover:border-[#1E1916] cursor-pointer"
              >
                <span
                  style={{ backgroundColor: sw.color }}
                  className="w-3.5 h-3.5 rounded-full border border-black/15"
                />
                <span>{sw.name}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* 30 Swatch Bulat Kain Konveksi Populer + Tombol Bulat Color Picker + Input #HEX */}
      <div className="rounded-2xl bg-white/65 border border-white p-3.5 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div>
            <span className="block text-xs font-semibold text-[#3C322B]">
              Palet Kain Konveksi ({CONVECTION_COLOR_PALETTE.length} Warna):
            </span>
            <span className="block text-[11px] text-[#6B5C52]">
              {GARMENT_PART_LABELS[activePartKey]}:{' '}
              <strong className="text-[#1E1916]">
                {matchedPreset ? matchedPreset.name : 'Warna Kustom'}
              </strong>
            </span>
          </div>
          <button
            type="button"
            onClick={() => onApplyAllBody(activeHex)}
            className="text-[11px] font-semibold text-[#7A5E42] hover:underline cursor-pointer shrink-0"
          >
            Samakan Seluruh Badan
          </button>
        </div>

        {/* Grid Lingkaran Warna + Tombol Lingkaran Color Picker Bebas */}
        <div className="flex flex-wrap items-center gap-2">
          {CONVECTION_COLOR_PALETTE.map((col) => {
            const selected = activeHex.toLowerCase() === col.hex.toLowerCase();
            return (
              <button
                key={col.hex}
                type="button"
                onClick={() => onChangeColor(activePartKey, col.hex)}
                title={`${col.name} (${col.hex})`}
                aria-label={`Warna ${col.name}`}
                style={{ backgroundColor: col.hex }}
                className={`relative h-8 w-8 rounded-full swatch-weave flex items-center justify-center transition-transform focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E1916] cursor-pointer ${
                  selected
                    ? 'ring-2 ring-[#1E1916] ring-offset-2 ring-offset-[#F6EFE8] scale-110'
                    : 'border border-black/15 hover:scale-110'
                }`}
              >
                {selected && (
                  <Check
                    className={`w-3.5 h-3.5 stroke-[2.6] ${
                      col.isDark ? 'text-white' : 'text-[#1E1916]'
                    }`}
                  />
                )}
              </button>
            );
          })}

          {/* Tombol Bulat Custom Color Picker */}
          <label
            title="Pilih warna bebas (Custom Color Picker)"
            className={`relative h-8 w-8 rounded-full p-[2px] flex items-center justify-center transition-transform hover:scale-110 focus-within:ring-2 focus-within:ring-[#1E1916] focus-within:ring-offset-2 focus-within:ring-offset-[#F6EFE8] cursor-pointer ${
              !matchedPreset
                ? 'ring-2 ring-[#1E1916] ring-offset-2 ring-offset-[#F6EFE8] scale-110'
                : ''
            }`}
            style={{
              background:
                'conic-gradient(from 90deg, #E11D48, #F59E0B, #10B981, #0EA5E9, #6366F1, #EC4899, #E11D48)',
            }}
          >
            <span className="h-full w-full rounded-full bg-white/92 flex items-center justify-center text-[#1E1916]">
              <Pipette className="w-3.5 h-3.5" />
            </span>
            <input
              type="color"
              aria-label={`Pilih warna bebas untuk ${GARMENT_PART_LABELS[activePartKey]}`}
              value={HEX_6_REGEX.test(activeHex) ? activeHex : '#1E1916'}
              onChange={(e) => onChangeColor(activePartKey, e.target.value.toUpperCase())}
              className="sr-only"
            />
          </label>
        </div>

        {/* Input Box Kode Warna #HEX yang Bisa Diketik Langsung */}
        <div className="pt-1 flex flex-wrap items-center justify-between gap-2 border-t border-[#1E1916]/8">
          <label
            htmlFor="studio-part-hex-input"
            className="text-xs font-medium text-[#574B43]"
          >
            Kode Warna <strong className="text-[#1E1916]">#HEX</strong>:
          </label>

          <div className="flex items-center gap-2">
            <span
              aria-hidden="true"
              style={{ backgroundColor: activeHex }}
              className="h-7 w-7 rounded-full border border-black/15 shadow-2xs shrink-0"
            />
            <input
              id="studio-part-hex-input"
              type="text"
              inputMode="text"
              spellCheck={false}
              maxLength={7}
              value={hexDraft}
              onChange={(e) => handleHexInputChange(e.target.value)}
              onBlur={handleHexInputBlur}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.currentTarget.blur();
                } else if (e.key === 'Escape') {
                  setHexDraft(activeHex.toUpperCase());
                  setHexInvalid(false);
                }
              }}
              placeholder="#1F2A3C"
              aria-label={`Ketik kode warna HEX untuk ${GARMENT_PART_LABELS[activePartKey]}`}
              className={`w-28 rounded-xl bg-white px-3 py-1.5 font-mono text-xs font-semibold uppercase tracking-wider text-[#1E1916] border transition-colors focus:outline-none focus:ring-2 ${
                hexInvalid
                  ? 'border-[#C2410C] focus:ring-[#C2410C]/30'
                  : 'border-[#DFCBB5] focus:border-[#1E1916] focus:ring-[#1E1916]/15'
              }`}
            />
          </div>
        </div>

        {hexInvalid && (
          <p className="text-[11px] text-[#C2410C]">
            Masukkan 6 digit kode warna HEX (contoh: <span className="font-mono">#1B263B</span>).
          </p>
        )}
      </div>

      {/* Pilihan Kerah, Lengan, Saku */}
      <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-1 gap-3 pt-2 border-t border-[#1E1916]/10">
        <div>
          <label
            htmlFor="studio-collar-select"
            className="block text-xs font-semibold text-[#3C322B] mb-1"
          >
            Model Kerah
          </label>
          <select
            id="studio-collar-select"
            value={design.collar}
            onChange={(e) =>
              onUpdateConstruction({ collar: e.target.value as CollarStyle })
            }
            className="w-full rounded-xl bg-white border border-[#DFCBB5] px-3 py-2 text-xs font-medium cursor-pointer"
          >
            {modelDef.allowedCollars.map((c) => (
              <option key={c} value={c}>
                {COLLAR_STYLE_LABELS[c]}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor="studio-sleeve-select"
            className="block text-xs font-semibold text-[#3C322B] mb-1"
          >
            Model Lengan
          </label>
          <select
            id="studio-sleeve-select"
            value={design.sleeve}
            onChange={(e) =>
              onUpdateConstruction({ sleeve: e.target.value as SleeveStyle })
            }
            className="w-full rounded-xl bg-white border border-[#DFCBB5] px-3 py-2 text-xs font-medium cursor-pointer"
          >
            {modelDef.allowedSleeves.map((s) => (
              <option key={s} value={s}>
                {SLEEVE_STYLE_LABELS[s]}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor="studio-pocket-select"
            className="block text-xs font-semibold text-[#3C322B] mb-1"
          >
            Pilihan Saku
          </label>
          <select
            id="studio-pocket-select"
            value={design.pocket}
            onChange={(e) =>
              onUpdateConstruction({ pocket: e.target.value as PocketStyle })
            }
            className="w-full rounded-xl bg-white border border-[#DFCBB5] px-3 py-2 text-xs font-medium cursor-pointer"
          >
            {modelDef.allowedPockets.map((pk) => (
              <option key={pk} value={pk}>
                {POCKET_STYLE_LABELS[pk]}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Fitur Konstruksi Tambahan */}
      <div className="flex flex-wrap gap-2 pt-1">
        {modelDef.supportsEpaulette && (
          <button
            type="button"
            onClick={() =>
              onUpdateConstruction({ hasEpaulette: !design.hasEpaulette })
            }
            className={`rounded-full px-3 py-1.5 text-xs font-medium border cursor-pointer ${
              design.hasEpaulette
                ? 'bg-[#1E1916] text-[#F7F0E8] border-[#1E1916]'
                : 'bg-white text-[#4E4239] border-[#DFCBB5]'
            }`}
          >
            Lidah Bahu (Epaulette)
          </button>
        )}
        {modelDef.supportsBackVent && (
          <button
            type="button"
            onClick={() =>
              onUpdateConstruction({ hasBackVent: !design.hasBackVent })
            }
            className={`rounded-full px-3 py-1.5 text-xs font-medium border cursor-pointer ${
              design.hasBackVent
                ? 'bg-[#1E1916] text-[#F7F0E8] border-[#1E1916]'
                : 'bg-white text-[#4E4239] border-[#DFCBB5]'
            }`}
          >
            Ventilasi Punggung (Airflow)
          </button>
        )}
        {modelDef.supportsPenSlot && (
          <button
            type="button"
            onClick={() =>
              onUpdateConstruction({ hasPenSlot: !design.hasPenSlot })
            }
            className={`rounded-full px-3 py-1.5 text-xs font-medium border cursor-pointer ${
              design.hasPenSlot
                ? 'bg-[#1E1916] text-[#F7F0E8] border-[#1E1916]'
                : 'bg-white text-[#4E4239] border-[#DFCBB5]'
            }`}
          >
            Slot Selipan Pulpen
          </button>
        )}
      </div>
    </div>
  );
}
