import { useEffect, useState } from 'react';
import { fetchParachutes } from '../lib/api';
import type { Parachute } from '../lib/types';
import type { Page } from '../App';
import BackButton from '../components/BackButton';
import ParachuteCard from '../components/ParachuteCard';

interface Props {
  navigate: (page: Page, params?: Record<string, string>) => void;
}

function extractSizes(parachutes: Parachute[]): string[] {
  const sizes = new Set<string>();
  for (const p of parachutes) {
    const match = p.main_canopy.match(/\d+/g);
    if (match) match.forEach(n => { if (parseInt(n) >= 100) sizes.add(n); });
  }
  return Array.from(sizes).sort((a, b) => parseInt(a) - parseInt(b));
}

export default function SearchByCanopy({ navigate }: Props) {
  const [allParachutes, setAllParachutes] = useState<Parachute[]>([]);
  const [selectedSize, setSelectedSize] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setLoading(true);
    fetchParachutes()
      .then(setAllParachutes)
      .finally(() => setLoading(false));
  }, []);

  const sizes = extractSizes(allParachutes);

  const filtered = selectedSize
    ? allParachutes.filter(p => p.main_canopy.match(/\d+/g)?.includes(selectedSize))
    : [];

  if (!selectedSize) {
    return (
      <div className="min-h-screen bg-gray-50 px-4 pt-8">
        <div className="max-w-lg mx-auto">
          <BackButton onClick={() => navigate('dashboard')} />
          <h1 className="text-2xl font-black text-gray-900 mb-1">Par taille de voilure</h1>
          <p className="text-sm text-gray-500 mb-6">Sélectionner une taille</p>

          {loading ? (
            <div className="grid grid-cols-3 gap-3">
              {[1,2,3,4,5,6].map(i => (
                <div key={i} className="h-20 bg-white rounded-2xl animate-pulse" />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-3 gap-3">
              {sizes.map(size => {
                const count = allParachutes.filter(p => p.main_canopy.match(/\d+/g)?.includes(size)).length;
                const available = allParachutes.filter(p => p.main_canopy.match(/\d+/g)?.includes(size) && p.status === 'Available').length;
                if (count === 0) return null;
                return (
                  <button
                    key={size}
                    onClick={() => setSelectedSize(size)}
                    className="bg-white border border-gray-100 rounded-2xl p-4 text-center hover:shadow-md hover:border-sky-200 active:scale-[0.97] transition-all"
                  >
                    <div className="text-2xl font-black text-gray-900">{size}</div>
                    <div className="text-xs text-gray-400 mt-0.5 font-medium">sqft</div>
                    <div className="mt-2 flex items-center justify-center gap-1">
                      <span className="text-xs bg-emerald-100 text-emerald-700 font-semibold px-1.5 py-0.5 rounded-full">{available}</span>
                      <span className="text-xs text-gray-400">/ {count}</span>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 px-4 pt-8">
      <div className="max-w-lg mx-auto">
        <BackButton onClick={() => setSelectedSize(null)} />
        <div className="mb-4">
          <h1 className="text-2xl font-black text-gray-900">Voilure {selectedSize} sqft</h1>
          <p className="text-sm text-gray-500">{filtered.length} parachute{filtered.length > 1 ? 's' : ''}</p>
        </div>
        <div className="space-y-2">
          {filtered.map(p => (
            <ParachuteCard
              key={p.id}
              parachute={p}
              onClick={() => navigate('detail', { id: p.id })}
            />
          ))}
          {filtered.length === 0 && (
            <div className="text-center py-12 text-gray-400">Aucun parachute trouvé</div>
          )}
        </div>
      </div>
    </div>
  );
}
