import { useEffect, useState } from 'react';
import { Clock, Search } from 'lucide-react';
import { fetchAllMovements, fetchMovementsByParachute } from '../lib/api';
import type { Movement } from '../lib/types';
import type { Page } from '../App';
import BackButton from '../components/BackButton';

interface Props {
  navigate: (page: Page, params?: Record<string, string>) => void;
  params: Record<string, string>;
}

function formatDateTime(ts: string | null) {
  if (!ts) return '—';
  const d = new Date(ts);
  return d.toLocaleString('fr-FR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });
}

function formatDuration(start: string, end: string | null) {
  if (!end) return 'En cours';
  const ms = new Date(end).getTime() - new Date(start).getTime();
  const h = Math.floor(ms / 3600000);
  const m = Math.floor((ms % 3600000) / 60000);
  if (h === 0) return `${m}min`;
  return `${h}h${m.toString().padStart(2, '0')}`;
}

export default function History({ navigate, params }: Props) {
  const [movements, setMovements] = useState<Movement[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('');

  useEffect(() => {
    setLoading(true);
    const fn = params.parachuteId
      ? () => fetchMovementsByParachute(params.parachuteId, 50)
      : fetchAllMovements;
    fn()
      .then(setMovements)
      .finally(() => setLoading(false));
  }, [params.parachuteId]);

  const filtered = movements.filter(m => {
    if (!filter.trim()) return true;
    const q = filter.trim().toUpperCase();
    const name = `${(m.personnel as any)?.last_name} ${(m.personnel as any)?.first_name}`.toUpperCase();
    const num = ((m.parachute as any)?.number || '').toUpperCase();
    return name.includes(q) || num.includes(q);
  });

  return (
    <div className="min-h-screen bg-gray-50 px-4 pt-8">
      <div className="max-w-lg mx-auto">
        <BackButton onClick={() => navigate('dashboard')} />
        <h1 className="text-2xl font-black text-gray-900 mb-1">Historique</h1>
        <p className="text-sm text-gray-500 mb-4">
          {params.parachuteId ? 'Mouvements de ce parachute' : 'Tous les mouvements récents'}
        </p>

        <div className="relative mb-4">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
          <input
            type="text"
            value={filter}
            onChange={e => setFilter(e.target.value)}
            placeholder="Filtrer par nom ou numéro..."
            className="w-full pl-9 pr-4 py-3 border-2 border-gray-200 rounded-xl text-sm focus:outline-none focus:border-sky-500 bg-white"
          />
        </div>

        {loading ? (
          <div className="space-y-2">
            {[1,2,3,4,5].map(i => <div key={i} className="h-20 bg-white rounded-xl animate-pulse" />)}
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-12 text-gray-400">Aucun mouvement trouvé</div>
        ) : (
          <div className="space-y-2">
            {filtered.map(m => (
              <div key={m.id} className="bg-white border border-gray-100 rounded-xl px-4 py-3 shadow-sm">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-slate-100 rounded-full flex items-center justify-center text-slate-600 font-bold text-sm flex-shrink-0">
                    {(m.personnel as any)?.first_name?.[0]}{(m.personnel as any)?.last_name?.[0]}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="font-bold text-gray-800 text-sm">
                      {(m.personnel as any)?.last_name} {(m.personnel as any)?.first_name}
                    </div>
                    {(m.parachute as any)?.number && (
                      <div className="text-xs font-semibold text-sky-600">{(m.parachute as any).number}</div>
                    )}
                  </div>
                  <div className="text-right flex-shrink-0">
                    {m.checkin_time ? (
                      <span className="text-xs bg-emerald-100 text-emerald-700 font-semibold px-2 py-0.5 rounded-full block mb-1">
                        {formatDuration(m.checkout_time, m.checkin_time)}
                      </span>
                    ) : (
                      <span className="text-xs bg-orange-100 text-orange-700 font-semibold px-2 py-0.5 rounded-full block mb-1 flex items-center gap-1">
                        <span className="w-1.5 h-1.5 bg-orange-500 rounded-full inline-block animate-pulse" />
                        En cours
                      </span>
                    )}
                  </div>
                </div>
                <div className="mt-2 ml-13 pl-13 text-xs text-gray-400 flex items-center gap-1">
                  <Clock className="w-3 h-3" />
                  <span>Sorti: {formatDateTime(m.checkout_time)}</span>
                  {m.checkin_time && <span className="ml-2">· Rendu: {formatDateTime(m.checkin_time)}</span>}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
