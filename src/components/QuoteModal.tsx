import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, CheckCircle2, Loader2, X } from 'lucide-react';
import { useSalawasnaStore } from '../context/SalawasnaStore';
import { CustomQuoteSummary } from '../types/studio';
import { SalawasnaLogoMark } from './BrandIcons';

interface QuoteModalProps {
  isOpen: boolean;
  initialTopic?: string;
  customDesign?: CustomQuoteSummary;
  onClose: () => void;
}

export function QuoteModal({
  isOpen,
  initialTopic,
  customDesign,
  onClose,
}: QuoteModalProps) {
  const shouldReduceMotion = useReducedMotion();
  const { settings, addQuoteLead } = useSalawasnaStore();
  const [name, setName] = useState('');
  const [company, setCompany] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [category, setCategory] = useState('Seragam Korporat');
  const [quantity, setQuantity] = useState('50 - 150 pcs');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (initialTopic) {
      setNotes(initialTopic);
    }
  }, [initialTopic]);

  useEffect(() => {
    if (customDesign) {
      setQuantity(`${customDesign.totalPcs} pcs (Custom Studio)`);
    }
  }, [customDesign]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    addQuoteLead({
      name: name.trim(),
      company: company.trim(),
      contact: whatsapp.trim(),
      category,
      quantity,
      notes: notes.trim(),
      customDesign,
    });
    setTimeout(() => {
      setSubmitting(false);
      setSubmitted(true);
    }, 450);
  };

  const handleResetAndClose = () => {
    setSubmitted(false);
    onClose();
  };

  const whatsappDirectHref = `https://wa.me/${settings.whatsappNumber}?text=${encodeURIComponent(
    `Halo Salawasna, saya ${name || 'Klien'} (${company || 'Personal/Brand'}).\nKategori: ${category}\nEstimasi Kuantitas: ${quantity}\nCatatan: ${notes || '-'}`
  )}`;

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-labelledby="quote-modal-title"
        >
          {/* Frosted Dark Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={handleResetAndClose}
            className="fixed inset-0 bg-[#1E1916]/45 backdrop-blur-md"
          />

          {/* Modal Glass Container */}
          <motion.div
            initial={{
              opacity: 0,
              scale: shouldReduceMotion ? 1 : 0.95,
              y: shouldReduceMotion ? 0 : 14,
            }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{
              opacity: 0,
              scale: shouldReduceMotion ? 1 : 0.96,
              y: shouldReduceMotion ? 0 : 10,
            }}
            transition={{ type: 'spring', stiffness: 360, damping: 28 }}
            className="relative z-10 w-full max-w-lg rounded-[32px] bg-[#F7F0E8]/95 backdrop-blur-2xl border border-white p-6 sm:p-8 shadow-[0_32px_80px_-20px_rgba(20,14,10,0.4)] max-h-[92vh] overflow-y-auto"
          >
            <div className="flex items-start justify-between gap-4 mb-6">
              <div className="flex items-center gap-2.5">
                <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-white border border-[#E5D5C4] text-[#1E1916]">
                  <SalawasnaLogoMark className="w-6 h-6" />
                </div>
                <div>
                  <h2
                    id="quote-modal-title"
                    className="font-serif-editorial text-2xl text-[#1E1916] leading-tight"
                  >
                    Permintaan Penawaran
                  </h2>
                  <p className="text-xs text-[#6B5C52]">
                    Estimasi biaya, rekomendasi bahan &amp; jadwal produksi
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={handleResetAndClose}
                aria-label="Tutup formulir penawaran"
                className="flex h-9 w-9 items-center justify-center rounded-full bg-white/80 hover:bg-white border border-[#E5D5C4] text-[#1E1916] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {customDesign && !submitted && (
              <div className="mb-4 rounded-2xl bg-white/85 border border-[#E5D5C4] p-3 flex items-center gap-3">
                {customDesign.thumbnailDataUrl && (
                  <img
                    src={customDesign.thumbnailDataUrl}
                    alt={customDesign.modelName}
                    className="w-14 h-16 rounded-xl object-contain bg-[#F3E9DF] border border-[#E5D5C4] shrink-0"
                  />
                )}
                <div className="min-w-0 text-xs space-y-0.5">
                  <span className="inline-block rounded-full bg-[#EFE3D5] px-2 py-0.5 text-[10px] font-bold text-[#5B493B]">
                    Terlampir Desain Custom Studio
                  </span>
                  <p className="font-semibold text-[#1E1916] truncate">
                    {customDesign.modelName} · {customDesign.fabricName}
                  </p>
                  <p className="text-[11px] text-[#574B43]">
                    {customDesign.totalPcs} pcs · Est. Rp{' '}
                    {customDesign.estimatedUnitPrice.toLocaleString('id-ID')}/pcs
                  </p>
                </div>
              </div>
            )}

            {submitted ? (
              <div className="py-6 text-center space-y-4">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#1E1916] text-[#F7F0E8]">
                  <CheckCircle2 className="w-7 h-7" />
                </div>
                <h3 className="font-serif-editorial text-2xl text-[#1E1916]">
                  Brief Produksi Anda Telah Tercatat
                </h3>
                <p className="text-sm text-[#594D45] max-w-md mx-auto leading-relaxed">
                  Terima kasih, <strong>{name || 'Bapak/Ibu'}</strong>. Tim estimator Salawasna
                  akan menyiapkan rincian harga dan opsi swatch kain untuk kategori{' '}
                  <strong>{category}</strong> ({quantity}).
                </p>
                <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
                  <a
                    href={whatsappDirectHref}
                    target="_blank"
                    rel="noreferrer"
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-full bg-[#1E1916] text-[#F7F0E8] px-6 py-3 text-sm font-medium cursor-pointer"
                  >
                    <span>Lanjutkan via WhatsApp</span>
                    <ArrowRight className="w-4 h-4" />
                  </a>
                  <button
                    type="button"
                    onClick={handleResetAndClose}
                    className="w-full sm:w-auto rounded-full bg-white border border-[#DFCBB5] text-[#1E1916] px-6 py-3 text-sm font-medium cursor-pointer"
                  >
                    Kembali ke Halaman
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label
                      htmlFor="quote-name"
                      className="block text-xs font-semibold text-[#3C322B] mb-1.5"
                    >
                      Nama Lengkap *
                    </label>
                    <input
                      id="quote-name"
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Nama Anda"
                      className="w-full resize-none rounded-xl bg-white border border-[#DFCBB5] px-3.5 py-2.5 text-sm text-[#1E1916] focus:outline-none focus:ring-2 focus:ring-[#1E1916]"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="quote-company"
                      className="block text-xs font-semibold text-[#3C322B] mb-1.5"
                    >
                      Perusahaan / Brand
                    </label>
                    <input
                      id="quote-company"
                      type="text"
                      value={company}
                      onChange={(e) => setCompany(e.target.value)}
                      placeholder="Opsional"
                      className="w-full resize-none rounded-xl bg-white border border-[#DFCBB5] px-3.5 py-2.5 text-sm text-[#1E1916] focus:outline-none focus:ring-2 focus:ring-[#1E1916]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label
                      htmlFor="quote-whatsapp"
                      className="block text-xs font-semibold text-[#3C322B] mb-1.5"
                    >
                      Nomor WhatsApp / Email *
                    </label>
                    <input
                      id="quote-whatsapp"
                      type="text"
                      required
                      value={whatsapp}
                      onChange={(e) => setWhatsapp(e.target.value)}
                      placeholder="0812xxxx atau email Anda"
                      className="w-full resize-none rounded-xl bg-white border border-[#DFCBB5] px-3.5 py-2.5 text-sm text-[#1E1916] focus:outline-none focus:ring-2 focus:ring-[#1E1916]"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="quote-qty"
                      className="block text-xs font-semibold text-[#3C322B] mb-1.5"
                    >
                      Estimasi Kuantitas
                    </label>
                    <select
                      id="quote-qty"
                      value={quantity}
                      onChange={(e) => setQuantity(e.target.value)}
                      className="w-full resize-none rounded-xl bg-white border border-[#DFCBB5] px-3.5 py-2.5 text-sm text-[#1E1916] focus:outline-none focus:ring-2 focus:ring-[#1E1916]"
                    >
                      <option value="1 - 12 pcs (Custom / Bespoke)">
                        1 – 12 pcs (Custom / Bespoke)
                      </option>
                      {customDesign && (
                        <option value={`${customDesign.totalPcs} pcs (Custom Studio)`}>
                          {customDesign.totalPcs} pcs (Sesuai Custom Studio)
                        </option>
                      )}
                      <option value="24 - 50 pcs">24 – 50 pcs</option>
                      <option value="50 - 150 pcs">50 – 150 pcs</option>
                      <option value="150 - 500 pcs">150 – 500 pcs</option>
                      <option value="500+ pcs (Skala Korporasi)">
                        500+ pcs (Skala Korporasi)
                      </option>
                    </select>
                  </div>
                </div>

                <div>
                  <span className="block text-xs font-semibold text-[#3C322B] mb-1.5">
                    Kategori Layanan
                  </span>
                  <div className="grid grid-cols-3 gap-2">
                    {['Seragam Korporat', 'Fashion Brand', 'Custom Outfit'].map((cat) => (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => setCategory(cat)}
                        className={`rounded-xl px-2.5 py-2 text-xs font-medium border transition-colors cursor-pointer ${
                          category === cat
                            ? 'bg-[#1E1916] text-[#F7F0E8] border-[#1E1916]'
                            : 'bg-white text-[#4E433B] border-[#DFCBB5] hover:bg-[#EFE3D5]/60'
                        }`}
                      >
                        {cat}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="quote-notes"
                    className="block text-xs font-semibold text-[#3C322B] mb-1.5"
                  >
                    Detail Kebutuhan / Referensi Bahan
                  </label>
                  <textarea
                    id="quote-notes"
                    rows={3}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Contoh: Blazer seragam warna warm taupe dengan bordir logo di saku dalam, target selesai bulan depan..."
                    className="w-full resize-none rounded-xl bg-white border border-[#DFCBB5] px-3.5 py-2.5 text-sm text-[#1E1916] focus:outline-none focus:ring-2 focus:ring-[#1E1916]"
                  />
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-[#1E1916] hover:bg-[#2F2722] disabled:opacity-60 text-[#F7F0E8] px-6 py-3.5 text-sm font-medium transition-colors cursor-pointer"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Menyiapkan Estimasi...</span>
                    </>
                  ) : (
                    <>
                      <span>Kirim Permintaan Penawaran</span>
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>
              </form>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
