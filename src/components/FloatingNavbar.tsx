import { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, Menu, Sparkles, X } from 'lucide-react';
import { NAV_ITEMS } from '../data/salawasnaData';
import { useSalawasnaStore } from '../context/SalawasnaStore';
import { SalawasnaLogoMark } from './BrandIcons';
import { MagneticButton } from './MagneticButton';

interface FloatingNavbarProps {
  onOpenQuote: (defaultService?: string) => void;
  onOpenCustomizer?: () => void;
}

export function FloatingNavbar({ onOpenQuote, onOpenCustomizer }: FloatingNavbarProps) {
  const { settings } = useSalawasnaStore();
  const [activeHref, setActiveHref] = useState<string>('#home');
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const shouldReduceMotion = useReducedMotion();

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 24);

      const sections = NAV_ITEMS.map((item) => {
        const el = document.querySelector(item.href);
        if (!el) return null;
        const rect = el.getBoundingClientRect();
        return { href: item.href, top: rect.top };
      }).filter(Boolean) as { href: string; top: number }[];

      const current = sections.find((s) => s.top >= -240 && s.top <= 340);
      if (current) {
        setActiveHref(current.href);
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <header
      className={`fixed top-0 inset-x-0 z-50 px-4 sm:px-6 lg:px-10 pt-4 sm:pt-5 pb-3 pointer-events-none transition-colors duration-300 ${
        scrolled
          ? 'bg-gradient-to-b from-[#F4EBE1]/90 via-[#F4EBE1]/50 to-transparent'
          : ''
      }`}
    >
      <div
        className={`mx-auto max-w-[1320px] rounded-full px-4 sm:px-6 py-2.5 transition-all duration-300 pointer-events-auto flex items-center justify-between ${
          scrolled
            ? 'bg-[#FAF5EF]/88 backdrop-blur-2xl border border-white/90 shadow-[0_18px_45px_-18px_rgba(30,25,22,0.18)]'
            : 'bg-white/36 backdrop-blur-xl border border-white/65 shadow-[0_10px_32px_-12px_rgba(84,61,42,0.08)]'
        }`}
      >
        {/* Brand Logo */}
        <a
          href="#home"
          onClick={() => setActiveHref('#home')}
          className="flex items-center gap-2.5 text-[#1E1916] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E1916] rounded-full px-2 py-1"
        >
          <SalawasnaLogoMark className="w-7 h-7 text-[#1E1916]" />
          <span className="font-serif-editorial text-xl sm:text-[22px] font-medium tracking-[-0.02em]">
            {settings.brandName}
          </span>
        </a>

        {/* Center Floating Pill Menu */}
        <nav
          aria-label="Navigasi Utama"
          className="hidden lg:flex items-center gap-1 rounded-full bg-white/36 border border-white/65 px-2 py-1.5 backdrop-blur-md shadow-[inset_0_1px_0_rgba(255,255,255,0.8)]"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activeHref === item.href;
            return (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setActiveHref(item.href)}
                className={`relative px-4 py-1.5 text-[13.5px] font-medium rounded-full transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E1916] ${
                  isActive ? 'text-[#1E1916]' : 'text-[#594D45] hover:text-[#1E1916]'
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="active-nav-pill"
                    transition={
                      shouldReduceMotion
                        ? { duration: 0.1 }
                        : { type: 'spring', stiffness: 420, damping: 32 }
                    }
                    className="absolute inset-0 rounded-full bg-white/80 border border-white shadow-[0_4px_12px_-3px_rgba(60,42,28,0.1)]"
                  />
                )}
                <span className="relative z-10 flex flex-col items-center">
                  {item.label}
                  {isActive && (
                    <span className="mt-0.5 block h-1 w-1 rounded-full bg-[#1E1916]" />
                  )}
                </span>
              </a>
            );
          })}
          <a
            href="/customizer"
            onClick={(e) => {
              if (onOpenCustomizer) {
                e.preventDefault();
                onOpenCustomizer();
              }
            }}
            className="ml-1 inline-flex items-center gap-1.5 px-3.5 py-1.5 text-[13px] font-semibold rounded-full bg-[#EFE3D5]/90 hover:bg-white text-[#1E1916] border border-white/90 shadow-2xs transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E1916]"
          >
            <Sparkles className="w-3.5 h-3.5 text-[#8E6D4B]" />
            <span>Custom Studio</span>
          </a>
        </nav>

        {/* Right CTA & Mobile Trigger */}
        <div className="flex items-center gap-2.5">
          <div className="hidden sm:block">
            <MagneticButton
              variant="dark"
              onClick={() => onOpenQuote()}
              className="!px-5 !py-2.5 !text-[13.5px]"
            >
              <span>Get a Quote</span>
              <ArrowRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-1" />
            </MagneticButton>
          </div>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Tutup menu navigasi' : 'Buka menu navigasi'}
            aria-expanded={mobileOpen}
            className="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded-full glass-pill text-[#1E1916] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E1916]"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: shouldReduceMotion ? 0 : -10, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: shouldReduceMotion ? 0 : -10, scale: 0.98 }}
            transition={{ duration: 0.2 }}
            className="lg:hidden mx-auto mt-2.5 max-w-[1320px] rounded-3xl glass-panel-strong p-5 pointer-events-auto"
          >
            <nav className="flex flex-col gap-1.5" aria-label="Navigasi Mobile">
              {NAV_ITEMS.map((item) => {
                const isActive = activeHref === item.href;
                return (
                  <a
                    key={item.href}
                    href={item.href}
                    onClick={() => {
                      setActiveHref(item.href);
                      setMobileOpen(false);
                    }}
                    className={`flex items-center justify-between rounded-2xl px-4 py-3 text-sm font-medium transition-colors cursor-pointer ${
                      isActive
                        ? 'bg-white/80 text-[#1E1916] shadow-xs'
                        : 'text-[#594D45] hover:bg-white/45 hover:text-[#1E1916]'
                    }`}
                  >
                    <span>{item.label}</span>
                    {isActive && <span className="h-1.5 w-1.5 rounded-full bg-[#1E1916]" />}
                  </a>
                );
              })}
              <a
                href="/customizer"
                onClick={(e) => {
                  setMobileOpen(false);
                  if (onOpenCustomizer) {
                    e.preventDefault();
                    onOpenCustomizer();
                  }
                }}
                className="flex items-center justify-between rounded-2xl px-4 py-3 text-sm font-semibold bg-[#EFE3D5]/80 text-[#1E1916] border border-white cursor-pointer"
              >
                <span className="inline-flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-[#8E6D4B]" />
                  <span>Custom Studio (Desain Sendiri)</span>
                </span>
                <ArrowRight className="w-4 h-4" />
              </a>
            </nav>
            <div className="mt-4 pt-4 border-t border-[#1E1916]/10">
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  onOpenQuote();
                }}
                className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-[#1E1916] text-[#F7F0E8] px-5 py-3 text-sm font-medium cursor-pointer"
              >
                <span>Get a Quote</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
