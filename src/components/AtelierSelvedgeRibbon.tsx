import { useSalawasnaStore } from '../context/SalawasnaStore';
import { TailorStar } from './BrandIcons';

export function AtelierSelvedgeRibbon() {
  const { hero } = useSalawasnaStore();
  const items = hero.marqueeItems.length > 0 ? hero.marqueeItems : ['Pasti Jadi 14 Hari'];
  const repeated = [...items, ...items];

  return (
    <div
      aria-label="Standar Kualitas Atelier Salawasna"
      className="relative overflow-hidden border-y border-[#1E1916]/10 bg-white/30 backdrop-blur-md py-3.5 select-none"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-1 border-t border-dashed border-[#B89470]/35"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-1 border-b border-dashed border-[#B89470]/35"
      />

      <div className="animate-selvedge-marquee items-center gap-8">
        {repeated.map((item, idx) => (
          <div key={`${item}-${idx}`} className="flex items-center gap-8 shrink-0">
            <span className="text-[12.5px] font-medium tracking-[0.02em] text-[#3E332B]">
              {item}
            </span>
            <TailorStar className="w-2.5 h-2.5 text-[#B89470] shrink-0" />
          </div>
        ))}
      </div>
    </div>
  );
}
