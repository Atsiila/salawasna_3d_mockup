import type { CustomQuoteSummary } from '../types/studio';

export type CatalogCategory =
  | 'Semua'
  | 'Seragam Korporat'
  | 'Fashion Brand'
  | 'Custom Outfit';

export type AdminSectionId =
  | 'hero'
  | 'about'
  | 'catalog'
  | 'process'
  | 'testimonials'
  | 'settings'
  | 'quotes';

export interface FabricSwatch {
  name: string;
  color: string;
  finish: string;
}

export interface GarmentShowcaseItem {
  id: string;
  code: string;
  category: Exclude<CatalogCategory, 'Semua'>;
  title: string;
  subtitle: string;
  priceFrom: string;
  moq: string;
  leadTimeDays: string;
  image: string;
  sizes: string[];
  fabrics: string[];
  swatches: FabricSwatch[];
  description: string;
  craftHighlights: string[];
  specialist: {
    name: string;
    role: string;
    atelier: string;
    experience: string;
  };
  paymentTerms: {
    scheme: string;
    qcGuarantee: string;
  };
}

export interface HeroFeatureItem {
  id: string;
  title: string;
  subtitle: string;
  icon: 'diamond' | 'clock' | 'pencil' | 'handshake';
}

export interface HeroContentConfig {
  badge: string;
  brandTitle: string;
  headlineLine1: string;
  headlineLine2Prefix: string;
  headlineLine2Italic: string;
  subheadline: string;
  primaryCtaLabel: string;
  secondaryCtaLabel: string;
  atelierMeta1: string;
  atelierMeta2: string;
  atelierMeta3: string;
  heroImage: string;
  vitrineTag: string;
  floatingCardTitle: string;
  floatingCardSubtitle: string;
  swatchSealTitle: string;
  swatchSealSubtitle: string;
  features: HeroFeatureItem[];
  marqueeItems: string[];
}

export interface AboutContentConfig {
  badge: string;
  title: string;
  description: string;
  ctaLabel: string;
  image: string;
  overlayTitle: string;
  overlaySubtitle: string;
  pillarsHeading: string;
  pillars: { title: string; detail: string }[];
}

export interface ProcessStepItem {
  number: string;
  title: string;
  summary: string;
  detail: string;
  duration: string;
  startDay: number;
  endDay: number;
  progressPercent: number;
  deliverable: string;
}

export interface ProcessGarmentPreset {
  id: string;
  label: string;
  tagline: string;
  recommendedFabric: string;
  minOrder: string;
  workshopSpecs: string[];
  stageActions: [string, string, string, string];
}

export interface ProcessContentConfig {
  badge: string;
  title: string;
  subtitle: string;
  guaranteedDays: number;
  guaranteeLabel: string;
  steps: ProcessStepItem[];
  garmentPresets: ProcessGarmentPreset[];
  ctaBadge: string;
  ctaTitle: string;
  ctaSubtitle: string;
  ctaBullet1: string;
  ctaBullet2: string;
}

export interface AnatomySpecItem {
  id: string;
  badge: string;
  title: string;
  metric: string;
  description: string;
  points: string[];
}

export interface TestimonialItem {
  id: string;
  quote: string;
  author: string;
  role: string;
  orderTag: string;
}

export interface TestimonialsContentConfig {
  badge: string;
  title: string;
  subtitle: string;
  guaranteeNote: string;
  anatomySpecs: AnatomySpecItem[];
  voices: TestimonialItem[];
}

export interface SiteSettings {
  brandName: string;
  taglineBadge: string;
  whatsappNumber: string;
  phoneDisplay: string;
  email: string;
  address: string;
  operationalHours: string;
  instagramUrl: string;
  linkedinUrl: string;
  behanceUrl: string;
  footerDescription: string;
  footerCraftNote: string;
  adminPin: string;
  stats: {
    projects: number;
    satisfaction: number;
    years: number;
  };
}

export interface QuoteLeadItem {
  id: string;
  createdAt: string;
  name: string;
  company: string;
  contact: string;
  category: string;
  quantity: string;
  notes: string;
  status: 'Baru' | 'Dihubungi' | 'Sampling' | 'Selesai';
  customDesign?: CustomQuoteSummary;
}

export const DEFAULT_SITE_SETTINGS: SiteSettings = {
  brandName: 'Salawasna',
  taglineBadge: 'Premium Tailor & Garment Vendor',
  whatsappNumber: '6281223456789',
  phoneDisplay: '+62 812-2345-6789',
  email: 'atelier@salawasna.id',
  address: 'Jl. Cigadung Raya Barat No. 28, Coblong, Kota Bandung, Jawa Barat 40191',
  operationalHours: 'Senin–Sabtu, 08.30–17.30 WIB',
  instagramUrl: 'https://instagram.com',
  linkedinUrl: 'https://linkedin.com',
  behanceUrl: 'https://behance.net',
  footerDescription:
    'Atelier jahit dan vendor konveksi profesional sejak 2020. Spesialis Custom PDH, Custom Baju, seragam korporat, dan produksi fashion brand dengan jaminan Pasti Jadi 2 Minggu.',
  footerCraftNote: 'Dirancang dengan presisi pola & kehangatan kriya tekstil Nusantara.',
  adminPin: 'salawasna2026',
  stats: {
    projects: 500,
    satisfaction: 98,
    years: 5,
  },
};

export const DEFAULT_HERO_CONTENT: HeroContentConfig = {
  badge: 'Premium Tailor & Garment Vendor · Pasti Jadi 2 Minggu',
  brandTitle: 'Salawasna',
  headlineLine1: 'Jahit dengan Kualitas,',
  headlineLine2Prefix: 'Tampil dengan',
  headlineLine2Italic: 'Gaya.',
  subheadline:
    'Solusi konveksi dan jahit profesional untuk Custom PDH, Custom Baju komunitas, seragam eksekutif, hingga koleksi fashion brand—pasti selesai tepat 14 hari.',
  primaryCtaLabel: 'Lihat Portofolio',
  secondaryCtaLabel: 'Tentang Kami',
  atelierMeta1: 'Bandung Tailoring Atelier',
  atelierMeta2: 'Jaminan Pasti Jadi 14 Hari',
  atelierMeta3: 'MOQ Fleksibel (1 – 1.000+ pcs)',
  heroImage: '/images/hero-mannequin.jpg',
  vitrineTag: 'ATELIER FORM · PASTI JADI 14 HARI',
  floatingCardTitle: 'Crafted with Precision',
  floatingCardSubtitle: 'Designed with Purpose',
  swatchSealTitle: 'Kurasi Material Pilihan',
  swatchSealSubtitle: 'Drill · Semi-Wool · Raw Silk',
  features: [
    {
      id: 'quality',
      title: 'Kualitas Premium',
      subtitle: 'Hasil jahitan rapi & tahan lama',
      icon: 'diamond',
    },
    {
      id: 'ontime',
      title: 'Pasti Jadi 2 Minggu',
      subtitle: 'Jaminan selesai 14 hari tepat waktu',
      icon: 'clock',
    },
    {
      id: 'custom',
      title: 'Custom Baju & PDH',
      subtitle: 'Bebas desain sesuai identitas Anda',
      icon: 'pencil',
    },
    {
      id: 'price',
      title: 'Harga Kompetitif',
      subtitle: 'Kualitas terbaik, harga bersahabat',
      icon: 'handshake',
    },
  ],
  marqueeItems: [
    'Jaminan Produksi Pasti Jadi 14 Hari',
    'Spesialis Custom PDH, PDL & Kemeja Komunitas',
    'Custom Baju, Jaket, Blazer & Seragam Korporat',
    'SPI 14 Precision Lockstitch & Bordir Komputer Rapat',
    '3-Stage Quality Control & Steam Press Rapi',
    'Pengiriman Tepat Jadwal ke Seluruh Indonesia',
  ],
};

export const DEFAULT_ABOUT_CONTENT: AboutContentConfig = {
  badge: 'Tentang Salawasna',
  title: 'Lebih dari Sekadar Jahit, Kami Hadir untuk Kualitas & Ketepatan Waktu.',
  description:
    'Salawasna adalah vendor jahit dan konveksi profesional yang berkomitmen menghadirkan hasil jahitan rapi, pelayanan ramah, serta kepastian produksi selesai dalam 2 minggu (14 hari).',
  ctaLabel: 'Kenal Lebih Dekat',
  image: '/images/about-sewing.jpg',
  overlayTitle: 'Sejak 2020',
  overlaySubtitle: 'Melayani dengan sepenuh hati',
  pillarsHeading: 'Komitmen Tiga Pilar Workshop Salawasna:',
  pillars: [
    {
      title: 'Jaminan Selesai 14 Hari:',
      detail: 'Jadwal potong, bordir, jahit, hingga QC dikunci sejak hari pertama pemesanan.',
    },
    {
      title: 'Presisi Pola & Bordir Rapat:',
      detail: 'Validasi mockup digital, sampel ukuran, dan kerapatan bordir komputer sebelum naik produksi.',
    },
    {
      title: 'Quality Control Per Helai:',
      detail: 'Pemeriksaan kerapatan jahitan, kancing, pembersihan sisa benang, dan steam-press akhir.',
    },
  ],
};

export const DEFAULT_PROCESS_CONTENT: ProcessContentConfig = {
  badge: 'Simulasi Produksi Interaktif · Pasti Jadi 2 Minggu',
  title: 'Pasti Jadi dalam 14 Hari — Simulasikan Proses Pembuatan Busana Anda.',
  subtitle:
    'Pilih jenis pakaian yang ingin Anda buat (Custom PDH, Custom Baju, Jaket, atau Blazer), tentukan tanggal mulai order, dan lihat jadwal kerja nyata dari Hari ke-1 hingga siap kirim di Hari ke-14.',
  guaranteedDays: 14,
  guaranteeLabel: 'Garansi Tepat Waktu 14 Hari Kerja / Kalender Terjadwal',
  steps: [
    {
      number: '01',
      title: 'Desain, Pola & Kunci Bahan',
      summary: 'Finalisasi konsep, mockup digital, & rekap ukuran',
      detail:
        'Tim kami mengunci desain Custom Baju/PDH Anda, menyiapkan swatch warna kain, titik bordir/sablon, serta rekapitulasi ukuran lengkap.',
      duration: 'Hari 1–2',
      startDay: 1,
      endDay: 2,
      progressPercent: 18,
      deliverable: 'Mockup Final, Pola Grading & RAB Terkunci',
    },
    {
      number: '02',
      title: 'Potong Kain & Aplikasi Bordir',
      summary: 'Cutting mesin presisi, bordir komputer, & cek pola',
      detail:
        'Lembaran kain digelar dan dipotong presisi sesuai grading ukuran, dilanjutkan pembordiran logo komputer berdensitas tinggi atau sablon.',
      duration: 'Hari 3–5',
      startDay: 3,
      endDay: 5,
      progressPercent: 45,
      deliverable: 'Panel Kain Terpotong & Hasil Uji Bordir Tajam',
    },
    {
      number: '03',
      title: 'Jahit Lini Spesialis & QC',
      summary: 'Perakitan jahit rapi dengan kontrol kualitas 3-lapis',
      detail:
        'Proses penjahitan utama oleh penjahit spesialis (kerapatan 14 SPI, jahitan rantai/bartack kuat) disertai inspeksi ukuran dan kerapian benang.',
      duration: 'Hari 6–12',
      startDay: 6,
      endDay: 12,
      progressPercent: 85,
      deliverable: 'Busana Utuh Lulus Inspeksi Jahitan & Ukuran',
    },
    {
      number: '04',
      title: 'Steam, Packing & Pasti Jadi!',
      summary: 'Finishing uap rapi, kemas per nama, & siap kirim',
      detail:
        'Setiap baju di-steam rapi, dibersihkan dari sisa benang, dikemas polybag/garment bag berlabel ukuran atau nama anggota, dan dikirim tepat Hari ke-14!',
      duration: 'Hari 13–14',
      startDay: 13,
      endDay: 14,
      progressPercent: 100,
      deliverable: 'Paket Rapi Siap Pakai Tepat 2 Minggu!',
    },
  ],
  garmentPresets: [
    {
      id: 'custom-pdh',
      label: 'Custom PDH / PDL',
      tagline: 'Kemeja organisasi, himpunan kampus, instansi, & tim lapangan',
      recommendedFabric: 'American Drill, Nagata Drill, & Ripstop Breathable',
      minOrder: 'Mulai 12 – 500+ pcs',
      workshopSpecs: [
        'Bordir Komputer Rapat (Logo Dada, Lengan & Punggung)',
        'Ventilasi Punggung Airflow + Jaring Adem',
        'Jahitan Rantai Ganda & Bartack Saku Anti-Robek',
      ],
      stageActions: [
        'Pembuatan mockup digital PDH tampak depan-belakang, penentuan titik bordir emblem, & rekap size S–5XL.',
        'Cutting pola kemeja lapangan + skoder bahu, lanjut proses bordir komputer multi-kepala berdensitas tinggi.',
        'Penjahitan kemeja rantai ganda, pemasangan jaring ventilasi punggung, saku klep, serta kancing kuat.',
        'Pembersihan benang bordir, setrika uap tegas, kemas plastik per nama anggota, & kirim tepat Hari ke-14!',
      ],
    },
    {
      id: 'custom-baju',
      label: 'Custom Baju & Kemeja',
      tagline: 'Baju komunitas, kemeja kerja smart-casual, polo, & kaos event premium',
      recommendedFabric: 'Japanese Cotton Twill, Toyobo Fodu, & Cotton Combed 24s',
      minOrder: 'Mulai 12 – 1.000+ pcs',
      workshopSpecs: [
        'Bebas Kombinasi Warna Kain & Model Kerah',
        'Pasang Woven Label Brand / Komunitas Sendiri',
        'Nyaman & Adem Dipakai Seharian di Iklim Tropis',
      ],
      stageActions: [
        'Diskusi referensi desain custom baju, pemilihan gramasi kain yang sejuk, & penguncian warna kain utama.',
        'Pemotongan kain presisi pola Asia serta pengerjaan aplikasi sablon plastisol/DTF atau bordir logo.',
        'Penjahitan halus kerapatan 14 SPI, pemasangan kerah anti-melengkung, kancing, dan label kustom.',
        'Quality control ukuran 100%, steam press bebas kusut, packing rapi siap pakai dalam 2 minggu!',
      ],
    },
    {
      id: 'custom-jaket',
      label: 'Jaket, Bomber & Almamater',
      tagline: 'Jaket angkatan, bomber korporat, varsity, & jas almamater',
      recommendedFabric: 'Taslan Milky Waterproof, Canvas Suede, & Baby Terry',
      minOrder: 'Mulai 18 – 500+ pcs',
      workshopSpecs: [
        'Resleting YKK Lancar & Kancing Snap Logam',
        'Furing Dalam Adem (Quilting / Dormeuil / Mesh)',
        'Dilengkapi Saku Dalam Rahasia (Hidden Pocket)',
      ],
      stageActions: [
        'Penentuan kombinasi bahan luar & furing dalam, warna rib karet, serta posisi bordir dada/punggung.',
        'Pemotongan serentak layer luar + furing dalam, dilanjutkan pembordiran patch emblem tebal.',
        'Perakitan jaket, pemasangan zipper YKK, saku dalam, rib kerah/lengan, dan uji simetri potongan.',
        'Inspeksi kekuatan resleting & jahitan, steam-form rapi, kemas satuan siap distribusi di Hari ke-14!',
      ],
    },
    {
      id: 'blazer-seragam',
      label: 'Blazer & Seragam Kantor',
      tagline: 'Jas eksekutif, seragam front-liner bank, & hospitality hotel',
      recommendedFabric: 'Semi-Wool Italia 280gsm & High-Twist Tropical Gabardine',
      minOrder: 'Mulai 12 – 300+ set',
      workshopSpecs: [
        'Konstruksi Bahu Tegas Half-Canvas',
        'Full Lining Viscose Sejuk & Jatuh Rapi',
        'Dikemas Eksklusif dengan Garment Bag',
      ],
      stageActions: [
        'Pemilihan swatch semi-wool, penyesuaian potongan siluet pria/wanita, & kunci daftar ukuran personel.',
        'Pemotongan pola tailored presisi serta pelapisan interlining half-canvas pada dada dan kerah lapel.',
        'Penjahitan konstruksi blazer oleh tailor jas senior, pembuatan lubang kancing eyelet, & pasang lining.',
        'Press uap pada manekin anatomi 3D, masuk garment bag berlabel nama staf, selesai tepat 14 hari!',
      ],
    },
  ],
  ctaBadge: 'Jaminan Pasti Jadi 2 Minggu · Konsultasi Gratis',
  ctaTitle: 'Mau Custom Baju, PDH, atau Seragam? Pasti Jadi 14 Hari!',
  ctaSubtitle:
    'Kirimkan desain atau ide kasar Anda sekarang. Tim Salawasna siap membantu buatkan mockup, rekomendasi bahan terbaik, dan mengunci jadwal selesai 2 minggu untuk Anda.',
  ctaBullet1: 'Gratis konsultasi bahan & mockup desain',
  ctaBullet2: 'Garansi selesai tepat 14 hari & kirim se-Indonesia',
};

export const DEFAULT_TESTIMONIALS_CONTENT: TestimonialsContentConfig = {
  badge: 'Standar Kriya & Kepercayaan Klien',
  title: 'Detail Tersembunyi yang Membedakan Kelasnya.',
  subtitle:
    'Kualitas jahitan yang rapi dan ketepatan janji 2 minggu dibuktikan langsung oleh ratusan instansi, komunitas, dan brand yang terus kembali memesan.',
  guaranteeNote: 'Garansi Revisi Jahitan 30 Hari',
  anatomySpecs: [
    {
      id: 'canvas',
      badge: 'Struktur & Pola',
      title: 'Pola Ergonomis Nyaman & Siluet Tegas',
      metric: 'Grading Proporsional XS – 5XL',
      description:
        'Baik untuk Custom PDH lapangan maupun blazer kantor, pola kami dikalibrasi mengikuti postur Nusantara agar leluasa bergerak seharian namun tetap terlihat rapi.',
      points: [
        'Potongan bahu dan lengan proporsional tidak mengatung',
        'Tersedia ventilasi airflow & lining sejuk sesuai jenis baju',
      ],
    },
    {
      id: 'stitch',
      badge: 'Jahitan & Bordir',
      title: 'Kerapatan 14 SPI, Jahit Rantai & Bordir Rapat',
      metric: '12–14 Stitches / Inch',
      description:
        'Setiap pakaian dijahit rapat menggunakan benang core-spun kuat, diperkuat jahitan bartack di sudut saku, serta bordir komputer yang padat dan tajam.',
      points: [
        'Bordir logo instansi/komunitas presisi tidak mudah berbulu',
        'Lubang kancing rapi & kancing terpasang ekstra kuat',
      ],
    },
    {
      id: 'finish',
      badge: 'Tepat 14 Hari',
      title: 'Manajemen Lini Terjadwal & Steam Akhir',
      metric: 'Pasti Jadi dalam 2 Minggu',
      description:
        'Alur produksi kami dipantau harian dari meja potong hingga QC akhir sehingga pesanan Anda dijamin siap kirim tepat di hari ke-14 tanpa molor.',
      points: [
        'Steam-press uap rapi siap langsung dipakai saat paket dibuka',
        'Pengemasan individual berlabel ukuran / nama anggota',
      ],
    },
  ],
  voices: [
    {
      id: 'voice-1',
      quote:
        'Pesan 145 pcs Custom PDH himpunan lengkap dengan 4 titik bordir dan ventilasi punggung—benar-benar selesai dalam 13 hari! Jahitan rantainya rapi banget.',
      author: 'Fajar Ramadhan',
      role: 'Koordinator Divisi Logistik — Organisasi Kampus Bandung',
      orderTag: '145 Pcs Custom PDH Bordir Lengkap',
    },
    {
      id: 'voice-2',
      quote:
        'Seragam blazer & kemeja untuk 180 staf front-liner kami selesai tepat 2 minggu sesuai janji kontrak. Jatuh bahunya mewah dan revisi ukuran hampir nol.',
      author: 'Hendra Wijaya',
      role: 'VP Human Capital — Institusi Perbankan Nasional',
      orderTag: '180 Set Seragam & Blazer Kantor',
    },
    {
      id: 'voice-3',
      quote:
        'Custom baju koleksi brand kami dikerjakan sangat teliti dari pemilihan kain sampai pasang woven label. Adminnya responsif dan jadwal 14 harinya selalu on-time.',
      author: 'Clarissa Halim',
      role: 'Founder — Label Fashion Independen Jakarta',
      orderTag: '320 Pcs Custom Baju & Outerwear',
    },
  ],
};

export const BUILTIN_STUDIO_IMAGES = [
  { label: 'Blazer & PDH Korporat Eksekutif', url: '/images/catalog-corporate.jpg' },
  { label: 'Custom Baju & Outerwear Fashion', url: '/images/catalog-fashion.jpg' },
  { label: 'Custom Outfit & Bespoke Silk', url: '/images/catalog-custom.jpg' },
  { label: 'Kemeja Seragam & Tunik Mandarin', url: '/images/catalog-hospitality.jpg' },
  { label: 'Manekin Hero Beige Blazer', url: '/images/hero-mannequin.jpg' },
  { label: 'Mesin Jahit Workshop Salawasna', url: '/images/about-sewing.jpg' },
] as const;

export const NAV_ITEMS = [
  { label: 'Home', href: '#home' },
  { label: 'About', href: '#about' },
  { label: 'Services', href: '#services' },
  { label: 'Portfolio', href: '#portfolio' },
  { label: 'Process', href: '#process' },
  { label: 'Contact', href: '#contact' },
] as const;

export const HERO_FEATURES = DEFAULT_HERO_CONTENT.features;
export const CREDIBILITY_STATS = [
  { id: 'projects', target: 500, suffix: '+', label: 'Project Selesai' },
  { id: 'satisfaction', target: 98, suffix: '%', label: 'Kepuasan Klien' },
  { id: 'years', target: 5, suffix: '+', label: 'Tahun Pengalaman' },
] as const;

export const CATALOG_CATEGORIES: CatalogCategory[] = [
  'Semua',
  'Seragam Korporat',
  'Fashion Brand',
  'Custom Outfit',
];

export const GARMENT_SHOWCASE: GarmentShowcaseItem[] = [
  {
    id: 'custom-pdh-kemeja',
    code: 'SLW-PDH-101',
    category: 'Seragam Korporat',
    title: 'Custom PDH, PDL & Kemeja Tim Profesional',
    subtitle: 'Seragam Kantor, Organisasi, Kampus & Komunitas — Pasti Jadi 2 Minggu',
    priceFrom: 'Rp 145.000 / pcs',
    moq: 'Min. 12 pcs',
    leadTimeDays: 'Pasti Jadi 14 Hari',
    image: '/images/catalog-hospitality.jpg',
    sizes: ['XS', 'S', 'M', 'L', 'XL', 'XXL', '3XL–5XL'],
    fabrics: ['Nagata Drill Original', 'American Drill Unione', 'Ripstop & Tropical Cotton'],
    swatches: [
      { name: 'Khaki Sand PDH', color: '#C9B399', finish: 'Nagata Drill Adem' },
      { name: 'Navy Instansi', color: '#232B38', finish: 'American Drill Kuat' },
      { name: 'Olive Tactical', color: '#585A48', finish: 'Ripstop Breathable' },
    ],
    description:
      'Pembuatan Custom PDH dan kemeja seragam dengan jahitan rantai ganda, ventilasi udara punggung (airflow mesh) agar tetap sejuk di lapangan, serta bordir komputer berdensitas tinggi yang tajam dan awet.',
    craftHighlights: [
      'Jaminan produksi selesai tepat 14 hari (2 minggu)',
      'Gratis desain mockup digital & bebas titik bordir komputer',
      'Kemas rapi berlabel ukuran / nama masing-masing anggota',
    ],
    specialist: {
      name: 'Raka Suryadinata',
      role: 'Kepala Produksi PDH & Seragam',
      atelier: 'Workshop Salawasna — Bandung',
      experience: '11 Tahun Konveksi Seragam',
    },
    paymentTerms: {
      scheme: 'DP 50% · Pelunasan Saat Foto/Video QC Selesai',
      qcGuarantee: 'Garansi Tepat Waktu 14 Hari & Revisi Jahitan',
    },
  },
  {
    id: 'exec-blazer-coat',
    code: 'SLW-CRP-204',
    category: 'Seragam Korporat',
    title: 'Executive Double-Breasted Uniform Blazer',
    subtitle: 'Seragam Direksi, Perbankan & Korporasi — Pasti Jadi 14 Hari',
    priceFrom: 'Rp 385.000 / pcs',
    moq: 'Min. 12 pcs',
    leadTimeDays: 'Pasti Jadi 14 Hari',
    image: '/images/catalog-corporate.jpg',
    sizes: ['XS', 'S', 'M', 'L', 'XL', 'Custom Fit'],
    fabrics: ['Semi-Wool Italia 280gsm', 'High-Twist Gabardine', 'Full Viscose Lining'],
    swatches: [
      { name: 'Warm Taupe Wool', color: '#6E6055', finish: 'Matte Twill 280gsm' },
      { name: 'Obsidian Charcoal', color: '#262220', finish: 'Italian Semi-Wool' },
      { name: 'Sandstone Executive', color: '#C8B29B', finish: 'Tropical Gabardine' },
    ],
    description:
      'Konstruksi jas korporat berstruktur half-canvas dengan bahu tegas namun ringan untuk mobilitas harian. Dilengkapi kancing kustom dan jahitan rapi berstandar tailor eksekutif.',
    craftHighlights: [
      'Pola grading proporsional Asia (XS hingga 4XL)',
      'Bordir komputer densitas tinggi atau pin logam',
      'Selesai terjadwal 14 hari lengkap dengan garment bag',
    ],
    specialist: {
      name: 'Raka Suryadinata',
      role: 'Lead Corporate Pattern Maker',
      atelier: 'Workshop Salawasna — Bandung',
      experience: '11 Tahun Tailoring Korporat',
    },
    paymentTerms: {
      scheme: 'DP 50% · Pelunasan Setelah QC Lulus',
      qcGuarantee: 'Inspeksi 3-Tahap & Garansi Jahitan 30 Hari',
    },
  },
  {
    id: 'textured-tweed-overcoat',
    code: 'SLW-FSH-118',
    category: 'Fashion Brand',
    title: 'Custom Baju & Koleksi Fashion Brand (CMT / FOB)',
    subtitle: 'Produksi Kemeja, Jaket & Outerwear untuk Label Fashion Lokal',
    priceFrom: 'Rp 165.000 / pcs',
    moq: 'Min. 24 pcs / artikel',
    leadTimeDays: 'Pasti Jadi 14 Hari',
    image: '/images/catalog-fashion.jpg',
    sizes: ['S', 'M', 'L', 'XL', 'All Size Editorial'],
    fabrics: ['Japanese Cotton Twill', 'Textured Bouclé Tweed', 'Linen & Rayon Premium'],
    swatches: [
      { name: 'Ivory Champagne', color: '#EAE0D3', finish: 'Textured Weave' },
      { name: 'Oatmeal Melange', color: '#CBB8A3', finish: 'Organic Cotton Twill' },
      { name: 'Espresso Dark', color: '#3A2E27', finish: 'Heavyweight Twill' },
    ],
    description:
      'Layanan produksi custom baju dan koleksi ready-to-wear berstandar butik untuk fashion brand. Termasuk pembuatan pola, pemasangan woven label brand Anda, hangtag, dan steam-press.',
    craftHighlights: [
      'Jaminan kerahasiaan desain & pola eksklusif brand Anda',
      'Produksi cepat 14 hari untuk kejar jadwal rilis koleksi',
      'Finishing uap press industri & quality control per helai',
    ],
    specialist: {
      name: 'Nadia Pramesti',
      role: 'Head of Fashion Brand Production',
      atelier: 'Studio Sampling Salawasna',
      experience: '40+ Koleksi Label Independen',
    },
    paymentTerms: {
      scheme: 'DP 50% · Termin Produksi Transparan',
      qcGuarantee: 'Zero-Defect Tolerance & Steam-Press Individual',
    },
  },
  {
    id: 'bespoke-silk-kebaya-jacket',
    code: 'SLW-CST-089',
    category: 'Custom Outfit',
    title: 'Custom Outfit Seragam Keluarga & Acara Spesial',
    subtitle: 'Busana Acara, Bridesmaid, Seragam Panitia & Bespoke Personal',
    priceFrom: 'Rp 450.000 / set',
    moq: 'Mulai 1–12 pcs',
    leadTimeDays: '10–14 Hari Selesai',
    image: '/images/catalog-custom.jpg',
    sizes: ['Ukur Badan Personal / Custom Size'],
    fabrics: ['Champagne Raw Silk', 'Semi-Wool Halus', 'Satin Duchess Matte'],
    swatches: [
      { name: 'Champagne Raw Silk', color: '#DFCBB2', finish: 'Natural Slub Sheen' },
      { name: 'Pearl Alabaster', color: '#F2EBE2', finish: 'Soft Matte Finish' },
      { name: 'Rosewood Gold', color: '#B89476', finish: 'Duchess Satin' },
    ],
    description:
      'Jahitan custom outfit satuan maupun rombongan dengan pengukuran akurat agar jatuhnya pas di badan dan nyaman dipakai sepanjang acara penting Anda—dijamin selesai sebelum hari H dalam 2 minggu.',
    craftHighlights: [
      'Bisa request model baju dari foto referensi pilihan Anda',
      'Sesi konsultasi ukuran mudah (offline maupun panduan online)',
      'Jaminan selesai tepat 10–14 hari siap pakai',
    ],
    specialist: {
      name: 'Ibu Ratna Komala',
      role: 'Master Bespoke Couturier',
      atelier: 'Private Fitting Room — Salawasna',
      experience: '16 Tahun Custom Attire',
    },
    paymentTerms: {
      scheme: 'Booking Slot 50% · Pelunasan Saat Baju Selesai',
      qcGuarantee: 'Jaminan Pas Badan & Tepat Jadwal Acara',
    },
  },
];

export const FABRIC_GUIDE_ITEMS = [
  {
    name: 'Nagata & American Drill (Favorit PDH)',
    gsm: '210–245 GSM',
    bestFor: 'Custom PDH, PDL, Kemeja Organisasi & Seragam Lapangan',
    feel: 'Serat diagonal kuat, menyerap keringat, warna awet tidak mudah pudar, dan sangat rapi saat dibordir.',
  },
  {
    name: 'Semi-Wool & Tropical Gabardine',
    gsm: '240–290 GSM',
    bestFor: 'Jas Eksekutif, Blazer Korporat, Celana Tailored',
    feel: 'Jatuh tegas, tidak mudah kusut, sirkulasi udara sejuk di ruang ber-AC maupun semi-outdoor.',
  },
  {
    name: 'Japanese Cotton Twill, Toyobo & Combed',
    gsm: '165–220 GSM',
    bestFor: 'Custom Baju Komunitas, Kemeja Kerja Smart-Casual, Kaos Premium',
    feel: 'Halus di kulit, adem dipakai harian, dan memberikan tampilan modern yang bersih.',
  },
  {
    name: 'Taslan, Canvas Suede & Raw Silk',
    gsm: '180–310 GSM',
    bestFor: 'Custom Jaket Bomber, Almamater, & Custom Outfit Acara',
    feel: 'Pilihan tangguh tahan angin untuk jaket hingga kilau elegan untuk busana seremonial.',
  },
];

export const PROCESS_STEPS = DEFAULT_PROCESS_CONTENT.steps;
