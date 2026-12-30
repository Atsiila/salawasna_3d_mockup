import { lazy, Suspense, useEffect, useState } from 'react';
import { Loader2, LogOut, PenSquare } from 'lucide-react';
import { AboutSection } from './components/AboutSection';
import { AdminDashboard } from './components/AdminDashboard';
import { AtelierSelvedgeRibbon } from './components/AtelierSelvedgeRibbon';
import { CraftsmanshipAndVoicesSection } from './components/CraftsmanshipAndVoicesSection';
import { EditorialFooter } from './components/EditorialFooter';
import { FloatingNavbar } from './components/FloatingNavbar';
import { HeroSection } from './components/HeroSection';
import { InteractiveCatalogSection } from './components/InteractiveCatalogSection';
import { ProcessSection } from './components/ProcessSection';
import { QuoteModal } from './components/QuoteModal';
import { ScrollThreadBar } from './components/ScrollThreadBar';
import { useSalawasnaStore } from './context/SalawasnaStore';
import { AdminSectionId } from './data/salawasnaData';
import { CustomQuoteSummary } from './types/studio';

const CustomizerStudio = lazy(() => import('./components/customizer/CustomizerStudio'));

type AppRoute = 'storefront' | 'admin' | 'customizer';

function detectAppRoute(): AppRoute {
  if (typeof window === 'undefined') return 'storefront';
  const cleanPath = window.location.pathname.replace(/\/+$/, '');
  const hash = window.location.hash;
  if (cleanPath === '/admin' || hash === '#admin') {
    return 'admin';
  }
  if (cleanPath === '/customizer' || hash.startsWith('#customizer')) {
    return 'customizer';
  }
  return 'storefront';
}

export function App() {
  const { isAdminUnlocked, setAdminUnlocked } = useSalawasnaStore();
  const [appRoute, setAppRoute] = useState<AppRoute>(detectAppRoute);
  const [customizerSearch, setCustomizerSearch] = useState<string>(() =>
    typeof window !== 'undefined' ? window.location.search : ''
  );
  const [targetAdminTab, setTargetAdminTab] = useState<AdminSectionId>('hero');
  const [quoteModalOpen, setQuoteModalOpen] = useState(false);
  const [quoteTopic, setQuoteTopic] = useState<string | undefined>(undefined);
  const [quoteCustomDesign, setQuoteCustomDesign] = useState<CustomQuoteSummary | undefined>(
    undefined
  );

  useEffect(() => {
    const syncRoute = () => {
      setAppRoute(detectAppRoute());
      setCustomizerSearch(window.location.search);
    };
    window.addEventListener('popstate', syncRoute);
    window.addEventListener('hashchange', syncRoute);
    return () => {
      window.removeEventListener('popstate', syncRoute);
      window.removeEventListener('hashchange', syncRoute);
    };
  }, []);

  useEffect(() => {
    document.documentElement.style.scrollBehavior = 'auto';
    window.scrollTo(0, 0);
    document.documentElement.scrollTop = 0;
    requestAnimationFrame(() => {
      document.documentElement.style.scrollBehavior = '';
    });
  }, [appRoute]);

  const navigateToAdmin = (tab: AdminSectionId = 'catalog') => {
    setTargetAdminTab(tab);
    window.history.pushState({}, '', '/admin');
    setAppRoute('admin');
  };

  const navigateToStorefront = () => {
    window.history.pushState({}, '', '/');
    setCustomizerSearch('');
    setAppRoute('storefront');
  };

  const navigateToCustomizer = (url = '/customizer') => {
    window.history.pushState({}, '', url);
    const qIdx = url.indexOf('?');
    setCustomizerSearch(qIdx >= 0 ? url.slice(qIdx) : '');
    setAppRoute('customizer');
  };

  const handleOpenQuote = (
    defaultService?: string,
    customDesignSummary?: CustomQuoteSummary
  ) => {
    setQuoteTopic(defaultService);
    setQuoteCustomDesign(customDesignSummary);
    setQuoteModalOpen(true);
  };

  if (appRoute === 'admin') {
    return (
      <AdminDashboard
        initialTab={targetAdminTab}
        onNavigateStorefront={navigateToStorefront}
      />
    );
  }

  if (appRoute === 'customizer') {
    return (
      <>
        <Suspense
          fallback={
            <div className="min-h-screen silk-canvas-bg flex flex-col items-center justify-center gap-3 text-[#1E1916]">
              <Loader2 className="w-7 h-7 animate-spin text-[#8E6D4B]" />
              <p className="font-serif-editorial text-lg">
                Menyiapkan Salawasna Custom Studio...
              </p>
            </div>
          }
        >
          <CustomizerStudio
            searchQuery={customizerSearch}
            onBackToStorefront={navigateToStorefront}
            onOpenQuote={handleOpenQuote}
          />
        </Suspense>

        <QuoteModal
          isOpen={quoteModalOpen}
          initialTopic={quoteTopic}
          customDesign={quoteCustomDesign}
          onClose={() => setQuoteModalOpen(false)}
        />
      </>
    );
  }

  return (
    <div className="min-h-screen silk-canvas-bg text-[#1E1916] relative selection:bg-[#1E1916] selection:text-[#F7F0E8]">
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-[1] silk-grain-overlay"
      />

      <ScrollThreadBar />
      <FloatingNavbar
        onOpenQuote={handleOpenQuote}
        onOpenCustomizer={() => navigateToCustomizer('/customizer')}
      />

      <main className="relative z-10">
        <HeroSection onQuickEdit={navigateToAdmin} />
        <AtelierSelvedgeRibbon />
        <AboutSection onQuickEdit={navigateToAdmin} />
        <InteractiveCatalogSection
          onOpenQuote={handleOpenQuote}
          onQuickEdit={navigateToAdmin}
          onOpenCustomizer={navigateToCustomizer}
        />
        <CraftsmanshipAndVoicesSection onQuickEdit={navigateToAdmin} />
        <ProcessSection
          onOpenQuote={handleOpenQuote}
          onQuickEdit={navigateToAdmin}
        />
      </main>

      <div className="relative z-10">
        <EditorialFooter
          onOpenAdmin={() => navigateToAdmin('hero')}
          onQuickEdit={navigateToAdmin}
        />
      </div>

      {/* Floating Beginner-Friendly Live Admin Helper Bar (Disembunyikan di /customizer) */}
      {isAdminUnlocked && (
        <div className="fixed bottom-5 left-5 z-40 rounded-full bg-[#1E1916]/95 text-[#F7F0E8] border border-[#D4B492]/50 shadow-2xl px-4 py-2.5 flex items-center gap-3 backdrop-blur-xl">
          <span className="h-2 w-2 rounded-full bg-[#8CE071]" />
          <span className="text-xs font-medium hidden sm:inline">
            Mode Admin Aktif — Klik tombol <strong>&ldquo;Edit...&rdquo;</strong> di bagian mana pun
          </span>
          <button
            type="button"
            onClick={() => navigateToAdmin('hero')}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#D4B492] text-[#1E1916] hover:bg-[#E5C8A8] px-3 py-1 text-xs font-semibold cursor-pointer"
          >
            <PenSquare className="w-3.5 h-3.5" />
            <span>Buka Panel Admin</span>
          </button>
          <button
            type="button"
            onClick={() => setAdminUnlocked(false)}
            title="Matikan Mode Edit"
            aria-label="Keluar Mode Admin"
            className="text-[#F7F0E8]/70 hover:text-white cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      <QuoteModal
        isOpen={quoteModalOpen}
        initialTopic={quoteTopic}
        customDesign={quoteCustomDesign}
        onClose={() => setQuoteModalOpen(false)}
      />
    </div>
  );
}

export default App;
