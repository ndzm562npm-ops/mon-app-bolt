import { useEffect, useState } from 'react';
import { PackageSearch, Ruler, User, Settings, RefreshCw } from 'lucide-react';
import { fetchParachutes } from '../lib/api';
import type { Parachute as ParachuteType } from '../lib/types';
import type { Page } from '../App';

interface Props {
  navigate: (page: Page, params?: Record<string, string>) => void;
}

export default function Dashboard({ navigate }: Props) {
  const [parachutes, setParachutes] = useState<ParachuteType[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchParachutes();
      setParachutes(data);
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const available = parachutes.filter(p => p.status === 'Available').length;
  const checkedOut = parachutes.filter(p => p.status === 'Checked Out').length;
  const maintenance = parachutes.filter(p => p.status === 'Maintenance' || p.status === 'Reserve Repack').length;

  const now = new Date();
  const expiredReserves = parachutes.filter(p => p.reserve_valid_until && new Date(p.reserve_valid_until) < now).length;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-gradient-to-br from-slate-900 via-slate-800 to-sky-900 text-white px-4 pt-12 pb-8">
        <div className="max-w-lg mx-auto">
          <div className="flex items-start justify-between mb-2">
            <h1 className="text-3xl font-black leading-tight tracking-tight">
              PERCEPTION<br />DES PARACHUTES BOI
            </h1>
            <button
              onClick={load}
              className="w-9 h-9 flex items-center justify-center rounded-xl bg-white/10 hover:bg-white/20 active:bg-white/30 transition-colors flex-shrink-0 mt-1"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            </button>
          </div>

          {/* Stats */}
          {error ? (
            <div className="mt-4 bg-red-500/20 border border-red-500/40 rounded-xl p-3 text-sm text-red-200">{error}</div>
          ) : (
            <div className="grid grid-cols-3 gap-3 mt-5">
              <div className="bg-emerald-500/20 border border-emerald-500/30 rounded-xl p-3 text-center">
                <div className="text-3xl font-black text-emerald-300">{loading ? '—' : available}</div>
                <div className="text-xs text-emerald-200 font-medium mt-0.5">Disponibles</div>
              </div>
              <div className="bg-orange-500/20 border border-orange-500/30 rounded-xl p-3 text-center">
                <div className="text-3xl font-black text-orange-300">{loading ? '—' : checkedOut}</div>
                <div className="text-xs text-orange-200 font-medium mt-0.5">Sortis</div>
              </div>
              <div className="bg-red-500/20 border border-red-500/30 rounded-xl p-3 text-center">
                <div className="text-3xl font-black text-red-300">{loading ? '—' : maintenance}</div>
                <div className="text-xs text-red-200 font-medium mt-0.5">Maintenance</div>
              </div>
            </div>
          )}

          {expiredReserves > 0 && (
            <div className="mt-3 bg-red-500/30 border border-red-400/50 rounded-xl px-4 py-2.5 flex items-center gap-2">
              <div className="w-2 h-2 bg-red-400 rounded-full animate-pulse" />
              <span className="text-sm text-red-200 font-medium">
                {expiredReserves} réserve{expiredReserves > 1 ? 's' : ''} expirée{expiredReserves > 1 ? 's' : ''}
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Action Buttons */}
      <div className="max-w-lg mx-auto px-4 py-5 space-y-3">
        <div className="grid grid-cols-2 gap-3">
          <ActionButton
            icon={<PackageSearch className="w-6 h-6" />}
            label="Par type"
            sub="BOI / TANDEM / PRÉCISION"
            color="sky"
            onClick={() => navigate('search-type')}
          />
          <ActionButton
            icon={<Ruler className="w-6 h-6" />}
            label="Par taille"
            sub="Taille de voilure"
            color="teal"
            onClick={() => navigate('search-canopy')}
          />
        </div>
        <ActionButton
          icon={<User className="w-6 h-6" />}
          label="Par personnel"
          sub="Rechercher par nom"
          color="violet"
          onClick={() => navigate('search-person')}
          full
        />
        <ActionButton
          icon={<Settings className="w-6 h-6" />}
          label="Admin"
          sub="Gestion et paramètres"
          color="slate"
          onClick={() => navigate('admin')}
          full
        />
      </div>
    </div>
  );
}

interface ActionButtonProps {
  icon: React.ReactNode;
  label: string;
  sub: string;
  color: string;
  onClick: () => void;
  full?: boolean;
}

const COLOR_MAP: Record<string, { bg: string; icon: string; border: string }> = {
  sky:    { bg: 'bg-sky-50 hover:bg-sky-100',     icon: 'bg-sky-100 text-sky-700',    border: 'border-sky-200' },
  teal:   { bg: 'bg-teal-50 hover:bg-teal-100',   icon: 'bg-teal-100 text-teal-700',  border: 'border-teal-200' },
  violet: { bg: 'bg-violet-50 hover:bg-violet-100', icon: 'bg-violet-100 text-violet-700', border: 'border-violet-200' },
  amber:  { bg: 'bg-amber-50 hover:bg-amber-100',  icon: 'bg-amber-100 text-amber-700', border: 'border-amber-200' },
  slate:  { bg: 'bg-slate-50 hover:bg-slate-100', icon: 'bg-slate-100 text-slate-700', border: 'border-slate-200' },
};

function ActionButton({ icon, label, sub, color, onClick, full }: ActionButtonProps) {
  const c = COLOR_MAP[color];
  return (
    <button
      onClick={onClick}
      className={`${c.bg} border ${c.border} rounded-2xl p-4 active:scale-[0.97] transition-all text-left ${full ? 'w-full flex items-center gap-4' : 'flex flex-col gap-3'}`}
    >
      <div className={`w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0 ${c.icon}`}>
        {icon}
      </div>
      <div>
        <div className="text-base font-bold text-gray-800">{label}</div>
        <div className="text-xs text-gray-500 mt-0.5">{sub}</div>
      </div>
    </button>
  );
}
