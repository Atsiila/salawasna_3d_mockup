import React, { useEffect, useRef, useState } from 'react';
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from 'framer-motion';
import { ArrowRight, Clock, Gem, Handshake, Pencil, Play, Plus, Sparkles } from 'lucide-react';
import { useSalawasnaStore } from '../context/SalawasnaStore';
import { AdminSectionId } from '../data/salawasnaData';
import { AdminQuickEditBadge } from './AdminQuickEditBadge';
import { TailorStar } from './BrandIcons';
import { MagneticButton } from './MagneticButton';

const CRAFT_PILLARS = [
  { step: '01', label: 'Desain & Pola Hari 1–2' },
  { step: '02', label: 'Bordir & Jahit Rapat SPI 14' },
  { step: '03', label: 'Pasti Jadi Tepat 14 Hari' },
];

interface HeroSectionProps {
  onQuickEdit?: (section: AdminSectionId) => void;
}

export function HeroSection({ onQuickEdit }: HeroSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const shouldReduceMotion = useReducedMotion();
  const { hero } = useSalawasnaStore();
  const [activePillar, setActivePillar] = useState(0);

  useEffect(() => {
    if (shouldReduceMotion) return;
    const timer = window.setInterval(() => {
      setActivePillar((prev) => (prev + 1) % CRAFT_PILLARS.length);
    }, 3200);
    return () => window.clearInterval(timer);
  }, [shouldReduceMotion]);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start start', 'end start'],
  });

  const mannequinY = useTransform(scrollYProgress, [0, 1], [0, shouldReduceMotion ? 0 : 44]);
  const floatingCardY = useTransform(scrollYProgress, [0, 1], [0, shouldReduceMotion ? 0 : -36]);
  const swatchCardY = useTransform(scrollYProgress, [0, 1], [0, shouldReduceMotion ? 0 : -20]);
  const silkArcRotate = useTransform(scrollYProgress, [0, 1], [0, shouldReduceMotion ? 0 : 5]);

  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const rotateX = useSpring(useTransform(mouseY, [-0.5, 0.5], [4, -4]), {
    stiffness: 200,
    damping: 26,
  });
  const rotateY = useSpring(useTransform(mouseX, [-0.5, 0.5], [-5, 5]), {
    stiffness: 200,
    damping: 26,
  });

  const handleVitrineMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (shouldReduceMotion) return;
    const rect = e.currentTarget.getBoundingClientRect();
    mouseX.set((e.clientX - rect.left) / rect.width - 0.5);
    mouseY.set((e.clientY - rect.top) / rect.height - 0.5);
  };

  const handleVitrineLeave = () => {
    mouseX.set(0);
    mouseY.set(0);
  };

  const renderFeatureIcon = (iconName: string) => {
    const iconProps = { className: 'w-5 h-5 text-[#1E1916]', strokeWidth: 1.5 };
    switch (iconName) {
      case 'diamond':
        return <Gem {...iconProps} />;
      case 'clock':
        return <Clock {...iconProps} />;
      case 'pencil':
        return <Pencil {...iconProps} />;
      case 'handshake':
        return <Handshake {...iconProps} />;
      default:
        return <Gem {...iconProps} />;
    }
  };

  return (
    <section
      id="home"
      ref={sectionRef}
      className="relative overflow-hidden pt-28 sm:pt-32 lg:pt-36 pb-12 sm:pb-16"
    >
      {/* Ambient Flowing Silk Drapery & Tailor Pattern Drafting Geometry */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        <div className="hidden lg:block absolute top-0 right-0 w-52 h-[500px] fluted-relief opacity-65 mask-b-from-55%" />
        <div className="absolute -top-24 -left-24 w-[480px] h-[480px] rounded-full bg-white/60 blur-3xl" />
        <div className="absolute top-1/4 right-1/4 w-[420px] h-[420px] rounded-full bg-[#DFC7AE]/45 blur-3xl" />

        <motion.svg
          style={{ rotate: silkArcRotate }}
          viewBox="0 0 1440 860"
          fill="none"
          className="absolute -top-10 left-0 w-full h-[860px] opacity-90"
          preserveAspectRatio="xMidYMid slice"
        >
          <defs>
            <linearGradient id="silkFoldHeroA" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.78" />
              <stop offset="50%" stopColor="#EADAC8" stopOpacity="0.42" />
              <stop offset="100%" stopColor="#D4B89B" stopOpacity="0.14" />
            </linearGradient>
            <linearGradient id="silkFoldHeroB" x1="100%" y1="15%" x2="25%" y2="90%">
              <stop offset="0%" stopColor="#E2CCB5" stopOpacity="0.55" />
              <stop offset="55%" stopColor="#F8F1E9" stopOpacity="0.5" />
              <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
            </linearGradient>
            <linearGradient id="patternArcHero" x1="20%" y1="0%" x2="85%" y2="100%">
              <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.95" />
              <stop offset="55%" stopColor="#B89470" stopOpacity="0.55" />
              <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
            </linearGradient>
          </defs>

          <path
            d="M-90 70 C 145 180, 115 440, -50 620 C 110 500, 240 290, 125 25 Z"
            fill="url(#silkFoldHeroA)"
          />
          <path
            d="M 520 620 C 710 470, 880 560, 1120 380 C 1270 268, 1370 295, 1510 220 L 1510 720 L 520 720 Z"
            fill="url(#silkFoldHeroB)"
          />
          <path
            d="M 650 710 C 640 390, 825 125, 1165 80"
            stroke="url(#patternArcHero)"
            strokeWidth="1.5"
          />
          <path
            d="M 608 730 C 618 425, 795 170, 1185 126"
            stroke="#B89470"
            strokeOpacity="0.32"
            strokeWidth="1.1"
            strokeDasharray="5 6"
          />
        </motion.svg>
      </div>

      <div className="relative mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-center">
          {/* Left Editorial Column (7 cols) */}
          <motion.div
            initial={{ opacity: 0, y: shouldReduceMotion ? 0 : 22 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-7 z-10 pt-2 lg:pt-4"
          >
            <div className="flex flex-wrap items-center gap-2.5 mb-7">
              <div className="inline-flex items-center gap-2.5 rounded-full bg-white/55 border border-white/85 px-4 py-1.5 backdrop-blur-md shadow-[0_8px_20px_-8px_rgba(68,48,32,0.12),inset_0_1px_0_rgba(255,255,255,0.9)]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#B89470]" />
                <span className="text-xs sm:text-[13px] font-medium text-[#2E251F] tracking-[-0.01em]">
                  {hero.badge}
                </span>
                <TailorStar className="w-2.5 h-2.5 text-[#8E6D4B]" />
              </div>
              <AdminQuickEditBadge
                section="hero"
                label="Edit Beranda & Keunggulan"
                onQuickEdit={onQuickEdit}
              />
            </div>

            <h1 className="font-serif-editorial text-[#1E1916] tracking-[-0.028em]">
              <span className="block text-[58px] sm:text-[78px] xl:text-[92px] leading-[0.95] font-normal mb-2.5">
                {hero.brandTitle}
              </span>
              <span className="block text-[34px] sm:text-[48px] xl:text-[56px] leading-[1.11] font-normal text-[#251F1B]">
                {hero.headlineLine1}
              </span>
              <span className="block text-[34px] sm:text-[48px] xl:text-[56px] leading-[1.11] font-normal">
                {hero.headlineLine2Prefix}{' '}
                <span className="italic font-normal text-[#3B2E25]">
                  {hero.headlineLine2Italic}
                </span>
              </span>
            </h1>

            <p className="mt-6 max-w-[545px] text-[15.5px] sm:text-[16.5px] leading-[1.72] text-[#554941]">
              {hero.subheadline}
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <MagneticButton variant="dark" href="#portfolio">
                <span>{hero.primaryCtaLabel}</span>
                <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1" />
              </MagneticButton>

              <MagneticButton variant="glass" href="#process">
                <span className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-[#1E1916] text-[#F7F0E8] shadow-xs">
                  <Play className="w-2.5 h-2.5 fill-current ml-0.5" />
                </span>
                <span>{hero.secondaryCtaLabel}</span>
              </MagneticButton>
            </div>

            <div className="mt-9 pt-6 border-t border-[#1E1916]/10 max-w-[520px] flex flex-wrap items-center gap-x-6 gap-y-2 text-[12.5px] text-[#66574D]">
              <span className="inline-flex items-center gap-1.5 font-medium text-[#2E251F]">
                <Sparkles className="w-3.5 h-3.5 text-[#9C7853]" />
                {hero.atelierMeta1}
              </span>
              <span className="font-semibold text-[#1E1916]">{hero.atelierMeta2}</span>
              <span>{hero.atelierMeta3}</span>
            </div>
          </motion.div>

          {/* Right Sculptural Couture Arch Vitrine (5 cols) */}
          <div className="lg:col-span-5 relative flex items-center justify-center lg:justify-end">
            <motion.div
              style={{
                y: mannequinY,
                rotateX: shouldReduceMotion ? 0 : rotateX,
                rotateY: shouldReduceMotion ? 0 : rotateY,
                transformPerspective: 1100,
              }}
              onMouseMove={handleVitrineMove}
              onMouseLeave={handleVitrineLeave}
              initial={{ opacity: 0, scale: shouldReduceMotion ? 1 : 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.8, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
              className="relative w-full max-w-[455px] lg:max-w-[485px]"
            >
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -inset-3 rounded-t-[170px] rounded-b-[44px] border border-white/75 bg-gradient-to-b from-white/45 via-white/15 to-transparent backdrop-blur-[2px]"
              />

              <div className="group relative overflow-hidden rounded-t-[158px] rounded-b-[38px] border-[1.5px] border-white/90 shadow-[0_34px_85px_-24px_rgba(62,42,25,0.28)] bg-[#EFE3D5]">
                <img
                  src={hero.heroImage}
                  alt={hero.brandTitle}
                  className="w-full h-[450px] sm:h-[520px] object-cover object-top transition-transform duration-700 ease-out group-hover:scale-[1.035]"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-gradient-to-tr from-transparent via-white/8 to-white/25"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#EADAC8]/90 via-[#EADAC8]/25 to-transparent"
                />

                <div className="absolute top-4 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-white/80 backdrop-blur-md border border-white/90 px-3.5 py-1 text-[10.5px] font-semibold tracking-[0.05em] text-[#2E251F] shadow-xs">
                  {hero.vitrineTag}
                </div>
              </div>

              {/* Floating Frosted Glass Card (Right) */}
              <motion.div
                style={{ y: floatingCardY }}
                className="absolute right-2 sm:-right-6 top-[48%] -translate-y-1/2 w-[222px] sm:w-[246px] rounded-[26px] p-5 glass-panel-strong"
              >
                <div className="flex items-center justify-between mb-2.5">
                  <Plus className="w-4 h-4 text-[#1E1916]" strokeWidth={2} />
                  <span className="text-[10.5px] font-semibold text-[#8A6A4A] tabular-nums">
                    {CRAFT_PILLARS[activePillar].step} / 03
                  </span>
                </div>
                <p className="text-[13.5px] sm:text-[14.5px] font-semibold leading-[1.42] text-[#1E1916]">
                  {hero.floatingCardTitle}
                  <span className="block font-normal text-[#4E4239] mt-0.5">
                    {hero.floatingCardSubtitle}
                  </span>
                </p>

                <p className="mt-2.5 text-[11.5px] font-medium text-[#6C5A4E]">
                  {CRAFT_PILLARS[activePillar].label}
                </p>

                <div className="mt-3 grid grid-cols-3 gap-1.5" aria-hidden="true">
                  {CRAFT_PILLARS.map((pillar, idx) => (
                    <span
                      key={pillar.step}
                      className={`h-[2px] rounded-full transition-all duration-500 ${
                        idx === activePillar ? 'bg-[#1E1916]' : 'bg-[#1E1916]/20'
                      }`}
                    />
                  ))}
                </div>
              </motion.div>

              {/* Floating Tactile Fabric Swatch Seal (Bottom-Left) */}
              <motion.div
                style={{ y: swatchCardY }}
                className="absolute left-3 sm:-left-6 bottom-5 rounded-2xl px-4 py-3 glass-panel-strong flex items-center gap-3"
              >
                <div className="flex -space-x-2" aria-hidden="true">
                  <span className="w-6 h-6 rounded-full border-2 border-white bg-[#C9B399] swatch-weave shadow-2xs" />
                  <span className="w-6 h-6 rounded-full border-2 border-white bg-[#232B38] swatch-weave shadow-2xs" />
                  <span className="w-6 h-6 rounded-full border-2 border-white bg-[#EFE6DC] swatch-weave shadow-2xs" />
                </div>
                <div>
                  <p className="text-[12px] font-semibold text-[#1E1916] leading-tight">
                    {hero.swatchSealTitle}
                  </p>
                  <p className="text-[11px] text-[#5D4F45] leading-tight mt-0.5">
                    {hero.swatchSealSubtitle}
                  </p>
                </div>
              </motion.div>
            </motion.div>
          </div>
        </div>

        {/* Bottom Glass Feature Strip */}
        <motion.div
          initial={{ opacity: 0, y: shouldReduceMotion ? 0 : 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, delay: 0.22, ease: [0.22, 1, 0.36, 1] }}
          id="services"
          className="relative z-20 mt-12 lg:mt-10 rounded-[28px] glass-panel-strong px-5 sm:px-8 py-5 sm:py-6"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 lg:gap-0 lg:divide-x lg:divide-[#1E1916]/10">
            {hero.features.map((feature, idx) => (
              <motion.div
                key={feature.id}
                whileHover={shouldReduceMotion ? undefined : { y: -2 }}
                transition={{ type: 'spring', stiffness: 400, damping: 28 }}
                className={`group flex items-center gap-4 ${
                  idx === 0 ? 'lg:pr-6' : idx === 3 ? 'lg:pl-7' : 'lg:px-7'
                }`}
              >
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-white/95 to-[#F1E4D6]/80 border border-white shadow-[0_6px_16px_-6px_rgba(62,43,26,0.16)] transition-transform duration-300 group-hover:scale-105">
                  {renderFeatureIcon(feature.icon)}
                </div>
                <div>
                  <h2 className="font-sans text-[14.5px] font-semibold text-[#1E1916] leading-snug">
                    {feature.title}
                  </h2>
                  <p className="mt-0.5 text-[12.5px] text-[#594D45] leading-snug">
                    {feature.subtitle}
                  </p>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  );
}
