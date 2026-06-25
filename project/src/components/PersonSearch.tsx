import { useState, useEffect, useRef } from 'react';
import { Search, UserPlus } from 'lucide-react';
import { searchPersonnel } from '../lib/api';
import type { Personnel } from '../lib/types';

interface Props {
  onSelect: (person: Personnel) => void;
  onCreateNew?: (firstName: string, lastName: string) => void;
  placeholder?: string;
}

export default function PersonSearch({ onSelect, onCreateNew, placeholder = 'Rechercher ou créer...' }: Props) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<Personnel[]>([]);
  const [loading, setLoading] = useState(false);
  const [showCreate, setShowCreate] = useState(false);
  const [newFirst, setNewFirst] = useState('');
  const [newLast, setNewLast] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!query.trim()) { setResults([]); return; }
    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const res = await searchPersonnel(query);
        setResults(res);
      } finally {
        setLoading(false);
      }
    }, 150);
    return () => clearTimeout(timer);
  }, [query]);

  useEffect(() => { inputRef.current?.focus(); }, []);

  const handleCreate = () => {
    if (!newFirst.trim() || !newLast.trim()) return;
    onCreateNew?.(newFirst.trim(), newLast.trim());
  };

  return (
    <div className="space-y-3">
      {!showCreate ? (
        <>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
            <input
              ref={inputRef}
              type="text"
              value={query}
              onChange={e => setQuery(e.target.value)}
              placeholder={placeholder}
              className="w-full pl-10 pr-4 py-3 border-2 border-gray-200 rounded-xl text-base focus:outline-none focus:border-sky-500 bg-white"
            />
          </div>

          {loading && (
            <div className="text-center text-sm text-gray-400 py-2">Recherche...</div>
          )}

          {results.length > 0 && (
            <div className="border-2 border-gray-100 rounded-xl overflow-hidden">
              {results.map(p => (
                <button
                  key={p.id}
                  onClick={() => onSelect(p)}
                  className="w-full text-left px-4 py-3 hover:bg-sky-50 active:bg-sky-100 border-b last:border-b-0 border-gray-100 flex items-center gap-3 transition-colors"
                >
                  <div className="w-9 h-9 bg-sky-100 rounded-full flex items-center justify-center text-sky-700 font-bold text-sm flex-shrink-0">
                    {p.first_name[0]}{p.last_name[0]}
                  </div>
                  <span className="font-semibold text-gray-800">{p.last_name} {p.first_name}</span>
                </button>
              ))}
            </div>
          )}

          {query.trim() && !loading && results.length === 0 && (
            <div className="text-center py-3 text-gray-500 text-sm">Aucun résultat pour "{query}"</div>
          )}

          {onCreateNew && (
            <button
              onClick={() => setShowCreate(true)}
              className="w-full flex items-center justify-center gap-2 py-3 border-2 border-dashed border-gray-300 rounded-xl text-gray-600 hover:border-sky-400 hover:text-sky-600 transition-colors text-sm font-medium"
            >
              <UserPlus className="w-4 h-4" />
              Créer un nouveau personnel
            </button>
          )}
        </>
      ) : (
        <div className="space-y-3">
          <p className="text-sm font-semibold text-gray-600 uppercase tracking-wide">Nouveau personnel</p>
          <input
            type="text"
            value={newLast}
            onChange={e => setNewLast(e.target.value.toUpperCase())}
            placeholder="NOM"
            className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl text-base focus:outline-none focus:border-sky-500 uppercase"
          />
          <input
            type="text"
            value={newFirst}
            onChange={e => setNewFirst(e.target.value.toUpperCase())}
            placeholder="PRÉNOM"
            className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl text-base focus:outline-none focus:border-sky-500 uppercase"
          />
          <div className="flex gap-2">
            <button
              onClick={() => setShowCreate(false)}
              className="flex-1 py-3 border-2 border-gray-200 rounded-xl font-semibold text-gray-600 hover:bg-gray-50"
            >
              Retour
            </button>
            <button
              onClick={handleCreate}
              disabled={!newFirst.trim() || !newLast.trim()}
              className="flex-1 py-3 bg-sky-600 text-white rounded-xl font-semibold disabled:opacity-40 hover:bg-sky-700 active:bg-sky-800"
            >
              Créer
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
