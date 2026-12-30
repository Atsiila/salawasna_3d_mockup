export type GarmentModelId = 'pdh' | 'polo' | 'kemeja_kantor' | 'kemeja_kerja';
export type ViewSide = 'front' | 'back' | 'left_sleeve' | 'right_sleeve';
export type PrintMethodId =
  | 'bordir'
  | 'dtf'
  | 'dtg'
  | 'sublimasi'
  | 'polyflex'
  | 'patch_bordir'
  | 'patch_woven';

export type CollarStyle = 'klasik' | 'shanghai' | 'polo' | 'camp';
export type SleeveStyle = 'pendek' | 'panjang' | 'panjang_skoder';
export type PocketStyle = 'tanpa' | 'tempel' | 'bobok' | 'tutup_kancing';
export type PatchShape = 'circle' | 'oval' | 'shield' | 'rounded_rect' | 'auto';
export type PatchEdge = 'merrow' | 'satin' | 'laser_cut';
export type SizeCode = 'S' | 'M' | 'L' | 'XL' | 'XXL' | '3XL' | '4XL' | '5XL';

export type GarmentPartKey =
  | 'front'
  | 'back'
  | 'collar'
  | 'sleeveL'
  | 'sleeveR'
  | 'cuff'
  | 'pocket'
  | 'piping'
  | 'buttons';

export interface PatchConfig {
  enabled: boolean;
  shape: PatchShape;
  edge: PatchEdge;
  borderColor: string;
  backingColor: string | null;
  style: 'bordir' | 'woven';
}

export interface PlacedArtwork {
  id: string;
  name: string;
  side: ViewSide;
  src: string; // data URL atau object URL (setelah crop/remove BG)
  originalSrc: string;
  x: number; // posisi relatif 0..1 pada area kanvas baju
  y: number;
  widthCm: number;
  heightCm: number;
  rotation: number;
  flipX: boolean;
  printMethod: PrintMethodId;
  patch: PatchConfig;
  hasGradientOrPhoto?: boolean;
  colorCountEstimate?: number;
}

export interface RosterEntry {
  id: string;
  chestName: string;
  size: SizeCode;
  sleeveOverride?: SleeveStyle;
  note?: string;
}

export interface CustomDesignState {
  sourceMode: 'preset' | 'photo_to_3d';
  modelId: GarmentModelId;
  fabricId: string;
  colors: Record<string, string>; // front, back, collar, sleeveL, sleeveR, cuff, pocket, piping, buttons
  collar: CollarStyle;
  sleeve: SleeveStyle;
  pocket: PocketStyle;
  hasPenSlot: boolean;
  hasEpaulette: boolean;
  hasBackVent: boolean;
  artworks: PlacedArtwork[];
  sizeQuantities: Record<SizeCode, number>;
  roster: RosterEntry[];
}

export type FabricWeavePattern =
  | 'drill_diagonal'
  | 'ripstop_grid'
  | 'lacoste_pique'
  | 'cotton_matte';

export interface FabricDefinition {
  id: string;
  name: string;
  compatibleModels: GarmentModelId[];
  composition: string;
  cottonPct: number;
  polyesterPct: number;
  gsmRange: string;
  character: string;
  recommendedUse: string;
  weavePattern: FabricWeavePattern;
  priceDeltaPerPcs: number;
}

export interface PlacementZonePreset {
  id: string;
  label: string;
  side: ViewSide;
  x: number; // 0..1 pusat zona relatif kanvas
  y: number; // 0..1 pusat zona relatif kanvas
  defaultWidthCm: number;
  defaultHeightCm: number;
  maxWidthCm: number;
  maxHeightCm: number;
  hint: string;
}

export interface GarmentModelDefinition {
  id: GarmentModelId;
  name: string;
  shortLabel: string;
  tagline: string;
  processPresetId: string; // pemetaan ke ProcessSection 14 hari
  defaultFabricId: string;
  defaultCollar: CollarStyle;
  allowedCollars: CollarStyle[];
  defaultSleeve: SleeveStyle;
  allowedSleeves: SleeveStyle[];
  defaultPocket: PocketStyle;
  allowedPockets: PocketStyle[];
  supportsEpaulette: boolean;
  supportsBackVent: boolean;
  supportsPenSlot: boolean;
  physicalChestWidthCm: number;
  physicalBodyLengthCm: number;
  defaultColors: Record<GarmentPartKey, string>;
  zones: PlacementZonePreset[];
}

export interface PrintMethodDefinition {
  id: PrintMethodId;
  groupNumber: number; // 1..6 sesuai 6 metode utama
  name: string;
  shortLabel: string;
  summary: string;
  bestFor: string;
  visualEffect: {
    blendMode: 'normal' | 'multiply';
    opacity: number;
    hasThreadTexture: boolean;
    hasGlossHighlight: boolean;
    hasStitchBorder: boolean;
    dropShadowCss: string;
  };
}

export type ValidationSeverity = 'cocok' | 'perhatian' | 'tidak_disarankan';

export interface SmartValidationResult {
  artworkId: string;
  severity: ValidationSeverity;
  badgeText: string;
  reason: string;
  quickFixLabel?: string;
  suggestedMethod?: PrintMethodId;
}

export interface CustomQuoteSummary {
  modelId: GarmentModelId;
  modelName: string;
  fabricName: string;
  totalPcs: number;
  estimatedUnitPrice: number;
  estimatedTotalPrice: number;
  estimatedReadyDate: string;
  colorsSummary: string;
  artworksSummary: string[];
  thumbnailDataUrl?: string; // dikompresi mikro <= 220px JPEG/WebP
}
