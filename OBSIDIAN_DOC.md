---
title: "Salawasna Web"
tags:
  - project
  - auto-brain
  - status/completed
status: completed
created: 2026-12-27
last_updated: 2026-12-31 02:41:00
tech_stack:
  - "[[React 18]]"
  - "[[TypeScript]]"
  - "[[Vite 6]]"
  - "[[Tailwind CSS v4]]"
  - "[[Framer Motion]]"
  - "[[Lucide React]]"
  - "[[Konva & React-Konva]]"
  - "[[Three.js & React Three Fiber]]"
  - "[[Blender 5.3 GLB Pipeline]]"
skills:
  - "[[Skill: frontend-design]]"
---

# [[Salawasna Web]] Brain & Documentation

> [!INFO] Project Summary
> Website showcase dan aplikasi katalog produksi interaktif untuk **Salawasna (Premium Tailor & Garment Vendor)**. Mengusung tema **Silk & Frosted Glass** (*Organic Luxury Glassmorphism* + *Neo-Editorial* bergaya `djoy9.com` & konsol kaca *Novara*) yang mencakup seluruh 5 tahapan Master Prompt secara terpadu.

## 🧭 System Overview & Architecture
- **Type**: Interactive Single-Page Web Application (SPA)
- **Core Components**:
  - `[[FloatingNavbar]]` & `[[ScrollThreadBar]]`: Navigasi kapsul kaca melayang dengan indikator aktif `layoutId` spring, *top silk scrim*, serta bilah progres benang *scroll* emas-espresso di tepi atas layar.
  - `[[HeroSection]]` & `[[AtelierSelvedgeRibbon]]`: Tata letak asimetris dengan bingkai vitrin lengkung *couture* berinteraksi 3D tilt, segel *swatch* kain melayang, meteran progres 3 pilar kriya, *Glass Feature Strip* taktil, dan pita *selvedge* atelier berjalan halus.
  - `[[AboutSection]]`: Layout bercerita 3 kolom asimetris dengan fotografi makro mesin jahit, kartu *overlay* *"Sejak 2020"*, panel ekspansi tiga pilar QC workshop, serta statistik kredibilitas *count-up* (`500+`, `98%`, `5+`).
  - `[[InteractiveCatalogSection]]`: Konsol bento *glass-novara-shell* refraktif di atas lengkung arsitektural 3D, dilengkapi pemilih *swatch* kain tenun interaktif, *Detail Zoom Lightbox*, pencarian instan, dan *Atelier Production Concierge*.
  - `[[CraftsmanshipAndVoicesSection]]`: Bento *Anatomi Konstruksi Salawasna* 3-tab (*Half-Canvas*, *14 SPI Lockstitch*, *Pre-Wash Steam*) berdampingan dengan testimoni klien korporat, *fashion brand*, dan *bespoke*.
  - `[[ProcessSection]]`: **Simulator Produksi Interaktif Pasti Jadi 14 Hari (2 Minggu)** — memungkinkan pengunjung memilih jenis pakaian (*Custom PDH/PDL*, *Custom Baju & Kemeja*, *Jaket/Almamater*, *Blazer Kantor*), memilih tanggal mulai order & jumlah pcs, melihat estimasi tanggal kalender pasti selesai (H+14), memutar simulasi tahap `01`–`04` (`Hari 1–2`, `Hari 3–5`, `Hari 6–12`, `Hari 13–14`), serta mengunci slot produksi.
  - `[[SalawasnaStore]]`, `[[AdminDashboard]]` (`/admin`) & `[[AdminQuickEditBadge]]`: **Full-Website Beginner-Friendly CMS** (7 modul berurutan dari atas ke bawah halaman: Beranda, Tentang Kami, Katalog Produk, Proses 14 Hari & CTA, Kualitas & Testimoni, Kontak & Footer, serta Kotak Masuk Quote) lengkap dengan tombol melayang *"Edit Bagian Ini"* langsung pada halaman publik ketika mode admin aktif.
  - `[[CustomizerStudio]]` (`/customizer`), `[[GarmentCanvas2D]]`, `[[GarmentViewer3D]]` & `[[studioCmsBridge]]`: **Salawasna Custom Garment Studio (Tahap 1–4)** — workspace kustomisasi baju 2D & 3D interaktif bertema *Silk & Frosted Glass* (lazy-loaded `react-konva`, `@react-three/fiber` v8, `@react-three/drei` v9, dan `@imgly/background-removal`), dilengkapi toggle **2D Edit / 3D Modular** dengan fallback WebGL & Error Boundary, proyeksi real-time tekstur kain + logo/patch ke model 3D berstandar manekin kayu, Roster CSV, kalkulator grosir real-time, serta `SpecSheetPrintView`.
- **Key Relationships & Flow**: `[[App]]` mengelola state dialog penawaran (`QuoteModal`) yang dapat dipicu secara kontekstual dari `[[FloatingNavbar]]`, artikel aktif di `[[InteractiveCatalogSection]]`, maupun formulir cepat di `[[ProcessSection]]`.

## 🛠️ Tech Stack & Dependencies
- **Core**: [[React 18]], [[TypeScript]], [[Vite 6]]
- **Libraries & Tools**: [[Tailwind CSS v4]], [[Framer Motion]], [[Lucide React]]

## 🧠 Custom Agent Skills & Tools
- `[[Skill: frontend-design]]`: Memandu arah estetika *Silk & Frosted Glass*, sistem token warna hangat `#F3E9DF`–`#1E1916`, tipografi `Playfair Display` + `Plus Jakarta Sans`, serta kurasi interaksi bebas klise AI ([SKILL.md](file:///C:/Users/Lenovo/.gemini/config/skills/frontend-design/SKILL.md)).

## 🔬 Research, Reports & Knowledge Base
- **[2026-12-27] [[Silk & Frosted Glass Design System Specification]]**: Spesifikasi palet warna, token permukaan kaca buram, skala tipografi, dan revisi tata letak untuk menghindari pola generik pada `[docs/specs/silk-frosted-glass-design-system.md](file:///c:/Users/Lenovo/Documents/salawasna_sample_web/docs/specs/silk-frosted-glass-design-system.md)`.

## 📁 Directory Structure
```text
salawasna_sample_web/
├── docs/
│   └── specs/
│       └── silk-frosted-glass-design-system.md
├── public/
│   ├── favicon.svg
│   ├── robots.txt
│   ├── models/
│   │   ├── kemeja_kantor.glb
│   │   ├── kemeja_kerja.glb
│   │   ├── pdh.glb
│   │   └── polo.glb
│   └── images/
│       ├── hero-mannequin.jpg
│       ├── about-sewing.jpg
│       ├── catalog-corporate.jpg
│       ├── catalog-fashion.jpg
│       ├── catalog-custom.jpg
│       └── catalog-hospitality.jpg
├── src/
│   ├── components/
│   │   ├── customizer/
│   │   │   ├── ArtworkUploader.tsx
│   │   │   ├── CustomizerStudio.tsx
│   │   │   ├── FabricSelector.tsx
│   │   │   ├── GarmentCanvas2D.tsx
│   │   │   ├── GarmentViewer3D.tsx
│   │   │   ├── PartColorControls.tsx
│   │   │   ├── PatchGeneratorPanel.tsx
│   │   │   ├── PriceEstimatorBar.tsx
│   │   │   ├── PrintMethodPanel.tsx
│   │   │   ├── RosterSizeManager.tsx
│   │   │   ├── SpecSheetPrintView.tsx
│   │   │   ├── WebGLErrorBoundary.tsx
│   │   │   └── ZonePresetBar.tsx
│   │   ├── AboutSection.tsx
│   │   ├── AdminDashboard.tsx
│   │   ├── AdminQuickEditBadge.tsx
│   │   ├── AtelierSelvedgeRibbon.tsx
│   │   ├── BrandIcons.tsx
│   │   ├── CraftsmanshipAndVoicesSection.tsx
│   │   ├── EditorialFooter.tsx
│   │   ├── FloatingNavbar.tsx
│   │   ├── HeroSection.tsx
│   │   ├── InteractiveCatalogSection.tsx
│   │   ├── MagneticButton.tsx
│   │   ├── ProcessSection.tsx
│   │   ├── QuoteModal.tsx
│   │   └── ScrollThreadBar.tsx
│   ├── context/
│   │   └── SalawasnaStore.tsx
│   ├── data/
│   │   ├── fabrics.ts
│   │   ├── garments.ts
│   │   ├── pricingConfig.ts
│   │   ├── printMethods.ts
│   │   ├── printRules.ts
│   │   ├── salawasnaData.ts
│   │   └── sizeChart.ts
│   ├── services/
│   │   ├── bgRemovalService.ts
│   │   ├── studioCmsBridge.ts
│   │   └── whatsappService.ts
│   ├── types/
│   │   └── studio.ts
│   ├── utils/
│   │   ├── artworkEffects.ts
│   │   ├── csvRoster.ts
│   │   ├── pricingCalculator.ts
│   │   ├── printValidator.ts
│   │   ├── unitConverter.ts
│   │   └── webglSupport.ts
│   ├── App.tsx
│   ├── index.css
│   └── main.tsx
├── .env.example
├── index.html
├── OBSIDIAN_DOC.md
├── package.json
├── tsconfig.json
├── vercel.json
└── vite.config.ts
```

## ✅ Completed Features & Work Log
- **[2026-12-27] [[Silk & Frosted Glass Design System Specification]]**: Menyusun sistem token warna *Warm Champagne* (`#F3E9DF`), *Deep Espresso* (`#1E1916`), dan utilitas permukaan kaca buram di `[src/index.css](file:///c:/Users/Lenovo/Documents/salawasna_sample_web/src/index.css)`.
- **[2026-12-27] [[Editorial Photography Suite]]**: Menghasilkan 6 aset fotografi studio seragam dengan pencahayaan hangat dan manekin kayu di `public/images/`.
- **[2026-12-27] [[FloatingNavbar]] & [[HeroSection]] (Tahap 1)**: Membangun navigasi kapsul kaca, tombol magnetik `[[MagneticButton]]`, hero asimetris dengan paralaks halus, dan strip 4 keunggulan utama.
- **[2026-12-27] [[AboutSection]] (Tahap 2)**: Mengimplementasikan grid editorial 3 kolom, kartu *overlay* *"Sejak 2020"*, ekspansi komitmen QC workshop, dan animasi angka *count-up* saat masuk *viewport*.
- **[2026-12-27] [[InteractiveCatalogSection]] (Tahap 3)**: Mengadaptasi antarmuka kaca *Novara* menjadi konsol eksplorasi layanan dan *Atelier Production Concierge* dengan filter kategori bertransisi `layoutId`, panduan kain GSM, dan simulator waktu produksi.
- **[2026-12-27] [[ProcessSection]], [[QuoteModal]] & [[EditorialFooter]] (Tahap 4 & 5)**: Menyelesaikan timeline 4 langkah produksi, banner CTA interaktif, modal penawaran berdukungan `useReducedMotion`, dan footer bertipografi display `SALAWASNA` penuh.
- **[2026-12-28] [[Live Browser Visual QA & UI Polish]]**: Mengaudit tampilan langsung pada `http://localhost:5173/` (desktop `1440×900` & mobile `375×812`) serta memoles proporsi tinggi konsol `[[InteractiveCatalogSection]]`, keterbacaan penuh tanpa teks terpotong pada kartu spesialis & skema pembayaran, *placeholder* `[[QuoteModal]]`, serta *top scrim* kaca buram pada `[[FloatingNavbar]]` saat halaman di-*scroll*.
- **[2026-12-28] [[Couture Visual Elevation & Atelier Bento]]**: Meningkatkan estetika halaman dengan tekstur serat sutra mikro (`.silk-grain-overlay`), shader kaca refraktif `.glass-novara-shell`, vitrin lengkung manekin 3D tilt & segel *swatch* kain di `[[HeroSection]]`, pita `[[AtelierSelvedgeRibbon]]`, pemilih *swatch* tenun & *detail zoom lightbox* di `[[InteractiveCatalogSection]]`, section baru `[[CraftsmanshipAndVoicesSection]]` (anatomi konstruksi & suara klien), serta animasi benang progresif pada `[[ProcessSection]]`.
- **[2026-12-30] [[Atelier Admin Studio (/admin), SEO & Vercel Config]]**: Membangun `[[SalawasnaStore]]` dan `[[AdminDashboard]]` (`/admin`) untuk mengelola katalog, harga, MOQ, *swatch* kain, unggah foto produk terkompresi, kotak masuk penawaran (*Quote Inbox*), pusat konfigurasi kontak, dan *Export/Import JSON*; dilengkapi *favicon* brand (`public/favicon.svg`), metadata OpenGraph + JSON-LD `LocalBusiness` di `index.html`, `robots.txt`, serta `vercel.json` untuk *deployment* SPA di Vercel.
- **[2026-12-30] [[Interactive 14-Day Garment Simulator & 100% Full-Website CMS]]**: Membangun ulang `[[ProcessSection]]` menjadi simulator interaktif **Pasti Jadi 14 Hari (2 Minggu)** untuk *Custom PDH/PDL*, *Custom Baju*, *Jaket*, dan *Blazer* dengan kalkulator tanggal kalender selesai otomatis dan tombol *Auto-Play* simulasi; memperluas `[[AdminDashboard]]` & `[[SalawasnaStore]]` agar mencakup 100% konten website publik (7 modul berurutan ramah pemula) serta menambahkan `[[AdminQuickEditBadge]]` untuk lompat edit langsung dari halaman depan.
- **[2026-12-30] [[Custom Garment Studio — Tahap 1: Fondasi Data & Jembatan SalawasnaStore]]**: Menambahkan skema tipe `src/types/studio.ts`, basis data modular (`fabrics.ts`, `garments.ts`, `printMethods.ts`, `printRules.ts`, `pricingConfig.ts`, `sizeChart.ts`), `.env.example`, jembatan *Single Source of Truth* `[[studioCmsBridge]]` (dengan parser integer murni `priceFrom` & `moq`), route lazy-loaded `/customizer` (`[[CustomizerStudio]]` bertema *Silk & Frosted Glass* tanpa *Floating Admin Helper Bar*), tautan **"Custom Studio"** di `[[FloatingNavbar]]`, serta tombol **"Kustomisasi Model Ini"** di `[[InteractiveCatalogSection]]`.
- **[2026-12-30] [[Custom Garment Studio — Tahap 2: Customizer MVP 2D Interaktif]]**: Memasang `konva@^9.3.18`, `react-konva@^18.2.10`, dan `@imgly/background-removal@^1.5.8`; membangun `[[GarmentCanvas2D]]` (4 model × 4 sisi, tekstur kain tenun, safe area `cm`, transformer drag/resize/rotate), `[[PartColorControls]]` (Undo/Redo + swatch CMS), `[[FabricSelector]]`, `[[ArtworkUploader]]` (validasi 5 MB, crop berbentuk, lazy remove BG + batal/fallback), `[[PatchGeneratorPanel]]`, `[[ZonePresetBar]]`, serta `[[PrintMethodPanel]]` + `printValidator.ts` (*Smart Validation Matrix*).
- **[2026-12-30] [[Custom Garment Studio — Tahap 3: Roster CSV, Kalkulator Grosir, Spec Sheet & Quote Inbox]]**: Menambahkan `csvRoster.ts` & `[[RosterSizeManager]]` (rekap `S`–`5XL` + roster per orang + template/import CSV tanpa dependency baru), `pricingCalculator.ts` & `[[PriceEstimatorBar]]` (rincian real-time + estimasi 14 hari), `whatsappService.ts` & `[[SpecSheetPrintView]]` (`@media print` polos `#FFFFFF` tanpa shading, Download Mockup PNG, Salin Teks, Kirim WA, Simpan ke Penawaran), serta integrasi `[[QuoteModal]]` + Kotak Masuk Quote `[[AdminDashboard]]` dengan thumbnail mikro JPEG `200px`.
- **[2026-12-30] [[Custom Garment Studio — Tahap 4: Upgrade 3D Preset Modular (React Three Fiber)]]**: Memasang `three@0.170.0`, `@react-three/fiber@8.17.10`, dan `@react-three/drei@9.120.4` (kompatibel React 18); membangun `[[GarmentViewer3D]]` lazy-loaded lengkap dengan `webglSupport.ts` dan `[[WebGLErrorBoundary]]` untuk fallback mulus ke mode 2D.
- **[2026-12-30] [[Blender 5.3 Modular GLB Asset — Uji Kualitas polo.glb (17 Mesh Varian) & Extended Color Picker]]**: Memodelkan aset 3D pakaian nyata pertama `public/models/polo.glb` (`~2.85 MB`) langsung di [[Blender 5.3 GLB Pipeline]] dengan **17 mesh varian modular** (`front`, `back`, `collar_polo`, `collar_shanghai`, `sleeve_short_l/r`, `cuff_short_l/r`, `sleeve_long_l/r`, `cuff_long_l/r`, `placket`, `button_1..3`, `pocket`) sehingga dropdown Kerah, Lengan, dan Saku mengubah geometri 3D secara real-time di `[[GarmentViewer3D]]`; memperbaiki lifecycle `<Canvas frameloop>` agar bebas bug WebGL context lost saat berpindah tab 2D/3D; serta memperluas `[[PartColorControls]]` menjadi **30 swatch warna konveksi berbentuk bulat**, tombol bulat **Custom Color Picker**, dan kotak input **`#HEX`** yang tervalidasi 6 digit secara real-time.
- **[2026-12-31] [[Blender 5.3 Modular GLB Suite — pdh.glb, kemeja_kantor.glb, & kemeja_kerja.glb]]**: Melengkapi seluruh 4 aset `.glb` modular (`pdh.glb` 44 mesh, `kemeja_kantor.glb` 24 mesh, dan `kemeja_kerja.glb` 45 mesh) di `public/models/` dengan varian kerah (`collar_shirt`, `collar_shanghai`, `collar_camp`), varian lengan (`short`, `long`, `skoder`), detail saku/flap/welt/pen-slot, epaulette, ventilasi punggung, dan piping wearpack yang tersinkronisasi ke `[[GarmentViewer3D]]`.

## 📌 TODO Roadmap & Next Steps
- [x] Perancangan sistem desain *Silk & Frosted Glass* dan inisialisasi Vite + React + TypeScript
- [x] Pembuatan 6 aset visual editorial manekin, mesin jahit, dan katalog busana
- [x] Implementasi Tahap 1–5 sesuai Master Prompt Salawasna
- [x] Audit visual langsung (Desktop & Mobile) serta pemolesan detail tipografi & konsol katalog
- [x] Pembuatan Dashboard Admin Lokal (`/admin`) untuk kelola katalog, harga, MOQ, *swatch*, foto, kontak, & *Export/Import JSON*
- [x] Optimasi metadata SEO / OpenGraph, JSON-LD, Favicon SVG, & konfigurasi routing `vercel.json`
- [x] Custom Garment Studio — Tahap 1: Fondasi Data Studio, `studioCmsBridge`, Route `/customizer`, & Kerangka Studio
- [x] Custom Garment Studio — Tahap 2: Kanvas Interaktif 2D (`react-konva`), Crop, Auto Remove BG, Patch Generator, & Smart Validation
- [x] Custom Garment Studio — Tahap 3: Roster Ukuran/Nama CSV, Kalkulator Grosir Lengkap, Spec Sheet Print-Ready, & Integrasi Quote Inbox
- [x] Custom Garment Studio — Tahap 4: Modular 3D Viewer (`@react-three/fiber` v8 + `@react-three/drei` v9) & Fallback WebGL
- [ ] Custom Garment Studio — Tahap 5: Mode Upload Foto ke 3D (`PhotoTo3DPanel` + `imageTo3dService`) & Polishing Akhir
- [ ] Publikasi (*deploy*) ke Vercel & migrasi opsional ke Supabase
