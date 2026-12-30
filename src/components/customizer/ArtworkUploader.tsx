import React, { useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Copy,
  Crop,
  Eraser,
  FlipHorizontal2,
  ImagePlus,
  Loader2,
  RotateCcw,
  Trash2,
  X,
} from 'lucide-react';
import { removeArtworkBackground } from '../../services/bgRemovalService';
import { PlacementZonePreset, PlacedArtwork, ViewSide } from '../../types/studio';
import {
  applyCroppedShapeToDataUrl,
  CropShapeMode,
  fileToCompressedArtworkDataUrl,
  validateArtworkFile,
} from '../../utils/artworkEffects';

interface ArtworkUploaderProps {
  artworks: PlacedArtwork[];
  activeSide: ViewSide;
  zones: PlacementZonePreset[];
  selectedArtworkId: string | null;
  onAddArtwork: (artwork: PlacedArtwork) => void;
  onSelectArtwork: (id: string | null) => void;
  onUpdateArtwork: (id: string, patch: Partial<PlacedArtwork>) => void;
  onDuplicateArtwork: (id: string) => void;
  onMoveArtworkLayer: (id: string, direction: 'up' | 'down') => void;
  onDeleteArtwork: (id: string) => void;
}

const CROP_SHAPES: { id: CropShapeMode; label: string }[] = [
  { id: 'free', label: 'Bebas' },
  { id: 'square', label: '1:1 Kotak' },
  { id: 'circle', label: 'Lingkaran' },
  { id: 'oval', label: 'Oval' },
  { id: 'shield', label: 'Perisai' },
];

export function ArtworkUploader({
  artworks,
  activeSide,
  zones,
  selectedArtworkId,
  onAddArtwork,
  onSelectArtwork,
  onUpdateArtwork,
  onDuplicateArtwork,
  onMoveArtworkLayer,
  onDeleteArtwork,
}: ArtworkUploaderProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const abortCtrlRef = useRef<AbortController | null>(null);

  const [uploadError, setUploadError] = useState<string | null>(null);
  const [isReadingFile, setIsReadingFile] = useState(false);

  // Crop modal state
  const [cropOpen, setCropOpen] = useState(false);
  const [cropShape, setCropShape] = useState<CropShapeMode>('square');
  const [cropZoom, setCropZoom] = useState(1);
  const [cropRotation, setCropRotation] = useState(0);

  // Background removal state
  const [bgLoading, setBgLoading] = useState(false);
  const [bgProgressText, setBgProgressText] = useState('');
  const [bgPercent, setBgPercent] = useState(0);
  const [bgMessage, setBgMessage] = useState<string | null>(null);

  const selectedArtwork = artworks.find((a) => a.id === selectedArtworkId) ?? null;

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    setUploadError(null);
    setBgMessage(null);

    const check = validateArtworkFile(file);
    if (!check.valid) {
      setUploadError(check.error ?? 'File tidak valid.');
      return;
    }

    try {
      setIsReadingFile(true);
      const { dataUrl, aspectRatio, hasGradientOrPhoto } =
        await fileToCompressedArtworkDataUrl(file);

      const defaultZone =
        zones.find((z) => z.side === activeSide) ?? zones[0];
      const targetW = defaultZone?.defaultWidthCm ?? 8;
      const targetH = Math.max(
        1.5,
        Math.round((targetW / Math.max(0.25, aspectRatio)) * 10) / 10
      );

      const newArt: PlacedArtwork = {
        id: `art-${Date.now()}`,
        name: file.name.replace(/\.[^.]+$/, '').slice(0, 32) || 'Logo Kustom',
        side: activeSide,
        src: dataUrl,
        originalSrc: dataUrl,
        x: defaultZone?.x ?? 0.5,
        y: defaultZone?.y ?? 0.36,
        widthCm: targetW,
        heightCm: Math.min(targetH, defaultZone?.maxHeightCm ?? 12),
        rotation: 0,
        flipX: false,
        printMethod: hasGradientOrPhoto ? 'dtf' : 'bordir',
        hasGradientOrPhoto,
        patch: {
          enabled: false,
          shape: 'shield',
          edge: 'merrow',
          borderColor: '#1E1916',
          backingColor: '#F7F5F0',
          style: 'bordir',
        },
      };

      onAddArtwork(newArt);
      onSelectArtwork(newArt.id);
    } catch {
      setUploadError('Gagal memproses file gambar. Pastikan file tidak rusak.');
    } finally {
      setIsReadingFile(false);
    }
  };

  const handleApplyCrop = async () => {
    if (!selectedArtwork) return;
    const res = await applyCroppedShapeToDataUrl(selectedArtwork.originalSrc, {
      shape: cropShape,
      zoom: cropZoom,
      rotationDeg: cropRotation,
      offsetX: 0,
      offsetY: 0,
    });
    const nextHeight =
      Math.round(selectedArtwork.widthCm * res.heightRatio * 10) / 10;
    onUpdateArtwork(selectedArtwork.id, {
      src: res.dataUrl,
      heightCm: Math.max(1.5, nextHeight),
    });
    setCropOpen(false);
  };

  const handleRemoveBg = async () => {
    if (!selectedArtwork || bgLoading) return;
    setBgMessage(null);
    setBgLoading(true);
    setBgPercent(10);
    setBgProgressText('Menyiapkan penghapus background...');

    const controller = new AbortController();
    abortCtrlRef.current = controller;

    const result = await removeArtworkBackground(selectedArtwork.src, {
      signal: controller.signal,
      onProgress: (text, pct) => {
        setBgProgressText(text);
        setBgPercent(pct);
      },
    });

    setBgLoading(false);
    abortCtrlRef.current = null;

    if (result.cancelled) {
      setBgMessage('Proses hapus background dibatalkan. Gambar tetap utuh.');
      return;
    }

    if (result.ok && result.dataUrl) {
      onUpdateArtwork(selectedArtwork.id, { src: result.dataUrl });
      setBgMessage('Background berhasil dihapus! Anda bisa mengembalikan ke asli kapan saja.');
    } else {
      setBgMessage(
        result.error ??
          'Gagal menghapus background. Anda tetap dapat memakai gambar asli.'
      );
    }
  };

  const handleCancelBg = () => {
    abortCtrlRef.current?.abort();
  };

  const handleRestoreOriginal = () => {
    if (!selectedArtwork) return;
    onUpdateArtwork(selectedArtwork.id, { src: selectedArtwork.originalSrc });
    setBgMessage('Gambar dikembalikan ke versi asli saat diunggah.');
  };

  return (
    <div className="space-y-4">
      <input
        ref={fileInputRef}
        type="file"
        accept="image/png,image/jpeg,image/webp,image/svg+xml"
        onChange={handleFileChange}
        className="hidden"
      />

      <div>
        <h2 className="font-serif-editorial text-xl text-[#1E1916]">
          Upload Logo, Pangkas &amp; Hapus Background
        </h2>
        <p className="text-xs text-[#6B5C52] mt-0.5">
          Cocok untuk logo SMK, kampus, komunitas, atau perusahaan (PNG/JPG/WEBP/SVG, maks 5 MB).
        </p>
      </div>

      {/* Upload Button */}
      <button
        type="button"
        disabled={isReadingFile}
        onClick={() => fileInputRef.current?.click()}
        className="w-full rounded-2xl border border-dashed border-[#8E6D4B] bg-white/80 hover:bg-white p-4 flex items-center justify-center gap-2.5 text-xs sm:text-[13px] font-semibold text-[#1E1916] transition-colors cursor-pointer"
      >
        {isReadingFile ? (
          <>
            <Loader2 className="w-4 h-4 animate-spin text-[#8E6D4B]" />
            <span>Memproses &amp; mengoptimasi logo...</span>
          </>
        ) : (
          <>
            <ImagePlus className="w-4 h-4 text-[#8E6D4B]" />
            <span>Pilih &amp; Tempel Logo ke Sisi Aktif</span>
          </>
        )}
      </button>

      {uploadError && (
        <div className="rounded-xl bg-[#FEECEB] border border-[#F2B8B5] px-3 py-2 text-xs font-medium text-[#9F2D20]">
          {uploadError}
        </div>
      )}

      {/* Selected Artwork Tools */}
      {selectedArtwork && (
        <div className="rounded-2xl bg-white/85 border border-white p-4 space-y-3 shadow-2xs">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5 min-w-0">
              <img
                src={selectedArtwork.src}
                alt={selectedArtwork.name}
                className="w-10 h-10 rounded-xl object-contain bg-[#F3E9DF] border border-[#E5D5C4] p-1 shrink-0"
              />
              <div className="min-w-0">
                <p className="text-xs font-semibold text-[#1E1916] truncate">
                  {selectedArtwork.name}
                </p>
                <p className="text-[11px] text-[#6B5C52] tabular-nums">
                  {selectedArtwork.widthCm} × {selectedArtwork.heightCm} cm · Rotasi{' '}
                  {selectedArtwork.rotation}°
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                onClick={() =>
                  onUpdateArtwork(selectedArtwork.id, {
                    flipX: !selectedArtwork.flipX,
                  })
                }
                title="Balik Horizontal (Flip)"
                aria-label="Balik Horizontal"
                className="p-1.5 rounded-lg bg-[#FAF6F1] hover:bg-[#EFE3D5] border border-[#E5D5C4] cursor-pointer"
              >
                <FlipHorizontal2 className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => onDuplicateArtwork(selectedArtwork.id)}
                title="Duplikat Logo"
                aria-label="Duplikat Logo"
                className="p-1.5 rounded-lg bg-[#FAF6F1] hover:bg-[#EFE3D5] border border-[#E5D5C4] cursor-pointer"
              >
                <Copy className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => onDeleteArtwork(selectedArtwork.id)}
                title="Hapus Logo"
                aria-label="Hapus Logo"
                className="p-1.5 rounded-lg bg-[#FAF6F1] hover:bg-[#FEECEB] border border-[#E6C5C2] text-[#9F2D20] cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Crop & Auto Remove Background Action Row */}
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setCropOpen((prev) => !prev)}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-white hover:bg-[#F9F4EE] border border-[#DFCBB5] px-3 py-2 text-xs font-semibold text-[#1E1916] cursor-pointer"
            >
              <Crop className="w-3.5 h-3.5 text-[#8E6D4B]" />
              <span>Crop / Pangkas</span>
            </button>

            <button
              type="button"
              disabled={bgLoading}
              onClick={handleRemoveBg}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#1E1916] hover:bg-[#2E2621] disabled:opacity-60 text-[#F7F0E8] px-3 py-2 text-xs font-semibold cursor-pointer"
            >
              {bgLoading ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Eraser className="w-3.5 h-3.5 text-[#D4B492]" />
              )}
              <span>Hapus Background</span>
            </button>
          </div>

          {/* Progress Bar saat Auto Remove BG berjalan */}
          {bgLoading && (
            <div className="rounded-xl bg-[#FAF6F1] border border-[#E5D5C4] p-3 space-y-2">
              <div className="flex items-center justify-between text-[11px]">
                <span className="font-medium text-[#3C322B]">{bgProgressText}</span>
                <span className="font-semibold tabular-nums">{bgPercent}%</span>
              </div>
              <div className="h-1.5 w-full rounded-full bg-[#E5D5C4] overflow-hidden">
                <div
                  style={{ width: `${bgPercent}%` }}
                  className="h-full bg-[#1E1916] transition-all duration-300"
                />
              </div>
              <button
                type="button"
                onClick={handleCancelBg}
                className="text-[11px] font-semibold text-[#9F2D20] hover:underline cursor-pointer"
              >
                Batalkan &amp; Pakai Gambar Asli
              </button>
            </div>
          )}

          {bgMessage && (
            <div className="rounded-xl bg-[#EFE3D5]/70 border border-white px-3 py-2 text-[11px] text-[#3C322B] flex items-center justify-between gap-2">
              <span>{bgMessage}</span>
              {selectedArtwork.src !== selectedArtwork.originalSrc && (
                <button
                  type="button"
                  onClick={handleRestoreOriginal}
                  className="inline-flex items-center gap-1 font-semibold text-[#1E1916] hover:underline shrink-0 cursor-pointer"
                >
                  <RotateCcw className="w-3 h-3" />
                  Asli
                </button>
              )}
            </div>
          )}

          {/* Inline Crop Editor */}
          {cropOpen && (
            <div className="rounded-xl bg-[#FAF6F1] border border-[#DFCBB5] p-3 space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-[11.5px] font-bold text-[#1E1916]">
                  Pangkas Bentuk &amp; Orientasi
                </span>
                <button
                  type="button"
                  onClick={() => setCropOpen(false)}
                  aria-label="Tutup panel crop"
                  className="text-[#6B5C52] hover:text-[#1E1916] cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {CROP_SHAPES.map((cs) => (
                  <button
                    key={cs.id}
                    type="button"
                    onClick={() => setCropShape(cs.id)}
                    className={`rounded-full px-2.5 py-1 text-[11px] font-medium cursor-pointer ${
                      cropShape === cs.id
                        ? 'bg-[#1E1916] text-[#F7F0E8]'
                        : 'bg-white border border-[#DFCBB5] text-[#3C322B]'
                    }`}
                  >
                    {cs.label}
                  </button>
                ))}
              </div>
              <div className="grid grid-cols-2 gap-2 text-[11px]">
                <label className="block">
                  <span className="font-medium text-[#574B43]">
                    Zoom ({cropZoom.toFixed(1)}×)
                  </span>
                  <input
                    type="range"
                    min={1}
                    max={2.4}
                    step={0.1}
                    value={cropZoom}
                    onChange={(e) => setCropZoom(Number(e.target.value))}
                    className="w-full accent-[#1E1916]"
                  />
                </label>
                <label className="block">
                  <span className="font-medium text-[#574B43]">
                    Putar ({cropRotation}°)
                  </span>
                  <input
                    type="range"
                    min={-180}
                    max={180}
                    step={5}
                    value={cropRotation}
                    onChange={(e) => setCropRotation(Number(e.target.value))}
                    className="w-full accent-[#1E1916]"
                  />
                </label>
              </div>
              <button
                type="button"
                onClick={handleApplyCrop}
                className="w-full rounded-xl bg-[#1E1916] text-[#F7F0E8] py-2 text-xs font-semibold cursor-pointer"
              >
                Terapkan Hasil Pangkas
              </button>
            </div>
          )}

          {/* Manual Size Input (cm) */}
          <div className="grid grid-cols-3 gap-2 pt-1 border-t border-[#1E1916]/10 text-[11px]">
            <label className="block">
              <span className="font-medium text-[#574B43]">Lebar (cm)</span>
              <input
                type="number"
                min={1.5}
                max={34}
                step={0.5}
                value={selectedArtwork.widthCm}
                onChange={(e) =>
                  onUpdateArtwork(selectedArtwork.id, {
                    widthCm: Math.max(1.5, Math.min(34, Number(e.target.value) || 2)),
                  })
                }
                className="mt-0.5 w-full rounded-lg bg-[#FAF6F1] border border-[#DFCBB5] px-2 py-1 text-xs font-semibold tabular-nums"
              />
            </label>
            <label className="block">
              <span className="font-medium text-[#574B43]">Tinggi (cm)</span>
              <input
                type="number"
                min={1.5}
                max={38}
                step={0.5}
                value={selectedArtwork.heightCm}
                onChange={(e) =>
                  onUpdateArtwork(selectedArtwork.id, {
                    heightCm: Math.max(1.5, Math.min(38, Number(e.target.value) || 2)),
                  })
                }
                className="mt-0.5 w-full rounded-lg bg-[#FAF6F1] border border-[#DFCBB5] px-2 py-1 text-xs font-semibold tabular-nums"
              />
            </label>
            <label className="block">
              <span className="font-medium text-[#574B43]">Rotasi (°)</span>
              <input
                type="number"
                min={-180}
                max={180}
                step={1}
                value={selectedArtwork.rotation}
                onChange={(e) =>
                  onUpdateArtwork(selectedArtwork.id, {
                    rotation: Number(e.target.value) || 0,
                  })
                }
                className="mt-0.5 w-full rounded-lg bg-[#FAF6F1] border border-[#DFCBB5] px-2 py-1 text-xs font-semibold tabular-nums"
              />
            </label>
          </div>
        </div>
      )}

      {/* Layer List Across Active Side */}
      {artworks.length > 0 && (
        <div className="space-y-1.5">
          <span className="block text-[11px] font-bold uppercase tracking-[0.05em] text-[#7A5E42]">
            Daftar Logo Terpasang ({artworks.length})
          </span>
          <div className="space-y-1.5 max-h-40 overflow-y-auto pr-1">
            {artworks.map((art, idx) => {
              const isSelected = art.id === selectedArtworkId;
              return (
                <div
                  key={art.id}
                  onClick={() => onSelectArtwork(art.id)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      onSelectArtwork(art.id);
                    }
                  }}
                  className={`rounded-xl px-3 py-2 border flex items-center justify-between gap-2 cursor-pointer ${
                    isSelected
                      ? 'bg-white border-[#1E1916] shadow-2xs'
                      : 'bg-white/65 border-white hover:bg-white'
                  }`}
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <img
                      src={art.src}
                      alt={art.name}
                      className="w-7 h-7 rounded-lg object-contain bg-[#F3E9DF]"
                    />
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-[#1E1916] truncate">
                        {art.name}
                      </p>
                      <p className="text-[10.5px] text-[#6B5C52] tabular-nums">
                        {art.side} · {art.widthCm}×{art.heightCm} cm
                      </p>
                    </div>
                  </div>
                  <div
                    className="flex items-center gap-0.5"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <button
                      type="button"
                      disabled={idx === 0}
                      onClick={() => onMoveArtworkLayer(art.id, 'up')}
                      aria-label="Naikkan layer"
                      className="p-1 rounded hover:bg-[#EFE3D5] disabled:opacity-30 cursor-pointer"
                    >
                      <ArrowUp className="w-3 h-3" />
                    </button>
                    <button
                      type="button"
                      disabled={idx === artworks.length - 1}
                      onClick={() => onMoveArtworkLayer(art.id, 'down')}
                      aria-label="Turunkan layer"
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
      )}
    </div>
  );
}
