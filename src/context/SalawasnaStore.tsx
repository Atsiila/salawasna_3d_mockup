import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  AboutContentConfig,
  DEFAULT_ABOUT_CONTENT,
  DEFAULT_HERO_CONTENT,
  DEFAULT_PROCESS_CONTENT,
  DEFAULT_SITE_SETTINGS,
  DEFAULT_TESTIMONIALS_CONTENT,
  GARMENT_SHOWCASE,
  GarmentShowcaseItem,
  HeroContentConfig,
  ProcessContentConfig,
  QuoteLeadItem,
  SiteSettings,
  TestimonialsContentConfig,
} from '../data/salawasnaData';

const STORAGE_KEY = 'salawasna_cms_v2';
const LEGACY_KEY = 'salawasna_cms_v1';
export const ADMIN_SESSION_KEY = 'salawasna_admin_unlocked';

export interface CmsSnapshot {
  version: number;
  updatedAt: string;
  settings: SiteSettings;
  hero: HeroContentConfig;
  about: AboutContentConfig;
  process: ProcessContentConfig;
  testimonials: TestimonialsContentConfig;
  catalog: GarmentShowcaseItem[];
  quotes: QuoteLeadItem[];
}

interface SalawasnaStoreContextValue {
  settings: SiteSettings;
  hero: HeroContentConfig;
  about: AboutContentConfig;
  process: ProcessContentConfig;
  testimonials: TestimonialsContentConfig;
  catalog: GarmentShowcaseItem[];
  quotes: QuoteLeadItem[];
  updatedAt: string;
  isAdminUnlocked: boolean;
  setAdminUnlocked: (unlocked: boolean) => void;
  updateSettings: (next: Partial<SiteSettings>) => void;
  updateHero: (next: HeroContentConfig) => void;
  updateAbout: (next: AboutContentConfig) => void;
  updateProcess: (next: ProcessContentConfig) => void;
  updateTestimonials: (next: TestimonialsContentConfig) => void;
  upsertCatalogItem: (item: GarmentShowcaseItem) => void;
  deleteCatalogItem: (id: string) => void;
  moveCatalogItem: (id: string, direction: 'up' | 'down') => void;
  duplicateCatalogItem: (id: string) => GarmentShowcaseItem | null;
  addQuoteLead: (
    lead: Omit<QuoteLeadItem, 'id' | 'createdAt' | 'status'>
  ) => QuoteLeadItem;
  updateQuoteStatus: (id: string, status: QuoteLeadItem['status']) => void;
  deleteQuoteLead: (id: string) => void;
  exportJsonSnapshot: () => string;
  importJsonSnapshot: (rawJson: string) => { ok: boolean; error?: string };
  resetSectionToDefault: (
    section: 'hero' | 'about' | 'process' | 'testimonials' | 'catalog' | 'settings'
  ) => void;
  resetToDefaults: () => void;
}

const DEFAULT_SNAPSHOT: CmsSnapshot = {
  version: 2,
  updatedAt: new Date().toISOString(),
  settings: DEFAULT_SITE_SETTINGS,
  hero: DEFAULT_HERO_CONTENT,
  about: DEFAULT_ABOUT_CONTENT,
  process: DEFAULT_PROCESS_CONTENT,
  testimonials: DEFAULT_TESTIMONIALS_CONTENT,
  catalog: GARMENT_SHOWCASE,
  quotes: [
    {
      id: 'sample-lead-1',
      createdAt: new Date().toISOString(),
      name: 'Budi Santoso',
      company: 'PT Nusantara Finansial Tbk',
      contact: '0812-8899-7711',
      category: 'Seragam Korporat',
      quantity: '50 - 150 pcs',
      notes:
        'Custom PDH & Blazer Tim Operasional (90 pcs) — Target selesai 2 minggu.',
      status: 'Baru',
    },
  ],
};

function normalizeSnapshot(parsed: Partial<CmsSnapshot>): CmsSnapshot {
  return {
    version: 2,
    updatedAt: parsed.updatedAt ?? new Date().toISOString(),
    settings: {
      ...DEFAULT_SITE_SETTINGS,
      ...(parsed.settings ?? {}),
      stats: {
        ...DEFAULT_SITE_SETTINGS.stats,
        ...(parsed.settings?.stats ?? {}),
      },
    },
    hero: {
      ...DEFAULT_HERO_CONTENT,
      ...(parsed.hero ?? {}),
      features:
        Array.isArray(parsed.hero?.features) && parsed.hero.features.length > 0
          ? parsed.hero.features
          : DEFAULT_HERO_CONTENT.features,
      marqueeItems:
        Array.isArray(parsed.hero?.marqueeItems) && parsed.hero.marqueeItems.length > 0
          ? parsed.hero.marqueeItems
          : DEFAULT_HERO_CONTENT.marqueeItems,
    },
    about: {
      ...DEFAULT_ABOUT_CONTENT,
      ...(parsed.about ?? {}),
      pillars:
        Array.isArray(parsed.about?.pillars) && parsed.about.pillars.length > 0
          ? parsed.about.pillars
          : DEFAULT_ABOUT_CONTENT.pillars,
    },
    process: {
      ...DEFAULT_PROCESS_CONTENT,
      ...(parsed.process ?? {}),
      steps:
        Array.isArray(parsed.process?.steps) && parsed.process.steps.length === 4
          ? parsed.process.steps
          : DEFAULT_PROCESS_CONTENT.steps,
      garmentPresets:
        Array.isArray(parsed.process?.garmentPresets) &&
        parsed.process.garmentPresets.length > 0
          ? parsed.process.garmentPresets
          : DEFAULT_PROCESS_CONTENT.garmentPresets,
    },
    testimonials: {
      ...DEFAULT_TESTIMONIALS_CONTENT,
      ...(parsed.testimonials ?? {}),
      anatomySpecs:
        Array.isArray(parsed.testimonials?.anatomySpecs) &&
        parsed.testimonials.anatomySpecs.length > 0
          ? parsed.testimonials.anatomySpecs
          : DEFAULT_TESTIMONIALS_CONTENT.anatomySpecs,
      voices:
        Array.isArray(parsed.testimonials?.voices) &&
        parsed.testimonials.voices.length > 0
          ? parsed.testimonials.voices
          : DEFAULT_TESTIMONIALS_CONTENT.voices,
    },
    catalog:
      Array.isArray(parsed.catalog) && parsed.catalog.length > 0
        ? parsed.catalog.map((item) => ({
            ...item,
            swatches:
              Array.isArray(item.swatches) && item.swatches.length > 0
                ? item.swatches
                : [{ name: 'Warm Taupe', color: '#6E6055', finish: 'Signature Weave' }],
          }))
        : GARMENT_SHOWCASE,
    quotes: Array.isArray(parsed.quotes) ? parsed.quotes : DEFAULT_SNAPSHOT.quotes,
  };
}

function loadInitialSnapshot(): CmsSnapshot {
  if (typeof window === 'undefined') return DEFAULT_SNAPSHOT;
  try {
    const rawV2 = window.localStorage.getItem(STORAGE_KEY);
    if (rawV2) {
      return normalizeSnapshot(JSON.parse(rawV2) as Partial<CmsSnapshot>);
    }
    // Migrate settings & quotes from v1 if present, while upgrading to new 14-day process & PDH catalog
    const rawV1 = window.localStorage.getItem(LEGACY_KEY);
    if (rawV1) {
      const v1 = JSON.parse(rawV1) as Partial<CmsSnapshot>;
      const migrated = normalizeSnapshot({
        settings: v1.settings,
        quotes: v1.quotes,
      });
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(migrated));
      return migrated;
    }
    return DEFAULT_SNAPSHOT;
  } catch {
    return DEFAULT_SNAPSHOT;
  }
}

const SalawasnaStoreContext = createContext<SalawasnaStoreContextValue | null>(null);

export function SalawasnaStoreProvider({ children }: { children: React.ReactNode }) {
  const [snapshot, setSnapshot] = useState<CmsSnapshot>(loadInitialSnapshot);
  const [isAdminUnlocked, setIsAdminUnlockedState] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return window.sessionStorage.getItem(ADMIN_SESSION_KEY) === 'true';
  });

  const setAdminUnlocked = (unlocked: boolean) => {
    if (unlocked) {
      window.sessionStorage.setItem(ADMIN_SESSION_KEY, 'true');
    } else {
      window.sessionStorage.removeItem(ADMIN_SESSION_KEY);
    }
    setIsAdminUnlockedState(unlocked);
  };

  const persist = (updater: (prev: CmsSnapshot) => CmsSnapshot) => {
    setSnapshot((prev) => {
      const next = {
        ...updater(prev),
        updatedAt: new Date().toISOString(),
      };
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      } catch (err) {
        console.error('Gagal menyimpan data CMS ke localStorage:', err);
      }
      return next;
    });
  };

  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key === STORAGE_KEY) {
        setSnapshot(loadInitialSnapshot());
      }
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  const updateSettings = (next: Partial<SiteSettings>) => {
    persist((prev) => ({
      ...prev,
      settings: {
        ...prev.settings,
        ...next,
        stats: {
          ...prev.settings.stats,
          ...(next.stats ?? {}),
        },
      },
    }));
  };

  const updateHero = (next: HeroContentConfig) => {
    persist((prev) => ({ ...prev, hero: next }));
  };

  const updateAbout = (next: AboutContentConfig) => {
    persist((prev) => ({ ...prev, about: next }));
  };

  const updateProcess = (next: ProcessContentConfig) => {
    persist((prev) => ({ ...prev, process: next }));
  };

  const updateTestimonials = (next: TestimonialsContentConfig) => {
    persist((prev) => ({ ...prev, testimonials: next }));
  };

  const upsertCatalogItem = (item: GarmentShowcaseItem) => {
    persist((prev) => {
      const exists = prev.catalog.some((c) => c.id === item.id);
      const nextCatalog = exists
        ? prev.catalog.map((c) => (c.id === item.id ? item : c))
        : [item, ...prev.catalog];
      return { ...prev, catalog: nextCatalog };
    });
  };

  const deleteCatalogItem = (id: string) => {
    persist((prev) => ({
      ...prev,
      catalog: prev.catalog.filter((c) => c.id !== id),
    }));
  };

  const moveCatalogItem = (id: string, direction: 'up' | 'down') => {
    persist((prev) => {
      const idx = prev.catalog.findIndex((c) => c.id === id);
      if (idx === -1) return prev;
      const targetIdx = direction === 'up' ? idx - 1 : idx + 1;
      if (targetIdx < 0 || targetIdx >= prev.catalog.length) return prev;
      const copy = [...prev.catalog];
      const [moved] = copy.splice(idx, 1);
      copy.splice(targetIdx, 0, moved);
      return { ...prev, catalog: copy };
    });
  };

  const duplicateCatalogItem = (id: string): GarmentShowcaseItem | null => {
    const source = snapshot.catalog.find((c) => c.id === id);
    if (!source) return null;
    const copyItem: GarmentShowcaseItem = {
      ...source,
      id: `item-${Date.now()}`,
      code: `${source.code}-COPY`,
      title: `${source.title} (Salinan)`,
      swatches: source.swatches.map((s) => ({ ...s })),
      sizes: [...source.sizes],
      fabrics: [...source.fabrics],
      craftHighlights: [...source.craftHighlights],
      specialist: { ...source.specialist },
      paymentTerms: { ...source.paymentTerms },
    };
    persist((prev) => ({
      ...prev,
      catalog: [copyItem, ...prev.catalog],
    }));
    return copyItem;
  };

  const addQuoteLead = (
    lead: Omit<QuoteLeadItem, 'id' | 'createdAt' | 'status'>
  ): QuoteLeadItem => {
    const created: QuoteLeadItem = {
      ...lead,
      id: `lead-${Date.now()}`,
      createdAt: new Date().toISOString(),
      status: 'Baru',
    };
    persist((prev) => ({
      ...prev,
      quotes: [created, ...prev.quotes],
    }));
    return created;
  };

  const updateQuoteStatus = (id: string, status: QuoteLeadItem['status']) => {
    persist((prev) => ({
      ...prev,
      quotes: prev.quotes.map((q) => (q.id === id ? { ...q, status } : q)),
    }));
  };

  const deleteQuoteLead = (id: string) => {
    persist((prev) => ({
      ...prev,
      quotes: prev.quotes.filter((q) => q.id !== id),
    }));
  };

  const exportJsonSnapshot = () => JSON.stringify(snapshot, null, 2);

  const importJsonSnapshot = (rawJson: string): { ok: boolean; error?: string } => {
    try {
      const parsed = JSON.parse(rawJson) as Partial<CmsSnapshot>;
      if (!parsed || typeof parsed !== 'object') {
        return { ok: false, error: 'Format JSON tidak dikenali.' };
      }
      const normalized = normalizeSnapshot(parsed);
      setSnapshot(normalized);
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(normalized));
      return { ok: true };
    } catch {
      return { ok: false, error: 'File bukan JSON yang valid.' };
    }
  };

  const resetSectionToDefault = (
    section: 'hero' | 'about' | 'process' | 'testimonials' | 'catalog' | 'settings'
  ) => {
    persist((prev) => {
      switch (section) {
        case 'hero':
          return { ...prev, hero: DEFAULT_HERO_CONTENT };
        case 'about':
          return { ...prev, about: DEFAULT_ABOUT_CONTENT };
        case 'process':
          return { ...prev, process: DEFAULT_PROCESS_CONTENT };
        case 'testimonials':
          return { ...prev, testimonials: DEFAULT_TESTIMONIALS_CONTENT };
        case 'catalog':
          return { ...prev, catalog: GARMENT_SHOWCASE };
        case 'settings':
          return { ...prev, settings: DEFAULT_SITE_SETTINGS };
      }
    });
  };

  const resetToDefaults = () => {
    const fresh: CmsSnapshot = {
      ...DEFAULT_SNAPSHOT,
      updatedAt: new Date().toISOString(),
    };
    setSnapshot(fresh);
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(fresh));
  };

  return (
    <SalawasnaStoreContext.Provider
      value={{
        settings: snapshot.settings,
        hero: snapshot.hero,
        about: snapshot.about,
        process: snapshot.process,
        testimonials: snapshot.testimonials,
        catalog: snapshot.catalog,
        quotes: snapshot.quotes,
        updatedAt: snapshot.updatedAt,
        isAdminUnlocked,
        setAdminUnlocked,
        updateSettings,
        updateHero,
        updateAbout,
        updateProcess,
        updateTestimonials,
        upsertCatalogItem,
        deleteCatalogItem,
        moveCatalogItem,
        duplicateCatalogItem,
        addQuoteLead,
        updateQuoteStatus,
        deleteQuoteLead,
        exportJsonSnapshot,
        importJsonSnapshot,
        resetSectionToDefault,
        resetToDefaults,
      }}
    >
      {children}
    </SalawasnaStoreContext.Provider>
  );
}

export function useSalawasnaStore() {
  const ctx = useContext(SalawasnaStoreContext);
  if (!ctx) {
    throw new Error('useSalawasnaStore must be used inside SalawasnaStoreProvider');
  }
  return ctx;
}
