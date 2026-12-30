import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, animate, motion, useInView, useReducedMotion } from 'framer-motion';
import { ArrowRight, CheckCircle2, ChevronDown } from 'lucide-react';
import { useSalawasnaStore } from '../context/SalawasnaStore';
import { AdminSectionId } from '../data/salawasnaData';
import { AdminQuickEditBadge } from './AdminQuickEditBadge';
import { SpoolOutlineIcon, TailorStar } from './BrandIcons';
import { MagneticButton } from './MagneticButton';

function CountUpStat({
  target,
  suffix,
  label,
}: {
  target: number;
  suffix: string;
  label: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, { once: true, margin: '-60px' });
  const shouldReduceMotion = useReducedMotion();
  const [displayValue, setDisplayValue] = useState(shouldReduceMotion ? target : 0);

  useEffect(() => {
    if (!isInView) return;
    if (shouldReduceMotion) {
      setDisplayValue(target);
      return;
    }

    const controls = animate(0, target, {
      duration: 1.8,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: (latest) => {
        setDisplayValue(Math.round(latest));
      },
    });

    return () => controls.stop();
  }, [isInView, target, shouldReduceMotion]);

  return (
    <div ref={ref} className="py-3 first:pt-0 last:pb-0">
      <div className="font-serif-editorial text-[40px] sm:text-[46px] leading-[1.05] text-[#1E1916] tracking-[-0.02em] tabular-nums">
        {displayValue}
        <span className="text-[30px] sm:text-[34px] align-top ml-0.5 font-normal">
          {suffix}
        </span>
      </div>
      <p className="mt-1 text-[13.5px] font-medium text-[#594D45]">{label}</p>
    </div>
  );
}

interface AboutSectionProps {
  onQuickEdit?: (section: AdminSectionId) => void;
}

export function AboutSection({ onQuickEdit }: AboutSectionProps) {
  const shouldReduceMotion = useReducedMotion();
  const [showAtelierDetail, setShowAtelierDetail] = useState(false);
  const { settings, about } = useSalawasnaStore();

  const dynamicStats = [
    { id: 'projects', target: settings.stats.projects, suffix: '+', label: 'Project Selesai' },
    { id: 'satisfaction', target: settings.stats.satisfaction, suffix: '%', label: 'Kepuasan Klien' },
    { id: 'years', target: settings.stats.years, suffix: '+', label: 'Tahun Pengalaman' },
  ];

  return (
    <section id="about" className="relative scroll-mt-24 py-16 sm:py-24 overflow-hidden">
      <div className="pointer-events-none absolute left-0 top-16 w-48 h-48 opacity-65" aria-hidden="true">
        <TailorStar className="w-4 h-4 text-[#B89470] ml-10 mb-3" />
        <svg viewBox="0 0 200 120" fill="none" className="w-full h-full">
          <path
            d="M -10 95 C 45 55, 105 32, 185 20"
            stroke="#B89470"
            strokeOpacity="0.45"
            strokeWidth="1.2"
          />
        </svg>
      </div>

      <div className="relative mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-9 items-center">
          {/* Column 1: Sewing Machine Photo + Overlay Card */}
          <motion.div
            initial={{ opacity: 0, y: shouldReduceMotion ? 0 : 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-80px' }}
            transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-5"
          >
            <div className="group relative overflow-hidden rounded-[30px] border border-white/75 shadow-[0_24px_60px_-20px_rgba(68,48,32,0.2)] bg-[#E8D8C6]">
              <img
                src={about.image}
                alt={about.title}
                className="w-full h-[300px] sm:h-[340px] object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
              />
              <div
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#1E1916]/30 via-transparent to-transparent"
                aria-hidden="true"
              />

              <div className="absolute left-4 bottom-4 sm:left-5 sm:bottom-5 rounded-2xl px-4 py-3 backdrop-blur-xl bg-white/70 border border-white/85 shadow-[0_14px_32px_-10px_rgba(30,25,22,0.22)] flex items-center gap-3.5">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/75 border border-white text-[#1E1916]">
                  <SpoolOutlineIcon className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-[13.5px] font-semibold text-[#1E1916] leading-tight">
                    {about.overlayTitle}
                  </p>
                  <p className="text-[12px] text-[#4E433B] leading-tight mt-0.5">
                    {about.overlaySubtitle}
                  </p>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Column 2: Editorial Copy & CTA */}
          <motion.div
            initial={{ opacity: 0, y: shouldReduceMotion ? 0 : 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-80px' }}
            transition={{ duration: 0.65, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-5 lg:px-2"
          >
            <div className="flex flex-wrap items-center gap-2.5 mb-4">
              <div className="inline-flex items-center gap-2 rounded-full bg-[#E8DACB]/75 border border-white/75 px-3.5 py-1 backdrop-blur-md">
                <span className="text-xs font-medium text-[#3C322B]">{about.badge}</span>
                <TailorStar className="w-2.5 h-2.5 text-[#3C322B]" />
              </div>
              <AdminQuickEditBadge
                section="about"
                label="Edit Tentang Kami"
                onQuickEdit={onQuickEdit}
              />
            </div>

            <h2 className="font-serif-editorial text-[30px] sm:text-[36px] xl:text-[40px] leading-[1.16] text-[#1E1916] tracking-[-0.02em]">
              {about.title}
            </h2>

            <p className="mt-4 text-[15px] sm:text-[15.5px] leading-[1.7] text-[#594D45]">
              {about.description}
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <MagneticButton
                variant="dark"
                onClick={() => setShowAtelierDetail((prev) => !prev)}
                className="!px-5 !py-3 !text-[13.5px]"
              >
                <span>{showAtelierDetail ? 'Tutup Standar Atelier' : about.ctaLabel}</span>
                <ArrowRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-1" />
              </MagneticButton>
            </div>

            <AnimatePresence>
              {showAtelierDetail && (
                <motion.div
                  initial={{ opacity: 0, height: 0, marginTop: 0 }}
                  animate={{ opacity: 1, height: 'auto', marginTop: 18 }}
                  exit={{ opacity: 0, height: 0, marginTop: 0 }}
                  transition={{ duration: 0.28 }}
                  className="overflow-hidden"
                >
                  <div className="rounded-2xl glass-panel p-4 sm:p-5 text-[13.5px] text-[#3E342D] space-y-2.5">
                    <p className="font-semibold text-[#1E1916]">{about.pillarsHeading}</p>
                    {about.pillars.map((pillar, idx) => (
                      <div key={idx} className="flex items-start gap-2.5">
                        <CheckCircle2 className="w-4 h-4 text-[#1E1916] shrink-0 mt-0.5" />
                        <span>
                          <strong>{pillar.title}</strong> {pillar.detail}
                        </span>
                      </div>
                    ))}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>

          {/* Column 3: Credibility Stats */}
          <motion.div
            initial={{ opacity: 0, y: shouldReduceMotion ? 0 : 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-80px' }}
            transition={{ duration: 0.65, delay: 0.16, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-2 lg:border-l lg:border-[#1E1916]/15 lg:pl-8 flex flex-row lg:flex-col justify-between sm:justify-start gap-6 lg:gap-2 border-t lg:border-t-0 border-[#1E1916]/12 pt-6 lg:pt-0"
          >
            {dynamicStats.map((stat) => (
              <CountUpStat
                key={stat.id}
                target={stat.target}
                suffix={stat.suffix}
                label={stat.label}
              />
            ))}
          </motion.div>
        </div>

        <div className="mt-12 flex justify-center">
          <a
            href="#portfolio"
            aria-label="Lanjut ke Katalog Layanan dan Portofolio"
            className="inline-flex h-10 w-10 items-center justify-center rounded-full glass-pill text-[#594D45] hover:text-[#1E1916] hover:bg-white/75 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E1916]"
          >
            <ChevronDown className="w-4 h-4" />
          </a>
        </div>
      </div>
    </section>
  );
}
