import { useEffect, useState } from 'react';
import { fetchParachutes } from '../lib/api';
import type { Parachute, ParachuteCategory, ParachuteStatus } from '../lib/types';
import type { Page } from '../App';
import BackButton from '../components/BackButton';
import ParachuteCard from '../components/ParachuteCard';

interface Props {
  navigate: (page: Page, params?: Record<string, string>) => void;
  params: Record<string, string>;
}

const CATEGORIES: { key: ParachuteCategory; label: string; color: string }[] = [
  { key: 'BOI',       label: 'BOI',       color: 'sky' },
  { key: 'TANDEM',    label: 'TANDEM',    color: 'teal' },
  { key: 'PRECISION', label: 'PRÉCISION', color: 'amber' },
];

const CAT_COLORS: Record<string, { bg: string; border: string; accent: string; chip: string }> = {
  sky:   { bg: 'bg-sky-50',   border: 'border-sky-200',   accent: 'bg-sky-600',   chip: 'bg-sky-100 text-sky-800' },
  teal:  { bg: 'bg-teal-50',  border: 'border-teal-200',  accent: 'bg-teal-600',  chip: 'bg-teal-100 text-teal-800' },
  amber: { bg: 'bg-amber-50', border: 'border-amber-200', accent: 'bg-amber-600', chip: 'bg-amber-100 text-amber-800' },
};

type FilterStatus = 'ALL' | 'Available' | 'Checked Out' | 'Reserve Repack' | 'Maintenance';

const FILTER_PILLS: { key: FilterStatus; label: string; active: string; inactive: string }[] = [
  { key: 'ALL',           label: 'Tous',       active: 'bg-slate-800 text-white',        inactive: 'bg-white text-gray-600 border border-gray-200' },
  { key: 'Available',     label: 'Disponible', active: 'bg-emerald-500 text-white',      inactive: 'bg-emerald-50 text-emerald-700 border border-emerald-200' },
  { key: 'Checked Out',   label: 'Sorti',      active: 'bg-orange-500 text-white',       inactive: 'bg-orange-50 text-orange-700 border border-orange-200' },
  { key: 'Reserve Repack',label: 'Repack',     active: 'bg-yellow-500 text-white',       inactive: 'bg-yellow-50 text-yellow-700 border border-yellow-200' },
  { key: 'Maintenance',   label: 'Maint.',     active: 'bg-red-500 text-white',          inactive: 'bg-red-50 text-red-700 border border-red-200' },
];

export default function SearchByType({ navigate, params }: Props) {
  const [allParachutes, setAllParachutes] = useState<Parachute[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<ParachuteCategory | null>(
    (params.category as ParachuteCategory) || null
  );
  const [filterStatus, setFilterStatus] = useState<FilterStatus>('ALL');

  useEffect(() => {
    if (!selectedCategory) return;
    setLoading(true);
    fetchParachutes()
      .then(data => setAllParachutes(data.filter(p => p.category === selectedCategory)))
      .finally(() => setLoading(false));
  }, [selectedCategory]);

  // reset filter on category change
  useEffect(() => { setFilterStatus('ALL'); }, [selectedCategory]);

  if (!selectedCategory) {
    return (
      <div className="min-h-screen bg-gray-50 px-4 pt-8">
        <div className="max-w-lg mx-auto">
          <BackButton onClick={() => navigate('dashboard')} />
          <h1 className="text-2xl font-black text-gray-900 mb-1">Recherche par type</h1>
          <p className="text-gray-500 text-sm mb-6">Sélectionner une catégorie</p>
          <div className="space-y-3">
            {CATEGORIES.map(cat => {
              const c = CAT_COLORS[cat.color];
              return (
                <button
                  key={cat.key}
                  onClick={() => setSelectedCategory(cat.key)}
                  className={`w-full ${c.bg} border ${c.border} rounded-2xl p-5 text-left hover:shadow-md active:scale-[0.98] transition-all`}
                >
                  <div className="flex items-center justify-between">
                    <div className="text-xl font-black text-gray-900">{cat.label}</div>
                    <span className={`text-xs font-bold px-3 py-1 rounded-full ${c.chip}`}>{cat.key}</span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  const counts: Record<string, number> = { ALL: allParachutes.length };
  for (const p of allParachutes) counts[p.status] = (counts[p.status] || 0) + 1;

  const displayed = filterStatus === 'ALL'
    ? allParachutes
    : allParachutes.filter(p => p.status === filterStatus);

  return (
    <div className="min-h-screen bg-gray-50 px-4 pt-8">
      <div className="max-w-lg mx-auto">
        <BackButton onClick={() => setSelectedCategory(null)} />
        <div className="mb-4">
          <h1 className="text-2xl font-black text-gray-900">{selectedCategory === 'PRECISION' ? 'PRÉCISION' : selectedCategory}</h1>
          <p className="text-sm text-gray-500">{allParachutes.length} parachute{allParachutes.length > 1 ? 's' : ''} au total</p>
        </div>

        {/* Status filter pills */}
        <div className="flex gap-2 overflow-x-auto pb-3 mb-3 scrollbar-hide -mx-4 px-4">
          {FILTER_PILLS.map(pill => {
            const n = counts[pill.key] ?? 0;
            if (pill.key !== 'ALL' && n === 0) return null;
            const isActive = filterStatus === pill.key;
            return (
              <button
                key={pill.key}
                onClick={() => setFilterStatus(pill.key)}
                className={`flex-shrink-0 flex items-center gap-1.5 px-3.5 py-2 rounded-full text-sm font-semibold transition-colors ${isActive ? pill.active : pill.inactive}`}
              >
                {pill.label}
                <span className={`text-xs font-bold px-1.5 py-0.5 rounded-full ${isActive ? 'bg-white/25 text-white' : 'bg-gray-100 text-gray-500'}`}>
                  {n}
                </span>
              </button>
            );
          })}
        </div>

        {loading ? (
          <LoadingSkeleton />
        ) : (
          <div className="space-y-2">
            {displayed.map(p => (
              <ParachuteCard
                key={p.id}
                parachute={p}
                onClick={() => navigate('detail', { id: p.id })}
              />
            ))}
            {displayed.length === 0 && (
              <div className="text-center py-12 text-gray-400">Aucun parachute dans cette catégorie</div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

function LoadingSkeleton() {
  return (
    <div className="space-y-2">
      {[1, 2, 3, 4].map(i => (
        <div key={i} className="bg-white rounded-xl h-16 animate-pulse" />
      ))}
    </div>
  );
}
