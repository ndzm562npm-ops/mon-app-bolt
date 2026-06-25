import { useState } from 'react';
import { Search, Clock } from 'lucide-react';
import { searchPersonnel, fetchParachutesByPerson } from '../lib/api';
import type { Personnel, Parachute } from '../lib/types';
import type { Page } from '../App';
import BackButton from '../components/BackButton';
import ParachuteCard from '../components/ParachuteCard';

interface Props {
  navigate: (page: Page, params?: Record<string, string>) => void;
}

export default function SearchByPerson({ navigate }: Props) {
  const [query, setQuery] = useState('');
  const [suggestions, setSuggestions] = useState<Personnel[]>([]);
  const [selectedPerson, setSelectedPerson] = useState<Personnel | null>(null);
  const [parachutes, setParachutes] = useState<Parachute[]>([]);
  const [searching, setSearching] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSearch = async (q: string) => {
    setQuery(q);
    if (!q.trim()) { setSuggestions([]); return; }
    setSearching(true);
    try {
      const results = await searchPersonnel(q);
      setSuggestions(results);
    } finally {
      setSearching(false);
    }
  };

  const selectPerson = async (person: Personnel) => {
    setSelectedPerson(person);
    setSuggestions([]);
    setQuery(`${person.last_name} ${person.first_name}`);
    setLoading(true);
    try {
      const data = await fetchParachutesByPerson(person.id);
      setParachutes(data);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 px-4 pt-8">
      <div className="max-w-lg mx-auto">
        <BackButton onClick={() => navigate('dashboard')} />
        <h1 className="text-2xl font-black text-gray-900 mb-1">Recherche par personnel</h1>
        <p className="text-sm text-gray-500 mb-4">Voir les parachutes assignés</p>

        <div className="relative mb-4">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
          <input
            type="text"
            value={query}
            onChange={e => handleSearch(e.target.value)}
            placeholder="NOM ou PRÉNOM..."
            className="w-full pl-10 pr-4 py-4 border-2 border-gray-200 rounded-2xl text-base focus:outline-none focus:border-sky-500 bg-white uppercase placeholder:normal-case"
          />
        </div>

        {suggestions.length > 0 && (
          <div className="bg-white border-2 border-gray-100 rounded-2xl overflow-hidden mb-4 shadow-sm">
            {suggestions.map(p => (
              <button
                key={p.id}
                onClick={() => selectPerson(p)}
                className="w-full text-left px-4 py-3 hover:bg-sky-50 active:bg-sky-100 border-b last:border-b-0 border-gray-50 flex items-center gap-3 transition-colors"
              >
                <div className="w-10 h-10 bg-sky-100 rounded-full flex items-center justify-center text-sky-700 font-bold text-sm flex-shrink-0">
                  {p.first_name[0]}{p.last_name[0]}
                </div>
                <div>
                  <div className="font-bold text-gray-900">{p.last_name} {p.first_name}</div>
                </div>
              </button>
            ))}
          </div>
        )}

        {selectedPerson && (
          <div>
            <div className="bg-white border border-gray-100 rounded-2xl p-4 mb-4 flex items-center gap-3 shadow-sm">
              <div className="w-12 h-12 bg-violet-100 rounded-full flex items-center justify-center text-violet-700 font-black text-lg flex-shrink-0">
                {selectedPerson.first_name[0]}{selectedPerson.last_name[0]}
              </div>
              <div>
                <div className="font-black text-gray-900 text-lg">{selectedPerson.last_name} {selectedPerson.first_name}</div>
                <div className="text-sm text-gray-500">
                  {loading ? 'Chargement...' : `${parachutes.length} parachute${parachutes.length > 1 ? 's' : ''} assigné${parachutes.length > 1 ? 's' : ''}`}
                </div>
              </div>
            </div>

            {loading ? (
              <div className="space-y-2">
                {[1, 2].map(i => <div key={i} className="h-16 bg-white rounded-xl animate-pulse" />)}
              </div>
            ) : parachutes.length === 0 ? (
              <div className="text-center py-10 text-gray-400">
                <div className="text-4xl mb-2">✓</div>
                <div className="font-medium">Aucun parachute sorti</div>
              </div>
            ) : (
              <div className="space-y-2">
                {parachutes.map(p => (
                  <ParachuteCard
                    key={p.id}
                    parachute={p}
                    onClick={() => navigate('detail', { id: p.id })}
                  />
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
