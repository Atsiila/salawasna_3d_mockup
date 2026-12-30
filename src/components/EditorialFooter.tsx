import { ArrowUp, ArrowUpRight, Lock, Mail, MapPin, Phone } from 'lucide-react';
import { AdminSectionId, NAV_ITEMS } from '../data/salawasnaData';
import { useSalawasnaStore } from '../context/SalawasnaStore';
import { AdminQuickEditBadge } from './AdminQuickEditBadge';
import { SalawasnaLogoMark } from './BrandIcons';

interface EditorialFooterProps {
  onOpenAdmin?: () => void;
  onQuickEdit?: (section: AdminSectionId) => void;
}

export function EditorialFooter({ onOpenAdmin, onQuickEdit }: EditorialFooterProps) {
  const { settings } = useSalawasnaStore();

  return (
    <footer className="relative pt-16 pb-8 overflow-hidden border-t border-[#1E1916]/10 bg-gradient-to-b from-transparent via-[#E7D6C3]/45 to-[#DFC9B1]/75">
      <div className="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-10">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-12 border-b border-[#1E1916]/10">
          {/* Brand Summary */}
          <div className="md:col-span-5 flex flex-col justify-between gap-5">
            <div>
              <div className="flex flex-wrap items-center gap-3 text-[#1E1916]">
                <div className="flex items-center gap-2.5">
                  <SalawasnaLogoMark className="w-7 h-7" />
                  <span className="font-serif-editorial text-2xl font-medium">
                    {settings.brandName}
                  </span>
                </div>
                <AdminQuickEditBadge
                  section="settings"
                  label="Edit Kontak & Footer"
                  onQuickEdit={onQuickEdit}
                />
              </div>
              <p className="mt-3.5 max-w-[400px] text-[14px] leading-[1.7] text-[#574B43]">
                {settings.footerDescription}
              </p>
            </div>

            <div>
              <a
                href="#home"
                className="inline-flex items-center gap-2 rounded-full glass-pill px-4 py-2 text-[12.5px] font-medium text-[#1E1916] hover:bg-white/85 transition-colors cursor-pointer"
              >
                <ArrowUp className="w-3.5 h-3.5" />
                <span>Kembali ke Atas</span>
              </a>
            </div>
          </div>

          {/* Workshop Location & Contact */}
          <div className="md:col-span-4 space-y-2.5 text-[13.5px] text-[#4A3F37]">
            <p className="font-semibold text-[#1E1916] mb-3">Workshop &amp; Studio Fitting</p>
            <p className="flex items-start gap-2.5">
              <MapPin className="w-4 h-4 text-[#1E1916] shrink-0 mt-0.5" />
              <span>{settings.address}</span>
            </p>
            <p className="flex items-center gap-2.5">
              <Mail className="w-4 h-4 text-[#1E1916] shrink-0" />
              <a
                href={`mailto:${settings.email}`}
                className="hover:text-[#1E1916] underline-offset-4 hover:underline"
              >
                {settings.email}
              </a>
            </p>
            <p className="flex items-center gap-2.5">
              <Phone className="w-4 h-4 text-[#1E1916] shrink-0" />
              <a
                href={`https://wa.me/${settings.whatsappNumber}`}
                target="_blank"
                rel="noreferrer"
                className="hover:text-[#1E1916] underline-offset-4 hover:underline"
              >
                {settings.phoneDisplay} ({settings.operationalHours})
              </a>
            </p>
          </div>

          {/* Navigation & Social Channels */}
          <div className="md:col-span-3 flex justify-between sm:justify-start sm:gap-14 md:justify-between">
            <div>
              <p className="text-[13.5px] font-semibold text-[#1E1916] mb-3">Menu</p>
              <ul className="space-y-2 text-[13.5px] text-[#574B43]">
                {NAV_ITEMS.map((item) => (
                  <li key={item.href}>
                    <a
                      href={item.href}
                      className="hover:text-[#1E1916] transition-colors cursor-pointer"
                    >
                      {item.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <p className="text-[13.5px] font-semibold text-[#1E1916] mb-3">Jejaring</p>
              <ul className="space-y-2 text-[13.5px] text-[#574B43]">
                {[
                  { name: 'Instagram', href: settings.instagramUrl },
                  { name: 'LinkedIn', href: settings.linkedinUrl },
                  { name: 'Behance', href: settings.behanceUrl },
                  { name: 'WhatsApp', href: `https://wa.me/${settings.whatsappNumber}` },
                ].map((soc) => (
                  <li key={soc.name}>
                    <a
                      href={soc.href}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 hover:text-[#1E1916] transition-colors cursor-pointer"
                    >
                      <span>{soc.name}</span>
                      <ArrowUpRight className="w-3 h-3 opacity-70" />
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        {/* MONUMENTAL EDGE-TO-EDGE DISPLAY SIGNATURE */}
        <div className="pt-9 pb-4 select-none overflow-hidden">
          <div
            aria-hidden="true"
            className="font-serif-editorial text-center text-[14.2vw] xl:text-[184px] leading-[0.86] tracking-[-0.04em] bg-gradient-to-b from-[#1E1916] via-[#2C241E] to-[#6B5644] bg-clip-text text-transparent font-normal transition-transform duration-700 hover:scale-[1.01]"
          >
            {settings.brandName.toUpperCase()}
          </div>
        </div>

        {/* Legal, Craft Footnote & Discreet Admin Studio Trigger */}
        <div className="pt-4 flex flex-col sm:flex-row items-center justify-between gap-3 text-[12.5px] text-[#66564B]">
          <p>
            &copy; {new Date().getFullYear()} {settings.brandName} Tailor &amp; Garment Vendor. Hak
            cipta dilindungi.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-4">
            <span>{settings.footerCraftNote}</span>
            {onOpenAdmin && (
              <button
                type="button"
                onClick={onOpenAdmin}
                className="inline-flex items-center gap-1.5 rounded-full bg-white/55 hover:bg-white border border-white/80 px-3 py-1 text-[11.5px] font-medium text-[#3C322B] transition-colors cursor-pointer"
              >
                <Lock className="w-3 h-3 text-[#8E6D4B]" />
                <span>Admin Studio</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </footer>
  );
}
