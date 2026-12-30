import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type Konva from 'konva';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  Box,
  CalendarCheck2,
  Camera,
  ChevronDown,
  FileSpreadsheet,
  ImagePlus,
  Layers,
  Loader2,
  Palette,
  PenTool,
  RotateCcw,
  Shirt,
  Sparkles,
  Stamp,
  X,
} from 'lucide-react';
import { useSalawasnaStore } from '../../context/SalawasnaStore';
import { getFabricById, getFabricsForModel } from '../../data/fabrics';
import { GARMENT_MODELS, getGarmentModelById } from '../../data/garments';
import {
  parseCustomizerSearchParams,
  resolveStudioCmsContext,
} from '../../services/studioCmsBridge';
import {
  CustomDesignState,
  CustomQuoteSummary,
  GarmentModelId,
  GarmentPartKey,
  PatchConfig,
  PlacementZonePreset,
  PlacedArtwork,
  PrintMethodId,
  ViewSide,
} from '../../types/studio';
import { calculateWholesalePricing } from '../../utils/pricingCalculator';
import { detectWebGLSupport } from '../../utils/webglSupport';
import { SalawasnaLogoMark, TailorStar } from '../BrandIcons';
import { ArtworkUploader } from './ArtworkUploader';
import { FabricSelector } from './FabricSelector';
import { PartColorControls } from './PartColorControls';
import { PatchGeneratorPanel } from './PatchGeneratorPanel';
import { PriceEstimatorBar } from './PriceEstimatorBar';
import { PrintMethodPanel } from './PrintMethodPanel';
import { RosterSizeManager } from './RosterSizeManager';
import { CapturedSnapshots, SpecSheetPrintView } from './SpecSheetPrintView';
import { WebGLErrorBoundary } from './WebGLErrorBoundary';
import { ZonePresetBar } from './ZonePresetBar';

const GarmentCanvas2D = lazy(() =>
  import('./GarmentCanvas2D').then((m) => ({ default: m.GarmentCanvas2D }))
);

const GarmentViewer3D = lazy(() => import('./GarmentViewer3D'));

export interface CustomizerStudioProps {
  searchQuery?: string;
  onBackToStorefront: () => void;
  onOpenQuote: (
    defaultTopic?: string,
    customDesignSummary?: CustomQuoteSummary
  ) => void;
}

type StudioControlTab = 'parts' | 'fabric' | 'artwork' | 'print' | 'roster';

const STUDIO_DRAFT_KEY = 'salawasna_studio_draft_v1';
const MAX_DRAFT_CHARS = 2_400_000;

const VIEW_SIDE_LABELS: { id: ViewSide; label: string }[] = [
  { id: 'front', label: 'Tampak Depan' },
  { id: 'back', label: 'Tampak Belakang' },
  { id: 'left_sleeve', label: 'Lengan Kiri' },
  { id: 'right_sleeve', label: 'Lengan Kanan' },
];

function createInitialDesignState(
  modelId: GarmentModelId,
  swatchHex?: string
): CustomDesignState {
  const def = getGarmentModelById(modelId);
  const colors = { ...def.defaultColors };
  if (swatchHex) {
    colors.front = swatchHex;
    colors.back = swatchHex;
    colors.sleeveL = swatchHex;
    colors.sleeveR = swatchHex;
    colors.pocket = swatchHex;
  }

  return {
    sourceMode: 'preset',
    modelId: def.id,
    fabricId: def.defaultFabricId,
    colors,
    collar: def.defaultCollar,
    sleeve: def.defaultSleeve,
    pocket: def.defaultPocket,
    hasPenSlot: def.supportsPenSlot,
    hasEpaulette: def.id === 'pdh',
    hasBackVent: def.id === 'pdh',
    artworks: [],
    sizeQuantities: {
      S: 2,
      M: 6,
      L: 10,
      XL: 4,
      XXL: 2,
      '3XL': 0,
      '4XL': 0,
      '5XL': 0,
    },
    roster: [],
  };
}

function createMicroThumbnailFromDataUrl(
  pngDataUrl: string,
  targetWidth = 200
): Promise<string | undefined> {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      const scale = targetWidth / Math.max(1, img.width);
      const w = Math.round(img.width * scale);
      const h = Math.round(img.height * scale);
      const canvas = document.createElement('canvas');
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        resolve(undefined);
        return;
      }
      ctx.fillStyle = '#F3E9DF';
      ctx.fillRect(0, 0, w, h);
      ctx.drawImage(img, 0, 0, w, h);
      resolve(canvas.toDataURL('image/jpeg', 0.72));
    };
    img.onerror = () => resolve(undefined);
    img.src = pngDataUrl;
  });
}

export function CustomizerStudio({
  searchQuery = '',
  onBackToStorefront,
  onOpenQuote,
}: CustomizerStudioProps) {
  const shouldReduceMotion = useReducedMotion();
  const { catalog, process, settings } = useSalawasnaStore();

  const parsedUrl = useMemo(
    () => parseCustomizerSearchParams(searchQuery),
    [searchQuery]
  );

  const [design, setDesign] = useState<CustomDesignState>(() => {
    if (typeof window !== 'undefined' && !searchQuery) {
      try {
        const saved = window.localStorage.getItem(STUDIO_DRAFT_KEY);
        if (saved) {
          const parsed = JSON.parse(saved) as CustomDesignState;
          if (parsed && parsed.modelId && parsed.colors) {
            return parsed;
          }
        }
      } catch {
        // Fallback ke state awal jika kuota/JSON bermasalah
      }
    }
    return createInitialDesignState(parsedUrl.modelId, parsedUrl.swatchHex);
  });

  const [pastHistory, setPastHistory] = useState<CustomDesignState[]>([]);
  const [futureHistory, setFutureHistory] = useState<CustomDesignState[]>([]);
  const [draftWarning, setDraftWarning] = useState<string | null>(null);

  const [activeSide, setActiveSide] = useState<ViewSide>('front');
  const [activeControlTab, setActiveControlTab] = useState<StudioControlTab>('parts');
  const [mobileSheetOpen, setMobileSheetOpen] = useState(false);
  const [activePartKey, setActivePartKey] = useState<GarmentPartKey>('front');
  const [selectedArtworkId, setSelectedArtworkId] = useState<string | null>(null);
  const [showSafeZone, setShowSafeZone] = useState(true);
  const [useRosterAsSource, setUseRosterAsSource] = useState(false);
  const [viewportMode, setViewportMode] = useState<'2d' | '3d'>('2d');
  const [hasActivated3D, setHasActivated3D] = useState(false);
  const [webglFallbackNotice, setWebglFallbackNotice] = useState<string | null>(null);

  // Spec sheet & PNG snapshots
  const stageRef = useRef<Konva.Stage | null>(null);
  const glCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const [snapshots, setSnapshots] = useState<CapturedSnapshots>({});
  const [specSheetOpen, setSpecSheetOpen] = useState(false);

  const commitDesignChange = useCallback(
    (updater: (prev: CustomDesignState) => CustomDesignState) => {
      setDesign((prev) => {
        const next = updater(prev);
        if (next === prev) return prev;
        setPastHistory((h) => [...h.slice(-20), prev]);
        setFutureHistory([]);
        return next;
      });
    },
    []
  );

  const handleUndo = useCallback(() => {
    setPastHistory((past) => {
      if (past.length === 0) return past;
      const previous = past[past.length - 1];
      setDesign((current) => {
        setFutureHistory((f) => [current, ...f.slice(0, 20)]);
        return previous;
      });
      return past.slice(0, -1);
    });
  }, []);

  const handleRedo = useCallback(() => {
    setFutureHistory((future) => {
      if (future.length === 0) return future;
      const next = future[0];
      setDesign((current) => {
        setPastHistory((p) => [...p.slice(-20), current]);
        return next;
      });
      return future.slice(1);
    });
  }, []);

  useEffect(() => {
    if (!searchQuery) return;
    setPastHistory([]);
    setFutureHistory([]);
    setDesign(createInitialDesignState(parsedUrl.modelId, parsedUrl.swatchHex));
  }, [searchQuery, parsedUrl.modelId, parsedUrl.swatchHex]);

  useEffect(() => {
    try {
      const serialized = JSON.stringify(design);
      if (serialized.length > MAX_DRAFT_CHARS) {
        const compact: CustomDesignState = {
          ...design,
          artworks: design.artworks.map((a) => ({
            ...a,
            originalSrc: a.src,
          })),
        };
        const compactStr = JSON.stringify(compact);
        if (compactStr.length <= MAX_DRAFT_CHARS) {
          window.localStorage.setItem(STUDIO_DRAFT_KEY, compactStr);
          setDraftWarning(null);
        } else {
          setDraftWarning(
            'Ukuran gambar draft mendekati batas penyimpanan browser. Simpan/ajukan penawaran agar desain tidak hilang.'
          );
        }
        return;
      }
      window.localStorage.setItem(STUDIO_DRAFT_KEY, serialized);
      setDraftWarning(null);
    } catch {
      setDraftWarning(
        'Penyimpanan otomatis browser penuh. Gunakan gambar lebih ringan atau ajukan penawaran sekarang.'
      );
    }
  }, [design]);

  const modelDef = useMemo(
    () => getGarmentModelById(design.modelId),
    [design.modelId]
  );
  const compatibleFabrics = useMemo(
    () => getFabricsForModel(design.modelId),
    [design.modelId]
  );
  const activeFabric = useMemo(
    () => getFabricById(design.fabricId),
    [design.fabricId]
  );

  const cmsContext = useMemo(
    () =>
      resolveStudioCmsContext({
        modelId: design.modelId,
        preferredCatalogId:
          parsedUrl.modelId === design.modelId ? parsedUrl.catalogId : undefined,
        catalog,
        process,
        settings,
      }),
    [design.modelId, parsedUrl.modelId, parsedUrl.catalogId, catalog, process, settings]
  );

  const pricing = useMemo(
    () =>
      calculateWholesalePricing({
        design,
        fabric: activeFabric,
        baseModelPrice: cmsContext.basePriceFromCmsOrFallback,
        moq: cmsContext.moqFromCmsOrFallback,
        useRosterAsSource,
      }),
    [
      design,
      activeFabric,
      cmsContext.basePriceFromCmsOrFallback,
      cmsContext.moqFromCmsOrFallback,
      useRosterAsSource,
    ]
  );

  const handleSelectModel = (nextModelId: GarmentModelId) => {
    const nextDef = getGarmentModelById(nextModelId);
    commitDesignChange((prev) => ({
      ...prev,
      modelId: nextDef.id,
      fabricId: nextDef.defaultFabricId,
      colors: { ...nextDef.defaultColors },
      collar: nextDef.defaultCollar,
      sleeve: nextDef.defaultSleeve,
      pocket: nextDef.defaultPocket,
      hasEpaulette: nextDef.supportsEpaulette && nextDef.id === 'pdh',
      hasBackVent: nextDef.supportsBackVent && nextDef.id === 'pdh',
      hasPenSlot: nextDef.supportsPenSlot,
    }));
  };

  const handleResetDraft = () => {
    try {
      window.localStorage.removeItem(STUDIO_DRAFT_KEY);
    } catch {
      // ignore
    }
    setPastHistory([]);
    setFutureHistory([]);
    setSelectedArtworkId(null);
    setUseRosterAsSource(false);
    setSnapshots({});
    setDesign(createInitialDesignState(design.modelId));
  };

  const handleUpdateArtwork = useCallback(
    (id: string, patch: Partial<PlacedArtwork>) => {
      commitDesignChange((prev) => ({
        ...prev,
        artworks: prev.artworks.map((a) => (a.id === id ? { ...a, ...patch } : a)),
      }));
    },
    [commitDesignChange]
  );

  const handleApplyZone = (zone: PlacementZonePreset) => {
    setActiveSide(zone.side);
    if (!selectedArtworkId) {
      setActiveControlTab('artwork');
      return;
    }
    handleUpdateArtwork(selectedArtworkId, {
      side: zone.side,
      x: zone.x,
      y: zone.y,
      widthCm: zone.defaultWidthCm,
      heightCm: zone.defaultHeightCm,
      rotation: 0,
    });
  };

  const handleDuplicateArtwork = (id: string) => {
    const src = design.artworks.find((a) => a.id === id);
    if (!src) return;
    const copy: PlacedArtwork = {
      ...src,
      id: `art-${Date.now()}`,
      name: `${src.name} (Salinan)`,
      x: Math.min(0.84, src.x + 0.06),
      y: Math.min(0.84, src.y + 0.06),
      patch: { ...src.patch },
    };
    commitDesignChange((prev) => ({
      ...prev,
      artworks: [...prev.artworks, copy],
    }));
    setSelectedArtworkId(copy.id);
  };

  const handleMoveArtworkLayer = (id: string, direction: 'up' | 'down') => {
    commitDesignChange((prev) => {
      const idx = prev.artworks.findIndex((a) => a.id === id);
      if (idx === -1) return prev;
      const target = direction === 'up' ? idx - 1 : idx + 1;
      if (target < 0 || target >= prev.artworks.length) return prev;
      const next = [...prev.artworks];
      const [moved] = next.splice(idx, 1);
      next.splice(target, 0, moved);
      return { ...prev, artworks: next };
    });
  };

  const handleDeleteArtwork = (id: string) => {
    commitDesignChange((prev) => ({
      ...prev,
      artworks: prev.artworks.filter((a) => a.id !== id),
    }));
    if (selectedArtworkId === id) {
      setSelectedArtworkId(null);
    }
  };

  const handleOpenSpecSheet = async () => {
    // Hilangkan transformer border sementara sebelum capture snapshot
    const prevSelected = selectedArtworkId;
    setSelectedArtworkId(null);

    await new Promise((r) => window.requestAnimationFrame(() => r(null)));

    let capturedUrl: string | undefined;
    try {
      if (viewportMode === '3d' && glCanvasRef.current) {
        capturedUrl = glCanvasRef.current.toDataURL('image/png');
      } else {
        capturedUrl = stageRef.current?.toDataURL({ pixelRatio: 1.4 });
      }
    } catch {
      capturedUrl = undefined;
    }

    if (capturedUrl) {
      const microThumb = await createMicroThumbnailFromDataUrl(capturedUrl, 200);
      setSnapshots((prev) => ({
        ...prev,
        [activeSide]: capturedUrl,
        microThumbnail: microThumb ?? prev.microThumbnail,
      }));
    }

    if (prevSelected) {
      setSelectedArtworkId(prevSelected);
    }
    setSpecSheetOpen(true);
  };

  // Update snapshot otomatis jika user berpindah sisi & ingin melihatnya di Spec Sheet
  const handleStageRef = useCallback(
    (stage: Konva.Stage | null) => {
      stageRef.current = stage;
    },
    []
  );

  const handleSwitchViewportMode = (mode: '2d' | '3d') => {
    if (mode === '3d') {
      if (!detectWebGLSupport()) {
        setWebglFallbackNotice(
          'Browser/perangkat ini tidak mendukung akselerasi 3D WebGL. Tetap menggunakan Kanvas 2D Interaktif.'
        );
        setViewportMode('2d');
        return;
      }
      setWebglFallbackNotice(null);
      setHasActivated3D(true);
    }
    setViewportMode(mode);
  };

  const selectedArtwork =
    design.artworks.find((a) => a.id === selectedArtworkId) ?? null;

  const CONTROL_TABS: {
    id: StudioControlTab;
    label: string;
    shortLabel: string;
    icon: React.ComponentType<{ className?: string }>;
  }[] = [
    { id: 'parts', label: 'Bagian & Warna', shortLabel: 'Warna', icon: Palette },
    { id: 'fabric', label: 'Bahan Kain', shortLabel: 'Bahan', icon: Layers },
    { id: 'artwork', label: 'Logo & Patch', shortLabel: 'Logo', icon: ImagePlus },
    { id: 'print', label: 'Metode Cetak', shortLabel: 'Cetak', icon: Stamp },
    { id: 'roster', label: 'Ukuran & Roster', shortLabel: 'Ukuran', icon: FileSpreadsheet },
  ];

  const renderControlContent = () => (
    <>
      {activeControlTab === 'parts' && (
        <PartColorControls
          design={design}
          modelDef={modelDef}
          activePartKey={activePartKey}
          catalogSwatches={cmsContext.catalogSwatches}
          canUndo={pastHistory.length > 0}
          canRedo={futureHistory.length > 0}
          onSelectPart={setActivePartKey}
          onChangeColor={(part, hex) =>
            commitDesignChange((prev) => ({
              ...prev,
              colors: { ...prev.colors, [part]: hex },
            }))
          }
          onApplyAllBody={(hex) =>
            commitDesignChange((prev) => ({
              ...prev,
              colors: {
                ...prev.colors,
                front: hex,
                back: hex,
                sleeveL: hex,
                sleeveR: hex,
                pocket: hex,
              },
            }))
          }
          onUpdateConstruction={(patch) =>
            commitDesignChange((prev) => ({ ...prev, ...patch }))
          }
          onUndo={handleUndo}
          onRedo={handleRedo}
        />
      )}

      {activeControlTab === 'fabric' && (
        <FabricSelector
          modelDef={modelDef}
          fabrics={compatibleFabrics}
          selectedFabricId={design.fabricId}
          onSelectFabric={(fabricId) =>
            commitDesignChange((prev) => ({ ...prev, fabricId }))
          }
        />
      )}

      {activeControlTab === 'artwork' && (
        <div className="space-y-4">
          <ArtworkUploader
            artworks={design.artworks}
            activeSide={activeSide}
            zones={modelDef.zones}
            selectedArtworkId={selectedArtworkId}
            onAddArtwork={(art) =>
              commitDesignChange((prev) => ({
                ...prev,
                artworks: [...prev.artworks, art],
              }))
            }
            onSelectArtwork={setSelectedArtworkId}
            onUpdateArtwork={handleUpdateArtwork}
            onDuplicateArtwork={handleDuplicateArtwork}
            onMoveArtworkLayer={handleMoveArtworkLayer}
            onDeleteArtwork={handleDeleteArtwork}
          />
          <PatchGeneratorPanel
            artwork={selectedArtwork}
            onUpdatePatch={(artId, patch: PatchConfig) =>
              handleUpdateArtwork(artId, {
                patch,
                printMethod: patch.enabled
                  ? patch.style === 'woven'
                    ? 'patch_woven'
                    : 'patch_bordir'
                  : 'bordir',
              })
            }
          />
        </div>
      )}

      {activeControlTab === 'print' && (
        <PrintMethodPanel
          artwork={selectedArtwork}
          fabric={activeFabric}
          colors={design.colors}
          onChangeMethod={(artId, method: PrintMethodId) =>
            handleUpdateArtwork(artId, {
              printMethod: method,
              patch: {
                ...(selectedArtwork?.patch ?? {
                  enabled: false,
                  shape: 'shield',
                  edge: 'merrow',
                  borderColor: '#1E1916',
                  backingColor: '#F7F5F0',
                  style: 'bordir',
                }),
                enabled: method === 'patch_bordir' || method === 'patch_woven',
                style: method === 'patch_woven' ? 'woven' : 'bordir',
              },
            })
          }
        />
      )}

      {activeControlTab === 'roster' && (
        <RosterSizeManager
          sizeQuantities={pricing.effectiveSizeQuantities}
          roster={design.roster}
          useRosterAsSource={useRosterAsSource}
          moq={cmsContext.moqFromCmsOrFallback}
          totalPcs={pricing.totalPcs}
          onChangeSizeQuantity={(sz, val) =>
            commitDesignChange((prev) => ({
              ...prev,
              sizeQuantities: {
                ...prev.sizeQuantities,
                [sz]: val,
              },
            }))
          }
          onUpdateRoster={(nextRoster) =>
            commitDesignChange((prev) => ({
              ...prev,
              roster: nextRoster,
            }))
          }
          onToggleUseRoster={setUseRosterAsSource}
        />
      )}
    </>
  );

  return (
    <div className="min-h-screen silk-canvas-bg text-[#1E1916] pb-24 lg:pb-12 relative selection:bg-[#1E1916] selection:text-[#F7F0E8]">
      <div
        aria-hidden="true"
        className="no-print pointer-events-none fixed inset-0 z-[1] silk-grain-overlay"
      />

      {/* TOP COMPACT STUDIO BAR */}
      <header className="no-print sticky top-0 z-40 px-3 sm:px-6 lg:px-10 pt-3.5 pb-2.5 bg-gradient-to-b from-[#F4EBE1]/95 via-[#F4EBE1]/80 to-transparent backdrop-blur-md">
        <div className="mx-auto max-w-[1420px] rounded-3xl sm:rounded-full glass-panel-strong px-4 sm:px-6 py-2.5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onBackToStorefront}
              className="inline-flex items-center gap-1.5 rounded-full bg-white/85 hover:bg-white border border-white px-3.5 py-2 text-xs font-semibold text-[#1E1916] shadow-2xs transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Beranda</span>
            </button>

            <div className="flex items-center gap-2">
              <div className="hidden sm:flex h-9 w-9 items-center justify-center rounded-2xl bg-[#1E1916] text-[#F7F0E8]">
                <SalawasnaLogoMark className="w-5 h-5" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h1 className="font-serif-editorial text-base sm:text-xl font-medium leading-none">
                    {settings.brandName} Custom Studio
                  </h1>
                  <TailorStar className="w-2.5 h-2.5 text-[#8E6D4B] hidden sm:block" />
                </div>
                <p className="text-[11px] text-[#6B5C52] hidden md:block mt-0.5">
                  Kanvas 2D Interaktif, Roster CSV, Kalkulator Grosir &amp; Spec Sheet
                </p>
              </div>
            </div>
          </div>

          <div
            role="tablist"
            aria-label="Mode Sumber Desain Baju"
            className="flex items-center gap-1 rounded-full bg-[#E6D5C3]/70 border border-white p-1 order-3 md:order-2 w-full md:w-auto justify-center"
          >
            {[
              { id: 'preset' as const, label: 'Preset Modular (Utama)', icon: Shirt },
              { id: 'photo_to_3d' as const, label: 'Upload Foto → 3D', icon: Camera },
            ].map((mode) => {
              const Icon = mode.icon;
              const active = design.sourceMode === mode.id;
              return (
                <button
                  key={mode.id}
                  role="tab"
                  type="button"
                  aria-selected={active}
                  onClick={() =>
                    setDesign((prev) => ({ ...prev, sourceMode: mode.id }))
                  }
                  className={`relative flex-1 md:flex-initial flex items-center justify-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                    active ? 'text-[#1E1916]' : 'text-[#594D45] hover:text-[#1E1916]'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="studio-source-mode-pill"
                      transition={
                        shouldReduceMotion
                          ? { duration: 0.1 }
                          : { type: 'spring', stiffness: 420, damping: 32 }
                      }
                      className="absolute inset-0 rounded-full bg-white shadow-xs border border-white"
                    />
                  )}
                  <Icon className="w-3.5 h-3.5 relative z-10 shrink-0 text-[#8E6D4B]" />
                  <span className="relative z-10 whitespace-nowrap">{mode.label}</span>
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2 order-2 md:order-3">
            <div className="hidden xl:flex items-center gap-2 rounded-full bg-[#EFE3D5]/90 border border-white px-3.5 py-1.5 text-xs">
              <CalendarCheck2 className="w-3.5 h-3.5 text-[#8E6D4B]" />
              <span className="text-[#4E4239]">
                Pasti Jadi <strong>{cmsContext.guaranteedDays} Hari</strong>
              </span>
            </div>

            <button
              type="button"
              onClick={handleResetDraft}
              title="Kembalikan desain ke awal"
              className="inline-flex items-center gap-1.5 rounded-full bg-white/80 hover:bg-white border border-white px-3 py-2 text-xs font-medium text-[#594D45] hover:text-[#1E1916] cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Reset Draft</span>
            </button>
          </div>
        </div>
      </header>

      <main className="no-print relative z-10 mx-auto max-w-[1420px] px-3 sm:px-6 lg:px-10 pt-4 space-y-5">
        {draftWarning && (
          <div className="rounded-2xl bg-[#FEF4E4] border border-[#F2D199] px-4 py-2.5 text-xs font-medium text-[#854D0E]">
            {draftWarning}
          </div>
        )}

        {design.sourceMode === 'preset' && (
          <div className="rounded-[26px] glass-panel px-4 py-3 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-bold uppercase tracking-[0.05em] text-[#7A5E42] mr-1">
                Model Baju:
              </span>
              {GARMENT_MODELS.map((m) => {
                const active = m.id === design.modelId;
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => handleSelectModel(m.id)}
                    className={`rounded-full px-4 py-1.5 text-xs sm:text-[13px] font-semibold transition-all cursor-pointer ${
                      active
                        ? 'bg-[#1E1916] text-[#F7F0E8] shadow-sm'
                        : 'bg-white/80 hover:bg-white text-[#3C322B] border border-white'
                    }`}
                  >
                    {m.shortLabel}
                  </button>
                );
              })}
            </div>

            {cmsContext.matchedCatalogItem && (
              <div className="flex items-center gap-2 text-xs text-[#574B43] bg-white/70 rounded-full px-3.5 py-1.5 border border-white">
                <Sparkles className="w-3.5 h-3.5 text-[#8E6D4B] shrink-0" />
                <span className="truncate">
                  Sinkron Katalog Admin:{' '}
                  <strong className="text-[#1E1916]">
                    {cmsContext.matchedCatalogItem.code} — {cmsContext.matchedCatalogItem.title}
                  </strong>
                </span>
              </div>
            )}
          </div>
        )}

        {design.sourceMode === 'photo_to_3d' ? (
          <div className="rounded-[34px] glass-novara-shell p-7 sm:p-12 text-center max-w-3xl mx-auto space-y-4">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#1E1916] text-[#F7F0E8]">
              <Camera className="w-6 h-6" />
            </div>
            <span className="inline-block rounded-full bg-white/85 border border-white px-3.5 py-1 text-xs font-semibold text-[#7A5E42]">
              Mode Eksperimental / Referensi Foto → 3D
            </span>
            <h2 className="font-serif-editorial text-2xl sm:text-3xl text-[#1E1916]">
              Konversi Referensi Foto Baju ke Pratinjau 3D
            </h2>
            <p className="text-sm text-[#574B43] max-w-xl mx-auto leading-relaxed">
              Panel unggah foto referensi dan adapter AI Image-to-3D akan diaktifkan penuh pada
              Tahap 5. Untuk penempatan logo, patch bordir, dan ukuran sentimeter (cm) yang
              presisi, gunakan <strong>Mode Preset Modular</strong>.
            </p>
            <div className="pt-2">
              <button
                type="button"
                onClick={() =>
                  setDesign((prev) => ({ ...prev, sourceMode: 'preset' }))
                }
                className="inline-flex items-center gap-2 rounded-full bg-[#1E1916] text-[#F7F0E8] px-6 py-3 text-xs sm:text-sm font-semibold cursor-pointer"
              >
                <span>Kembali ke Mode Preset Modular</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* CENTER 2D / 3D GARMENT VITRINE (7 cols) */}
            <div className="lg:col-span-7 rounded-[34px] glass-novara-shell p-4 sm:p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                {/* 2D vs 3D Mode Switcher */}
                <div
                  role="tablist"
                  aria-label="Mode Tampilan Kanvas 2D atau 3D"
                  className="inline-flex items-center gap-1 rounded-full bg-[#1E1916]/8 border border-white p-1"
                >
                  <button
                    role="tab"
                    type="button"
                    aria-selected={viewportMode === '2d'}
                    onClick={() => handleSwitchViewportMode('2d')}
                    className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all cursor-pointer ${
                      viewportMode === '2d'
                        ? 'bg-[#1E1916] text-[#F7F0E8] shadow-xs'
                        : 'text-[#4E4239] hover:text-[#1E1916]'
                    }`}
                  >
                    <PenTool className="w-3.5 h-3.5" />
                    <span>2D Edit</span>
                  </button>
                  <button
                    role="tab"
                    type="button"
                    aria-selected={viewportMode === '3d'}
                    onClick={() => handleSwitchViewportMode('3d')}
                    className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all cursor-pointer ${
                      viewportMode === '3d'
                        ? 'bg-[#1E1916] text-[#F7F0E8] shadow-xs'
                        : 'text-[#4E4239] hover:text-[#1E1916]'
                    }`}
                  >
                    <Box className="w-3.5 h-3.5" />
                    <span>3D Modular</span>
                  </button>
                </div>

                {/* View Side Switcher */}
                <div
                  role="tablist"
                  aria-label="Sudut Pandang Baju"
                  className="flex flex-wrap gap-1 rounded-full bg-[#E6D5C3]/65 border border-white p-1"
                >
                  {VIEW_SIDE_LABELS.map((view) => {
                    const active = activeSide === view.id;
                    return (
                      <button
                        key={view.id}
                        role="tab"
                        type="button"
                        aria-selected={active}
                        onClick={() => setActiveSide(view.id)}
                        className={`rounded-full px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                          active
                            ? 'bg-white text-[#1E1916] shadow-2xs'
                            : 'text-[#594D45] hover:text-[#1E1916]'
                        }`}
                      >
                        {view.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {webglFallbackNotice && (
                <div className="rounded-2xl bg-[#FEF4E4] border border-[#F2D199] px-3.5 py-2 text-xs text-[#854D0E]">
                  {webglFallbackNotice}
                </div>
              )}

              {/* 2D Konva Interactive Canvas + Persistent Lazy-Loaded 3D GLB Viewer (tanpa mount/unmount agresif) */}
              <div className="rounded-[28px] bg-gradient-to-b from-[#EFE4D6] via-[#E8D8C6] to-[#DFCCB7] border-[1.5px] border-white p-2 sm:p-4 shadow-[inset_0_2px_16px_rgba(255,255,255,0.75)]">
                {hasActivated3D && (
                  <div className={viewportMode === '3d' ? 'block' : 'hidden'}>
                    <WebGLErrorBoundary
                      onFallbackTo2D={() => {
                        setHasActivated3D(false);
                        setViewportMode('2d');
                        setWebglFallbackNotice(
                          'Beralih kembali ke Kanvas 2D Interaktif agar proses desain tetap berjalan lancar.'
                        );
                      }}
                    >
                      <Suspense
                        fallback={
                          <div className="h-[440px] flex flex-col items-center justify-center gap-2 text-xs text-[#574B43]">
                            <Loader2 className="w-5 h-5 animate-spin text-[#8E6D4B]" />
                            <span>Memuat model 3D Blender (.glb)...</span>
                          </div>
                        }
                      >
                        <GarmentViewer3D
                          design={design}
                          fabric={activeFabric}
                          activeSide={activeSide}
                          isActive={viewportMode === '3d'}
                          onChangeSide={setActiveSide}
                          onCanvasReady={(canvas) => {
                            glCanvasRef.current = canvas;
                          }}
                          onWebGLContextLost={() => {
                            setHasActivated3D(false);
                            setViewportMode('2d');
                            setWebglFallbackNotice(
                              'Konteks grafis WebGL direset oleh browser; dialihkan ke Kanvas 2D Interaktif.'
                            );
                          }}
                        />
                      </Suspense>
                    </WebGLErrorBoundary>
                  </div>
                )}

                <div className={viewportMode === '2d' ? 'block' : 'hidden'}>
                  <Suspense
                    fallback={
                      <div className="h-[420px] flex flex-col items-center justify-center gap-2 text-xs text-[#574B43]">
                        <Loader2 className="w-5 h-5 animate-spin text-[#8E6D4B]" />
                        <span>Memuat kanvas 2D interaktif...</span>
                      </div>
                    }
                  >
                    <GarmentCanvas2D
                      design={design}
                      fabric={activeFabric}
                      activeSide={activeSide}
                      selectedArtworkId={selectedArtworkId}
                      showSafeZone={showSafeZone}
                      onSelectArtwork={setSelectedArtworkId}
                      onUpdateArtwork={handleUpdateArtwork}
                      onStageRef={handleStageRef}
                    />
                  </Suspense>
                </div>
              </div>

              <ZonePresetBar
                zones={modelDef.zones}
                activeSide={activeSide}
                hasSelectedArtwork={Boolean(selectedArtwork)}
                showSafeZone={showSafeZone}
                onToggleSafeZone={() => setShowSafeZone((prev) => !prev)}
                onApplyZone={handleApplyZone}
              />

              <PriceEstimatorBar
                pricing={pricing}
                moq={cmsContext.moqFromCmsOrFallback}
                isPriceFromCms={cmsContext.isPriceFromCms}
                guaranteedDays={cmsContext.guaranteedDays}
                estimatedReadyDate={cmsContext.estimatedReadyDateFormatted}
                onOpenSpecSheet={handleOpenSpecSheet}
              />
            </div>

            {/* DESKTOP RIGHT CONTROL CONSOLE */}
            <div className="hidden lg:block lg:col-span-5 rounded-[32px] glass-panel-strong p-6 space-y-5">
              <div
                role="tablist"
                aria-label="Panel Pengaturan Kustomisasi"
                className="grid grid-cols-5 gap-1 rounded-2xl bg-[#E6D5C3]/65 border border-white p-1"
              >
                {CONTROL_TABS.map((tab) => {
                  const Icon = tab.icon;
                  const active = activeControlTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      role="tab"
                      type="button"
                      aria-selected={active}
                      onClick={() => setActiveControlTab(tab.id)}
                      className={`rounded-xl px-2 py-2 text-[11.5px] font-semibold flex flex-col items-center gap-1 transition-all cursor-pointer ${
                        active
                          ? 'bg-white text-[#1E1916] shadow-2xs'
                          : 'text-[#594D45] hover:text-[#1E1916]'
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5 text-[#8E6D4B]" />
                      <span>{tab.shortLabel}</span>
                    </button>
                  );
                })}
              </div>

              {renderControlContent()}
            </div>
          </div>
        )}
      </main>

      {/* MOBILE BOTTOM SHEET DRAWER */}
      <AnimatePresence>
        {design.sourceMode === 'preset' && mobileSheetOpen && (
          <div className="no-print lg:hidden fixed inset-0 z-50 flex flex-col justify-end">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileSheetOpen(false)}
              className="fixed inset-0 bg-[#1E1916]/40 backdrop-blur-xs"
            />
            <motion.div
              initial={{ y: shouldReduceMotion ? 0 : '100%' }}
              animate={{ y: 0 }}
              exit={{ y: shouldReduceMotion ? 0 : '100%' }}
              transition={{ type: 'spring', stiffness: 360, damping: 32 }}
              className="relative z-10 max-h-[78vh] overflow-y-auto rounded-t-[32px] bg-[#F8F2EC] border-t border-white p-5 pb-24 shadow-2xl"
            >
              <div className="flex items-center justify-between mb-3 pb-2 border-b border-[#1E1916]/10">
                <span className="text-xs font-bold uppercase tracking-[0.06em] text-[#7A5E42]">
                  {CONTROL_TABS.find((t) => t.id === activeControlTab)?.label}
                </span>
                <button
                  type="button"
                  onClick={() => setMobileSheetOpen(false)}
                  aria-label="Tutup panel kontrol"
                  className="inline-flex items-center gap-1 rounded-full bg-white border border-[#DFCBB5] px-3 py-1 text-xs font-semibold text-[#1E1916] cursor-pointer"
                >
                  <ChevronDown className="w-3.5 h-3.5" />
                  <span>Tutup</span>
                  <X className="w-3 h-3" />
                </button>
              </div>
              {renderControlContent()}
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* MOBILE FIXED BOTTOM TAB BAR */}
      {design.sourceMode === 'preset' && (
        <nav
          aria-label="Menu Kontrol Studio Mobile"
          className="no-print lg:hidden fixed bottom-0 inset-x-0 z-50 bg-[#FAF5EF]/95 backdrop-blur-2xl border-t border-white px-2 py-2 shadow-[0_-12px_30px_-10px_rgba(30,25,22,0.14)]"
        >
          <div className="grid grid-cols-5 gap-1 max-w-md mx-auto">
            {CONTROL_TABS.map((tab) => {
              const Icon = tab.icon;
              const active = mobileSheetOpen && activeControlTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    if (mobileSheetOpen && activeControlTab === tab.id) {
                      setMobileSheetOpen(false);
                    } else {
                      setActiveControlTab(tab.id);
                      setMobileSheetOpen(true);
                    }
                  }}
                  className={`rounded-xl py-1.5 px-1 flex flex-col items-center gap-0.5 text-[10.5px] font-semibold transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#1E1916] text-[#F7F0E8]'
                      : 'text-[#594D45] hover:text-[#1E1916]'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span className="truncate max-w-full">{tab.shortLabel}</span>
                </button>
              );
            })}
          </div>
        </nav>
      )}

      {/* SPEC SHEET MODAL + PRINT-ONLY VIEW */}
      <SpecSheetPrintView
        isOpen={specSheetOpen}
        onClose={() => setSpecSheetOpen(false)}
        design={design}
        modelDef={modelDef}
        fabric={activeFabric}
        pricing={pricing}
        snapshots={snapshots}
        guaranteedDays={cmsContext.guaranteedDays}
        estimatedReadyDate={cmsContext.estimatedReadyDateFormatted}
        whatsappNumber={cmsContext.whatsappNumber}
        isPlaceholderWhatsapp={cmsContext.isPlaceholderWhatsapp}
        onProceedToQuoteModal={(summary, textSummary) => {
          setSpecSheetOpen(false);
          onOpenQuote(textSummary, summary);
        }}
      />
    </div>
  );
}

export default CustomizerStudio;
