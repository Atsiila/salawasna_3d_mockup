import { useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Award, CheckCircle2, Quote, Scissors, ShieldCheck, Sparkles } from 'lucide-react';
import { useSalawasnaStore } from '../context/SalawasnaStore';
import { AdminSectionId } from '../data/salawasnaData';
import { AdminQuickEditBadge } from './AdminQuickEditBadge';
import { TailorStar } from './BrandIcons';

interface CraftsmanshipAndVoicesSectionProps {
  onQuickEdit?: (section: AdminSectionId) => void;
}

export function CraftsmanshipAndVoicesSection({
  onQuickEdit,
}: CraftsmanshipAndVoicesSectionProps) {
  const shouldReduceMotion = useReducedMotion();
  const { testimonials } = useSalawasnaStore();
  const [activeSpecIdx, setActiveSpecIdx] = useState(0);
  const specs = testimonials.anatomySpecs;
  const activeSpec = specs[activeSpecIdx % Math.max(specs.length, 1)] ?? specs[0];

  return (
    <section className="relative py-16 sm:py-24 overflow-hidden">
      <div className="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-10">
        {/* Section Header */}
        <div className="mb-12 flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div>
            <div className="flex flex-wrap items-center gap-2.5 mb-3.5">
              <div className="inline-flex items-center gap-2 rounded-full bg-white/60 border border-white/85 px-3.5 py-1 backdrop-blur-md shadow-2xs">
                <span className="h-1.5 w-1.5 rounded-full bg-[#B89470]" />
                <span className="text-xs font-medium text-[#3C322B]">{testimonials.badge}</span>
                <TailorStar className="w-2.5 h-2.5 text-[#8E6D4B]" />
              </div>
              <AdminQuickEditBadge
                section="testimonials"
                label="Edit Kualitas & Testimoni"
                onQuickEdit={onQuickEdit}
              />
            </div>

            <h2 className="font-serif-editorial text-[34px] sm:text-[44px] leading-[1.12] text-[#1E1916] tracking-[-0.022em]">
              {testimonials.title}
            </h2>
          </div>
          <p className="max-w-[420px] text-[14.5px] sm:text-[15px] leading-[1.68] text-[#574B43]">
            {testimonials.subtitle}
          </p>
        </div>

        {/* Asymmetric Bento Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Left Interactive Anatomy Card */}
          {activeSpec && (
            <motion.div
              initial={{ opacity: 0, y: shouldReduceMotion ? 0 : 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-70px' }}
              transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
              className="lg:col-span-5 rounded-[34px] glass-panel-strong p-6 sm:p-8 flex flex-col justify-between relative overflow-hidden"
            >
              <svg
                viewBox="0 0 240 240"
                fill="none"
                aria-hidden="true"
                className="pointer-events-none absolute -right-14 -top-14 w-56 h-56 opacity-35"
              >
                <circle
                  cx="120"
                  cy="120"
                  r="105"
                  stroke="#B89470"
                  strokeWidth="1.2"
                  strokeDasharray="4 5"
                />
                <circle cx="120" cy="120" r="72" stroke="#1E1916" strokeOpacity="0.15" />
              </svg>

              <div>
                <div className="flex items-center gap-2 text-xs font-semibold text-[#7A5E42] mb-4">
                  <Scissors className="w-4 h-4" />
                  <span>ANATOMI KONSTRUKSI SALAWASNA</span>
                </div>

                <div className="flex flex-wrap gap-1.5 rounded-2xl bg-[#E7D7C5]/60 border border-white/85 p-1.5 mb-6">
                  {specs.map((spec, idx) => {
                    const active = idx === activeSpecIdx;
                    return (
                      <button
                        key={spec.id}
                        type="button"
                        onClick={() => setActiveSpecIdx(idx)}
                        className={`relative flex-1 rounded-xl px-3 py-2 text-[12px] font-medium transition-colors cursor-pointer ${
                          active ? 'text-[#1E1916]' : 'text-[#594D45] hover:text-[#1E1916]'
                        }`}
                      >
                        {active && (
                          <motion.span
                            layoutId="anatomy-active-pill"
                            transition={
                              shouldReduceMotion
                                ? { duration: 0.1 }
                                : { type: 'spring', stiffness: 420, damping: 32 }
                            }
                            className="absolute inset-0 rounded-xl bg-white shadow-2xs border border-white"
                          />
                        )}
                        <span className="relative z-10">{spec.badge}</span>
                      </button>
                    );
                  })}
                </div>

                <AnimatePresence mode="wait">
                  <motion.div
                    key={activeSpec.id}
                    initial={{ opacity: 0, y: shouldReduceMotion ? 0 : 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: shouldReduceMotion ? 0 : -8 }}
                    transition={{ duration: 0.22 }}
                  >
                    <div className="inline-flex items-center gap-1.5 rounded-full bg-[#1E1916] text-[#F7F0E8] px-3.5 py-1 text-[11.5px] font-medium mb-3">
                      <Sparkles className="w-3 h-3 text-[#D4B492]" />
                      <span>{activeSpec.metric}</span>
                    </div>

                    <h3 className="font-serif-editorial text-[26px] sm:text-[28px] leading-[1.18] text-[#1E1916]">
                      {activeSpec.title}
                    </h3>

                    <p className="mt-3 text-[14px] leading-[1.68] text-[#554941]">
                      {activeSpec.description}
                    </p>

                    <div className="mt-5 space-y-2.5 pt-4 border-t border-[#1E1916]/10">
                      {activeSpec.points.map((pt, i) => (
                        <div key={i} className="flex items-start gap-2.5 text-[13px] text-[#3B3028]">
                          <CheckCircle2 className="w-4 h-4 text-[#1E1916] shrink-0 mt-0.5" />
                          <span>{pt}</span>
                        </div>
                      ))}
                    </div>
                  </motion.div>
                </AnimatePresence>
              </div>

              <div className="mt-7 pt-4 border-t border-[#1E1916]/10 flex items-center justify-between text-[12px] text-[#66574D]">
                <span className="inline-flex items-center gap-1.5 font-medium text-[#1E1916]">
                  <ShieldCheck className="w-4 h-4 text-[#8E6D4B]" />
                  {testimonials.guaranteeNote}
                </span>
                <span>Standar QC Workshop</span>
              </div>
            </motion.div>
          )}

          {/* Right Client Voices Stack (7 cols) */}
          <div className="lg:col-span-7 grid grid-cols-1 gap-4">
            {testimonials.voices.map((voice, idx) => (
              <motion.article
                key={voice.id}
                initial={{ opacity: 0, y: shouldReduceMotion ? 0 : 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-60px' }}
                transition={{
                  duration: 0.55,
                  delay: shouldReduceMotion ? 0 : idx * 0.08,
                  ease: [0.22, 1, 0.36, 1],
                }}
                whileHover={shouldReduceMotion ? undefined : { y: -3 }}
                className="rounded-[28px] glass-panel p-6 sm:p-7 flex flex-col justify-between transition-shadow hover:shadow-[0_24px_56px_-18px_rgba(62,42,24,0.18)]"
              >
                <div className="flex items-start justify-between gap-4 mb-3">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-white/80 border border-white px-3 py-1 text-[11.5px] font-semibold text-[#4B3F37] shadow-2xs">
                    <Award className="w-3.5 h-3.5 text-[#9C7853]" />
                    {voice.orderTag}
                  </span>
                  <Quote className="w-5 h-5 text-[#B89470]/65 shrink-0" />
                </div>

                <p className="font-serif-editorial text-[17.5px] sm:text-[19px] leading-[1.52] text-[#1E1916]">
                  &ldquo;{voice.quote}&rdquo;
                </p>

                <div className="mt-4 pt-3.5 border-t border-[#1E1916]/8 flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="text-[13.5px] font-semibold text-[#1E1916]">{voice.author}</p>
                    <p className="text-[12px] text-[#66574D]">{voice.role}</p>
                  </div>
                  <span className="text-[11.5px] font-medium text-[#7A5E42]">
                    Klien Terverifikasi ✦
                  </span>
                </div>
              </motion.article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
