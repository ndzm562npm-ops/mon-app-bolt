import type { ParachuteStatus } from '../lib/types';

const STATUS_CONFIG: Record<ParachuteStatus, { label: string; bg: string; text: string; dot: string }> = {
  'Available':      { label: 'Disponible',     bg: 'bg-emerald-100', text: 'text-emerald-800', dot: 'bg-emerald-500' },
  'Checked Out':    { label: 'Sorti',           bg: 'bg-orange-100',  text: 'text-orange-800',  dot: 'bg-orange-500' },
  'Maintenance':    { label: 'Maintenance',     bg: 'bg-red-100',     text: 'text-red-800',     dot: 'bg-red-500' },
  'Reserve Repack': { label: 'Repack Réserve',  bg: 'bg-yellow-100',  text: 'text-yellow-800',  dot: 'bg-yellow-500' },
};

interface Props {
  status: ParachuteStatus;
  size?: 'sm' | 'md' | 'lg';
}

export default function StatusBadge({ status, size = 'md' }: Props) {
  const cfg = STATUS_CONFIG[status];
  const sizeClasses = size === 'sm' ? 'text-xs px-2 py-0.5' : size === 'lg' ? 'text-base px-4 py-1.5' : 'text-sm px-3 py-1';
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full font-semibold ${cfg.bg} ${cfg.text} ${sizeClasses}`}>
      <span className={`w-2 h-2 rounded-full ${cfg.dot}`} />
      {cfg.label}
    </span>
  );
}

export { STATUS_CONFIG };
