import { ChevronRight, Clock } from 'lucide-react';
import type { Parachute } from '../lib/types';
import StatusBadge from './StatusBadge';

interface Props {
  parachute: Parachute;
  onClick: () => void;
  showPerson?: boolean;
}

const STATUS_LEFT_BORDER: Record<string, string> = {
  'Available':      'border-l-emerald-500',
  'Checked Out':    'border-l-orange-500',
  'Maintenance':    'border-l-red-500',
  'Reserve Repack': 'border-l-yellow-500',
  'Reserved':       'border-l-blue-500',
};

function formatTime(ts: string | null) {
  if (!ts) return null;
  const d = new Date(ts);
  return d.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
}

export default function ParachuteCard({ parachute, onClick, showPerson = true }: Props) {
  const borderClass = STATUS_LEFT_BORDER[parachute.status] || 'border-l-gray-300';

  return (
    <button
      onClick={onClick}
      className={`w-full text-left bg-white rounded-xl border-l-4 ${borderClass} shadow-sm hover:shadow-md active:scale-[0.98] transition-all flex items-center px-4 py-3 gap-3`}
    >
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-base font-bold text-gray-900">{parachute.number}</span>
          <StatusBadge status={parachute.status} size="sm" />
        </div>
        <div className="text-sm text-gray-500 mt-0.5 truncate">
          {parachute.main_canopy} &middot; {parachute.reserve_canopy}
        </div>
        {showPerson && parachute.status === 'Checked Out' && parachute.personnel && (
          <div className="flex items-center gap-1.5 mt-1">
            <div className="w-5 h-5 bg-orange-100 rounded-full flex items-center justify-center text-orange-700 font-bold text-xs flex-shrink-0">
              {(parachute.personnel as any).first_name?.[0]}{(parachute.personnel as any).last_name?.[0]}
            </div>
            <span className="text-sm font-medium text-orange-700 truncate">
              {(parachute.personnel as any).last_name} {(parachute.personnel as any).first_name}
            </span>
            {parachute.checkout_time && (
              <span className="flex items-center gap-0.5 text-xs text-gray-400 ml-1">
                <Clock className="w-3 h-3" />
                {formatTime(parachute.checkout_time)}
              </span>
            )}
          </div>
        )}
      </div>
      <ChevronRight className="w-5 h-5 text-gray-300 flex-shrink-0" />
    </button>
  );
}
