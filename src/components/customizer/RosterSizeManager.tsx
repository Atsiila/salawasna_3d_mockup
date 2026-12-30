import React, { useRef, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Download,
  FileSpreadsheet,
  Plus,
  Ruler,
  Trash2,
  Upload,
} from 'lucide-react';
import { PRICING_CONFIG } from '../../data/pricingConfig';
import { ALL_SIZE_CODES, SALAWASNA_SIZE_CHART } from '../../data/sizeChart';
import { RosterEntry, SizeCode, SleeveStyle } from '../../types/studio';
import {
  generateRosterCsvTemplate,
  parseRosterCsv,
  serializeRosterToCsv,
} from '../../utils/csvRoster';

interface RosterSizeManagerProps {
  sizeQuantities: Record<SizeCode, number>;
  roster: RosterEntry[];
  useRosterAsSource: boolean;
  moq: number;
  totalPcs: number;
  onChangeSizeQuantity: (size: SizeCode, qty: number) => void;
  onUpdateRoster: (roster: RosterEntry[]) => void;
  onToggleUseRoster: (useRoster: boolean) => void;
}

export function RosterSizeManager({
  sizeQuantities,
  roster,
  useRosterAsSource,
  moq,
  totalPcs,
  onChangeSizeQuantity,
  onUpdateRoster,
  onToggleUseRoster,
}: RosterSizeManagerProps) {
  const [subTab, setSubTab] = useState<'rekap' | 'roster'>('rekap');
  const [showSizeChart, setShowSizeChart] = useState(false);
  const [csvFeedback, setCsvFeedback] = useState<{
    importedCount: number;
    errors: string[];
  } | null>(null);
  const csvInputRef = useRef<HTMLInputElement>(null);

  const handleDownloadTemplate = () => {
    const csv = generateRosterCsvTemplate();
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'template-roster-salawasna.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleExportCurrentRoster = () => {
    const csv = serializeRosterToCsv(roster);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'roster-seragam-salawasna.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportCsv = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      const result = parseRosterCsv(String(reader.result ?? ''));
      setCsvFeedback({
        importedCount: result.entries.length,
        errors: result.errors,
      });
      if (result.entries.length > 0) {
        onUpdateRoster(result.entries);
        onToggleUseRoster(true);
      }
    };
    reader.readAsText(file);
  };

  const handleAddRow = () => {
    const nextEntry: RosterEntry = {
      id: `roster-${Date.now()}`,
      chestName: '',
      size: 'L',
    };
    onUpdateRoster([...roster, nextEntry]);
    if (!useRosterAsSource) {
      onToggleUseRoster(true);
    }
  };

  const handleUpdateRow = (id: string, patch: Partial<RosterEntry>) => {
    onUpdateRoster(roster.map((r) => (r.id === id ? { ...r, ...patch } : r)));
  };

  const handleDeleteRow = (id: string) => {
    const next = roster.filter((r) => r.id !== id);
    onUpdateRoster(next);
    if (next.length === 0 && useRosterAsSource) {
      onToggleUseRoster(false);
    }
  };

  return (
    <div className="space-y-3.5">
      <input
        ref={csvInputRef}
        type="file"
        accept=".csv,text/csv"
        onChange={handleImportCsv}
        className="hidden"
      />

      <div className="flex items-start justify-between gap-2">
        <div>
          <h2 className="font-serif-editorial text-xl text-[#1E1916]">
            Ukuran &amp; Roster Nama Dada
          </h2>
          <p className="text-xs text-[#6B5C52] mt-0.5">
            Minimal order (MOQ): <strong>{moq} pcs</strong> · Terhitung:{' '}
            <strong className="tabular-nums">{totalPcs} pcs</strong>
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowSizeChart((p) => !p)}
          className="inline-flex items-center gap-1 rounded-full bg-white border border-[#DFCBB5] px-3 py-1 text-[11px] font-semibold text-[#1E1916] hover:bg-[#F9F4EE] cursor-pointer shrink-0"
        >
          <Ruler className="w-3 h-3 text-[#8E6D4B]" />
          <span>{showSizeChart ? 'Tutup Tabel cm' : 'Panduan cm'}</span>
        </button>
      </div>

      {/* Collapsible Size Chart (cm) */}
      {showSizeChart && (
        <div className="rounded-2xl bg-white/90 border border-white p-3 overflow-x-auto">
          <table className="w-full text-[11px] text-left tabular-nums">
            <thead>
              <tr className="border-b border-[#E5D5C4] text-[#7A5E42]">
                <th className="py-1 pr-2">Size</th>
                <th className="py-1 px-2">Lebar Dada</th>
                <th className="py-1 px-2">Panjang</th>
                <th className="py-1 pl-2">Bahu</th>
              </tr>
            </thead>
            <tbody>
              {SALAWASNA_SIZE_CHART.map((row) => (
                <tr key={row.size} className="border-b border-[#F3E9DF] last:border-0">
                  <td className="py-1 pr-2 font-bold">{row.size}</td>
                  <td className="py-1 px-2">{row.chestWidthCm} cm</td>
                  <td className="py-1 px-2">{row.bodyLengthCm} cm</td>
                  <td className="py-1 pl-2">{row.shoulderWidthCm} cm</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Sub-Tab Toggle: Rekap Jumlah vs Roster Per Orang */}
      <div className="grid grid-cols-2 gap-1.5 rounded-2xl bg-[#E6D5C3]/65 border border-white p-1">
        <button
          type="button"
          onClick={() => setSubTab('rekap')}
          className={`rounded-xl py-2 px-3 text-xs font-semibold transition-colors cursor-pointer ${
            subTab === 'rekap'
              ? 'bg-white text-[#1E1916] shadow-2xs'
              : 'text-[#594D45] hover:text-[#1E1916]'
          }`}
        >
          Rekap Jumlah (S–5XL)
        </button>
        <button
          type="button"
          onClick={() => setSubTab('roster')}
          className={`rounded-xl py-2 px-3 text-xs font-semibold transition-colors cursor-pointer inline-flex items-center justify-center gap-1.5 ${
            subTab === 'roster'
              ? 'bg-white text-[#1E1916] shadow-2xs'
              : 'text-[#594D45] hover:text-[#1E1916]'
          }`}
        >
          <FileSpreadsheet className="w-3.5 h-3.5 text-[#8E6D4B]" />
          <span>Roster Per Orang ({roster.length})</span>
        </button>
      </div>

      {/* TAB A: REKAP JUMLAH S - 5XL */}
      {subTab === 'rekap' && (
        <div className="space-y-3">
          {useRosterAsSource && roster.length > 0 && (
            <div className="rounded-xl bg-[#FEF4E4] border border-[#F2D199] px-3 py-2 text-[11px] text-[#854D0E] flex items-center justify-between gap-2">
              <span>
                Jumlah sedang disinkronkan otomatis dari <strong>Roster ({roster.length} orang)</strong>.
              </span>
              <button
                type="button"
                onClick={() => onToggleUseRoster(false)}
                className="font-bold underline cursor-pointer shrink-0"
              >
                Input Manual
              </button>
            </div>
          )}

          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-2 gap-2.5">
            {ALL_SIZE_CODES.map((sz) => (
              <div
                key={sz}
                className="rounded-2xl bg-white/85 border border-white px-3 py-2 flex items-center justify-between tabular-nums"
              >
                <div>
                  <span className="text-xs font-bold text-[#1E1916]">{sz}</span>
                  {PRICING_CONFIG.sizeSurcharges[sz] > 0 && (
                    <span className="block text-[10px] text-[#7A5E42]">
                      +Rp {PRICING_CONFIG.sizeSurcharges[sz].toLocaleString('id-ID')}
                    </span>
                  )}
                </div>
                <input
                  type="number"
                  min={0}
                  max={2000}
                  disabled={useRosterAsSource && roster.length > 0}
                  aria-label={`Jumlah ukuran ${sz}`}
                  value={sizeQuantities[sz]}
                  onChange={(e) => {
                    const val = Math.max(
                      0,
                      Number.parseInt(e.target.value || '0', 10) || 0
                    );
                    onChangeSizeQuantity(sz, val);
                  }}
                  className="w-16 rounded-xl bg-[#FAF6F1] border border-[#DFCBB5] px-2 py-1 text-right text-xs font-semibold text-[#1E1916] disabled:opacity-50"
                />
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB B: ROSTER PER ORANG + CSV IMPORT/TEMPLATE */}
      {subTab === 'roster' && (
        <div className="space-y-3">
          {/* CSV Actions Bar */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleDownloadTemplate}
              className="inline-flex items-center gap-1.5 rounded-full bg-white hover:bg-[#F9F4EE] border border-[#DFCBB5] px-3 py-1.5 text-[11px] font-semibold text-[#1E1916] cursor-pointer"
            >
              <Download className="w-3.5 h-3.5 text-[#8E6D4B]" />
              <span>Unduh Template CSV</span>
            </button>
            <button
              type="button"
              onClick={() => csvInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#1E1916] hover:bg-[#2E2621] text-[#F7F0E8] px-3 py-1.5 text-[11px] font-semibold cursor-pointer"
            >
              <Upload className="w-3.5 h-3.5 text-[#D4B492]" />
              <span>Import CSV</span>
            </button>
            {roster.length > 0 && (
              <button
                type="button"
                onClick={handleExportCurrentRoster}
                className="inline-flex items-center gap-1 rounded-full bg-white border border-[#DFCBB5] px-3 py-1.5 text-[11px] font-medium text-[#574B43] cursor-pointer"
              >
                <span>Ekspor CSV</span>
              </button>
            )}
          </div>

          {/* Sync toggle */}
          {roster.length > 0 && (
            <label className="flex items-center gap-2 text-[11.5px] font-medium text-[#3C322B] cursor-pointer">
              <input
                type="checkbox"
                checked={useRosterAsSource}
                onChange={(e) => onToggleUseRoster(e.target.checked)}
                className="accent-[#1E1916] rounded"
              />
              <span>Hitung total pcs &amp; harga otomatis dari daftar Roster ini</span>
            </label>
          )}

          {/* CSV Validation Feedback */}
          {csvFeedback && (
            <div
              className={`rounded-xl border p-3 text-[11px] space-y-1 ${
                csvFeedback.errors.length > 0
                  ? 'bg-[#FEF4E4] border-[#F2D199] text-[#854D0E]'
                  : 'bg-[#EAF6E8] border-[#B6DDB0] text-[#1E5E1A]'
              }`}
            >
              <p className="font-bold flex items-center gap-1.5">
                {csvFeedback.errors.length > 0 ? (
                  <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                ) : (
                  <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                )}
                <span>
                  {csvFeedback.importedCount} baris berhasil dimuat
                  {csvFeedback.errors.length > 0
                    ? ` (${csvFeedback.errors.length} peringatan baris)`
                    : '.'}
                </span>
              </p>
              {csvFeedback.errors.slice(0, 4).map((err, i) => (
                <p key={i} className="leading-snug">
                  • {err}
                </p>
              ))}
            </div>
          )}

          {/* Dynamic Roster Table */}
          <div className="space-y-2 max-h-[260px] overflow-y-auto pr-1">
            {roster.length === 0 ? (
              <div className="rounded-2xl bg-white/75 border border-dashed border-[#B89470] p-4 text-center text-xs text-[#6B5C52]">
                Belum ada daftar nama anggota. Klik <strong>+ Tambah Orang</strong> atau gunakan{' '}
                <strong>Import CSV</strong>.
              </div>
            ) : (
              roster.map((row, idx) => (
                <div
                  key={row.id}
                  className="rounded-xl bg-white/85 border border-white p-2.5 space-y-1.5"
                >
                  <div className="grid grid-cols-12 gap-1.5 items-center">
                    <span className="col-span-1 text-[11px] font-bold text-[#7A5E42] tabular-nums">
                      {idx + 1}.
                    </span>
                    <input
                      type="text"
                      value={row.chestName}
                      onChange={(e) =>
                        handleUpdateRow(row.id, { chestName: e.target.value })
                      }
                      placeholder="Nama Dada"
                      className="col-span-6 rounded-lg bg-[#FAF6F1] border border-[#DFCBB5] px-2.5 py-1 text-xs font-medium"
                    />
                    <select
                      aria-label="Ukuran"
                      value={row.size}
                      onChange={(e) =>
                        handleUpdateRow(row.id, { size: e.target.value as SizeCode })
                      }
                      className="col-span-3 rounded-lg bg-[#FAF6F1] border border-[#DFCBB5] px-1.5 py-1 text-xs font-semibold"
                    >
                      {ALL_SIZE_CODES.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                    <button
                      type="button"
                      onClick={() => handleDeleteRow(row.id)}
                      aria-label="Hapus baris"
                      className="col-span-2 flex justify-center p-1 text-[#9F2D20] hover:bg-[#FEECEB] rounded-lg cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <div className="grid grid-cols-2 gap-1.5 pl-4">
                    <select
                      aria-label="Model Lengan Opsional"
                      value={row.sleeveOverride ?? ''}
                      onChange={(e) =>
                        handleUpdateRow(row.id, {
                          sleeveOverride: (e.target.value || undefined) as
                            | SleeveStyle
                            | undefined,
                        })
                      }
                      className="rounded-lg bg-[#FAF6F1] border border-[#DFCBB5] px-2 py-1 text-[11px]"
                    >
                      <option value="">Lengan: Ikut Standar</option>
                      <option value="pendek">Pendek</option>
                      <option value="panjang">Panjang</option>
                      <option value="panjang_skoder">Panjang + Skoder</option>
                    </select>
                    <input
                      type="text"
                      value={row.note ?? ''}
                      onChange={(e) =>
                        handleUpdateRow(row.id, { note: e.target.value })
                      }
                      placeholder="Catatan opsional..."
                      className="rounded-lg bg-[#FAF6F1] border border-[#DFCBB5] px-2 py-1 text-[11px]"
                    />
                  </div>
                </div>
              ))
            )}
          </div>

          <button
            type="button"
            onClick={handleAddRow}
            className="w-full inline-flex items-center justify-center gap-1.5 rounded-xl bg-white hover:bg-[#F9F4EE] border border-[#DFCBB5] py-2 text-xs font-semibold text-[#1E1916] cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Tambah Baris Anggota</span>
          </button>
        </div>
      )}

      {/* Total & MOQ Status Footer */}
      <div
        className={`rounded-2xl border px-4 py-2.5 flex items-center justify-between text-xs ${
          totalPcs < moq
            ? 'bg-[#FEF4E4] border-[#F2D199] text-[#854D0E]'
            : 'bg-[#EFE3D5]/85 border-white text-[#1E1916]'
        }`}
      >
        <span className="flex items-center gap-1.5 font-medium">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>
            {totalPcs < moq
              ? `Minimal order ${moq} pcs (kurang ${moq - totalPcs} pcs)`
              : 'Memenuhi batas minimal order (MOQ)'}
          </span>
        </span>
        <strong className="text-sm tabular-nums">{totalPcs} pcs</strong>
      </div>
    </div>
  );
}
