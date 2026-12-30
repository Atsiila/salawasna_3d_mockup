import { PenSquare } from 'lucide-react';
import { useSalawasnaStore } from '../context/SalawasnaStore';
import { AdminSectionId } from '../data/salawasnaData';

interface AdminQuickEditBadgeProps {
  section: AdminSectionId;
  label: string;
  onQuickEdit?: (section: AdminSectionId) => void;
  className?: string;
}

export function AdminQuickEditBadge({
  section,
  label,
  onQuickEdit,
  className = '',
}: AdminQuickEditBadgeProps) {
  const { isAdminUnlocked } = useSalawasnaStore();

  if (!isAdminUnlocked || !onQuickEdit) return null;

  return (
    <button
      type="button"
      onClick={() => onQuickEdit(section)}
      className={`inline-flex items-center gap-1.5 rounded-full bg-[#1E1916]/92 hover:bg-[#1E1916] text-[#F7F0E8] border border-[#D4B492]/55 px-3.5 py-1.5 text-[11.5px] font-medium shadow-lg transition-transform hover:scale-[1.03] cursor-pointer z-30 ${className}`}
    >
      <PenSquare className="w-3.5 h-3.5 text-[#D4B492]" />
      <span>{label}</span>
    </button>
  );
}
