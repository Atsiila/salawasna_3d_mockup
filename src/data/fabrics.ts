import { FabricDefinition, GarmentModelId } from '../types/studio';

export const STUDIO_FABRICS: FabricDefinition[] = [
  // PDH & Kemeja Kerja
  {
    id: 'american_drill',
    name: 'American Drill',
    compatibleModels: ['pdh', 'kemeja_kerja'],
    composition: '65% Polyester · 35% Viscose/Rayon',
    cottonPct: 35,
    polyesterPct: 65,
    gsmRange: '210–225 GSM',
    character: 'Serat diagonal sedang, kuat, tidak mudah kusut, warna awet.',
    recommendedUse: 'PDH kampus, seragam komunitas, kemeja teknisi & operasional.',
    weavePattern: 'drill_diagonal',
    priceDeltaPerPcs: 0,
  },
  {
    id: 'nagata_drill',
    name: 'Nagata Drill',
    compatibleModels: ['pdh', 'kemeja_kerja'],
    composition: '65% Katun · 35% Polyester',
    cottonPct: 65,
    polyesterPct: 35,
    gsmRange: '230–245 GSM',
    character: 'Kandungan katun tinggi, lebih adem di kulit, jatuh kain tegas & mewah.',
    recommendedUse: 'PDH instansi, himpunan mahasiswa, seragam kantor lapangan premium.',
    weavePattern: 'drill_diagonal',
    priceDeltaPerPcs: 15000,
  },
  {
    id: 'ripstop',
    name: 'Ripstop Tactical',
    compatibleModels: ['pdh', 'kemeja_kerja'],
    composition: '60% Polyester · 40% Katun Crosshatch',
    cottonPct: 40,
    polyesterPct: 60,
    gsmRange: '220–240 GSM',
    character: 'Anyaman kotak penahan sobekan, tahan gesek, cepat kering.',
    recommendedUse: 'PDL lapangan, kemeja outdoor, tambang, & tim event.',
    weavePattern: 'ripstop_grid',
    priceDeltaPerPcs: 12000,
  },

  // Kemeja Kantor
  {
    id: 'katun_toyobo',
    name: 'Katun Toyobo Fodu',
    compatibleModels: ['kemeja_kantor', 'pdh'],
    composition: '100% Katun Serat Rapat',
    cottonPct: 100,
    polyesterPct: 0,
    gsmRange: '165–180 GSM',
    character: 'Halus, jatuh lembut dengan kilau doff elegan, sangat sejuk dipakai seharian.',
    recommendedUse: 'Kemeja kantor formal, smart-casual korporat, seragam front-liner.',
    weavePattern: 'cotton_matte',
    priceDeltaPerPcs: 10000,
  },
  {
    id: 'oxford',
    name: 'Cotton Oxford',
    compatibleModels: ['kemeja_kantor', 'kemeja_kerja'],
    composition: '70% Katun · 30% Polyester',
    cottonPct: 70,
    polyesterPct: 30,
    gsmRange: '175–195 GSM',
    character: 'Tekstur titik anyaman basketweave klasik, rapi, & nyaman di ruang AC.',
    recommendedUse: 'Kemeja kerja korporat, startup, perbankan, & seragam staf.',
    weavePattern: 'cotton_matte',
    priceDeltaPerPcs: 5000,
  },
  {
    id: 'poplin',
    name: 'Cotton Poplin',
    compatibleModels: ['kemeja_kantor'],
    composition: '100% Combed Cotton Poplin',
    cottonPct: 100,
    polyesterPct: 0,
    gsmRange: '145–165 GSM',
    character: 'Permukaan rata ekstra bersih, ringan, & bernapas lega.',
    recommendedUse: 'Kemeja formal eksekutif & seragam indoor.',
    weavePattern: 'cotton_matte',
    priceDeltaPerPcs: 8000,
  },

  // Kaos Polo
  {
    id: 'lacoste_cvc',
    name: 'Lacoste CVC 20s',
    compatibleModels: ['polo'],
    composition: '55% Katun · 45% Polyester',
    cottonPct: 55,
    polyesterPct: 45,
    gsmRange: '215–230 GSM',
    character: 'Rajutan berpori khas polo, menyerap keringat, tidak mudah menyusut.',
    recommendedUse: 'Kaos polo perusahaan, gathering kantor, & seragam golf/event.',
    weavePattern: 'lacoste_pique',
    priceDeltaPerPcs: 0,
  },
  {
    id: 'lacoste_pique',
    name: 'Lacoste Cotton Pique 24s',
    compatibleModels: ['polo'],
    composition: '100% Cotton Pique',
    cottonPct: 100,
    polyesterPct: 0,
    gsmRange: '220–240 GSM',
    character: 'Pori heksagonal lembut, 100% katun super adem & tampak eksklusif.',
    recommendedUse: 'Polo eksekutif, merchandise brand premium, & seragam manajemen.',
    weavePattern: 'lacoste_pique',
    priceDeltaPerPcs: 14000,
  },
  {
    id: 'cotton_combed',
    name: 'Cotton Combed 24s',
    compatibleModels: ['polo'],
    composition: '100% Pure Combed Cotton',
    cottonPct: 100,
    polyesterPct: 0,
    gsmRange: '185–200 GSM',
    character: 'Permukaan rata tanpa pori lacoste, lembut di kulit, sangat ramah DTG/DTF.',
    recommendedUse: 'Polo modern bertekstur kaos halus & pakaian komunitas aktif.',
    weavePattern: 'cotton_matte',
    priceDeltaPerPcs: -5000,
  },
];

export function getFabricsForModel(modelId: GarmentModelId): FabricDefinition[] {
  return STUDIO_FABRICS.filter((f) => f.compatibleModels.includes(modelId));
}

export function getFabricById(fabricId: string): FabricDefinition {
  return STUDIO_FABRICS.find((f) => f.id === fabricId) ?? STUDIO_FABRICS[0];
}
