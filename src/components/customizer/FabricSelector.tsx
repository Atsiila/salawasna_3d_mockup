import { FabricDefinition, GarmentModelDefinition } from '../../types/studio';

interface FabricSelectorProps {
  modelDef: GarmentModelDefinition;
  fabrics: FabricDefinition[];
  selectedFabricId: string;
  onSelectFabric: (fabricId: string) => void;
}

function formatDeltaRupiah(delta: number): string {
  if (delta === 0) return 'Harga Dasar';
  const abs = Math.abs(delta).toLocaleString('id-ID');
  return delta > 0 ? `+Rp ${abs}/pcs` : `-Rp ${abs}/pcs`;
}

export function FabricSelector({
  modelDef,
  fabrics,
  selectedFabricId,
  onSelectFabric,
}: FabricSelectorProps) {
  return (
    <div className="space-y-3.5">
      <div>
        <h2 className="font-serif-editorial text-xl text-[#1E1916]">
          Pilihan Bahan Kain {modelDef.shortLabel}
        </h2>
        <p className="text-xs text-[#6B5C52] mt-0.5">
          Setiap kain mengubah tekstur permukaan pada kanvas, kenyamanan pakai, dan rekomendasi
          metode cetak.
        </p>
      </div>

      <div className="space-y-2.5 max-h-[430px] overflow-y-auto pr-1">
        {fabrics.map((fab) => {
          const selected = fab.id === selectedFabricId;
          return (
            <button
              key={fab.id}
              type="button"
              onClick={() => onSelectFabric(fab.id)}
              className={`w-full text-left rounded-2xl p-4 border transition-all cursor-pointer ${
                selected
                  ? 'bg-white border-[#1E1916] ring-1 ring-[#1E1916] shadow-sm'
                  : 'bg-white/75 border-white hover:bg-white'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-semibold text-[#1E1916]">{fab.name}</span>
                <span className="rounded-full bg-[#EFE3D5] px-2.5 py-0.5 text-[11px] font-semibold text-[#3C322B] tabular-nums">
                  {formatDeltaRupiah(fab.priceDeltaPerPcs)}
                </span>
              </div>
              <p className="text-[11.5px] font-medium text-[#7A5E42] mt-0.5">
                {fab.composition} · {fab.gsmRange}
              </p>
              <p className="text-xs text-[#574B43] mt-1.5 leading-relaxed">
                {fab.character}
              </p>
              <p className="text-[11px] text-[#6E5E52] mt-1">
                <strong>Cocok untuk:</strong> {fab.recommendedUse}
              </p>
            </button>
          );
        })}
      </div>
    </div>
  );
}
