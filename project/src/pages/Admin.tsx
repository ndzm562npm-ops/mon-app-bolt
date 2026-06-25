import { useEffect, useState } from 'react';
import { Lock, Plus, Edit, Trash2, Save, X, AlertTriangle, RefreshCw, Search } from 'lucide-react';
import { fetchParachutes, createParachute, updateParachute, deleteParachute } from '../lib/api';
import type { Parachute, ParachuteStatus, ParachuteCategory } from '../lib/types';
import type { Page } from '../App';
import BackButton from '../components/BackButton';
import StatusBadge from '../components/StatusBadge';
import Modal from '../components/Modal';

const PIN = '1234';

interface Props {
  navigate: (page: Page, params?: Record<string, string>) => void;
}

const STATUSES: ParachuteStatus[] = ['Available', 'Checked Out', 'Maintenance', 'Reserve Repack'];
const CATEGORIES: ParachuteCategory[] = ['BOI', 'TANDEM', 'PRECISION'];

type EditForm = {
  number: string;
  category: ParachuteCategory;
  container: string;
  main_canopy: string;
  reserve_canopy: string;
  status: ParachuteStatus;
  jump_count: number;
  reserve_packed_date: string;
};

const EMPTY_FORM: EditForm = {
  number: '',
  category: 'BOI',
  container: '',
  main_canopy: '',
  reserve_canopy: '',
  status: 'Available',
  jump_count: 0,
  reserve_packed_date: '',
};

export default function Admin({ navigate }: Props) {
  const [unlocked, setUnlocked] = useState(false);
  const [pin, setPin] = useState('');
  const [pinError, setPinError] = useState(false);

  const [parachutes, setParachutes] = useState<Parachute[]>([]);
  const [loading, setLoading] = useState(false);
  const [editTarget, setEditTarget] = useState<Parachute | null>(null);
  const [editForm, setEditForm] = useState<EditForm>(EMPTY_FORM);
  const [showForm, setShowForm] = useState(false);
  const [isNew, setIsNew] = useState(false);
  const [saving, setSaving] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState<Parachute | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [filterStatus, setFilterStatus] = useState<ParachuteStatus | 'ALL'>('ALL');
  const [searchQuery, setSearchQuery] = useState('');

  const load = async () => {
    setLoading(true);
    try {
      setParachutes(await fetchParachutes());
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (unlocked) load();
  }, [unlocked]);

  const tryUnlock = () => {
    if (pin === PIN) {
      setUnlocked(true);
      setPinError(false);
    } else {
      setPinError(true);
      setPin('');
    }
  };

  const openEdit = (p: Parachute) => {
    setEditTarget(p);
    setEditForm({
      number: p.number,
      category: p.category,
      container: p.container,
      main_canopy: p.main_canopy,
      reserve_canopy: p.reserve_canopy,
      status: p.status,
      jump_count: p.jump_count,
      reserve_packed_date: p.reserve_packed_date || '',
    });
    setIsNew(false);
    setShowForm(true);
  };

  const openNew = () => {
    setEditTarget(null);
    setEditForm(EMPTY_FORM);
    setIsNew(true);
    setShowForm(true);
  };

  const handleSave = async () => {
    if (!editForm.number.trim() || !editForm.container.trim() || !editForm.main_canopy.trim()) return;
    setSaving(true);
    setError(null);
    try {
      const data = {
        ...editForm,
        reserve_packed_date: editForm.reserve_packed_date || null,
      };
      if (isNew) {
        await createParachute(data as any);
      } else if (editTarget) {
        await updateParachute(editTarget.id, data as any);
      }
      setShowForm(false);
      await load();
    } catch (e: any) {
      setError(e.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (p: Parachute) => {
    try {
      await deleteParachute(p.id);
      setDeleteConfirm(null);
      await load();
    } catch (e: any) {
      setError(e.message);
    }
  };

  const filtered = parachutes.filter(p => {
    const matchStatus = filterStatus === 'ALL' || p.status === filterStatus;
    const q = searchQuery.trim().toUpperCase();
    const matchSearch = !q || p.number.toUpperCase().includes(q) || p.main_canopy.toUpperCase().includes(q) || p.container.toUpperCase().includes(q);
    return matchStatus && matchSearch;
  });

  if (!unlocked) {
    return (
      <div className="min-h-screen bg-gray-50 px-4 pt-8">
        <div className="max-w-lg mx-auto">
          <BackButton onClick={() => navigate('dashboard')} />
          <div className="flex flex-col items-center pt-12">
            <div className="w-16 h-16 bg-slate-100 rounded-2xl flex items-center justify-center mb-4">
              <Lock className="w-8 h-8 text-slate-600" />
            </div>
            <h1 className="text-2xl font-black text-gray-900 mb-1">Panneau Admin</h1>
            <p className="text-gray-500 text-sm mb-8">Entrez le code PIN pour continuer</p>
            <div className="w-full max-w-xs space-y-3">
              <input
                type="password"
                value={pin}
                onChange={e => setPin(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && tryUnlock()}
                placeholder="Code PIN"
                maxLength={4}
                className={`w-full text-center text-2xl tracking-widest py-4 border-2 rounded-2xl focus:outline-none font-bold ${pinError ? 'border-red-400 bg-red-50' : 'border-gray-200 focus:border-sky-500'}`}
              />
              {pinError && <p className="text-center text-sm text-red-500 font-medium">Code incorrect</p>}
              <PinPad value={pin} onChange={setPin} onConfirm={tryUnlock} />
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 px-4 pt-8 pb-24">
      <div className="max-w-lg mx-auto">
        <BackButton onClick={() => navigate('dashboard')} />
        <div className="flex items-center justify-between mb-4">
          <div>
            <h1 className="text-2xl font-black text-gray-900">Panneau Admin</h1>
            <p className="text-sm text-gray-500">{parachutes.length} parachutes au total</p>
          </div>
          <div className="flex gap-2">
            <button onClick={load} className="w-10 h-10 bg-white border border-gray-200 rounded-xl flex items-center justify-center hover:bg-gray-50">
              <RefreshCw className={`w-4 h-4 text-gray-600 ${loading ? 'animate-spin' : ''}`} />
            </button>
            <button
              onClick={openNew}
              className="flex items-center gap-2 bg-sky-600 text-white px-4 py-2.5 rounded-xl font-semibold text-sm hover:bg-sky-700 active:bg-sky-800"
            >
              <Plus className="w-4 h-4" />
              Nouveau
            </button>
          </div>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 rounded-xl p-3 mb-4 text-sm text-red-700 flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 flex-shrink-0" />
            {error}
            <button onClick={() => setError(null)} className="ml-auto"><X className="w-4 h-4" /></button>
          </div>
        )}

        {/* Search */}
        <div className="relative mb-3">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
          <input
            type="text"
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            placeholder="Rechercher un parachute..."
            className="w-full pl-9 pr-4 py-3 border-2 border-gray-200 rounded-xl text-sm focus:outline-none focus:border-sky-500 bg-white"
          />
          {searchQuery && (
            <button onClick={() => setSearchQuery('')} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Status filter */}
        <div className="flex gap-2 overflow-x-auto pb-2 mb-4 scrollbar-hide">
          {(['ALL', ...STATUSES] as (ParachuteStatus | 'ALL')[]).map(s => (
            <button
              key={s}
              onClick={() => setFilterStatus(s)}
              className={`flex-shrink-0 text-xs font-semibold px-3 py-1.5 rounded-full border transition-colors ${
                filterStatus === s ? 'bg-slate-800 text-white border-slate-800' : 'bg-white text-gray-600 border-gray-200 hover:border-gray-400'
              }`}
            >
              {s === 'ALL' ? 'Tous' : s === 'Checked Out' ? 'Sortis' : s === 'Available' ? 'Disponibles' : s === 'Maintenance' ? 'Maintenance' : s === 'Reserve Repack' ? 'Repack' : s}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="space-y-2">
            {[1,2,3].map(i => <div key={i} className="h-16 bg-white rounded-xl animate-pulse" />)}
          </div>
        ) : (
          <div className="space-y-2">
            {filtered.map(p => (
              <div key={p.id} className="bg-white border border-gray-100 rounded-xl px-4 py-3 flex items-center gap-3 shadow-sm">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-bold text-gray-900 text-sm">{p.number}</span>
                    <StatusBadge status={p.status} size="sm" />
                  </div>
                  <div className="text-xs text-gray-400 mt-0.5 truncate">{p.main_canopy} · {p.reserve_canopy}</div>
                  <div className="text-xs text-gray-400">Sauts: {p.jump_count} · Réserve: {p.reserve_packed_date || '—'}</div>
                </div>
                <div className="flex gap-1.5 flex-shrink-0">
                  <button
                    onClick={() => openEdit(p)}
                    className="w-9 h-9 bg-sky-50 text-sky-600 rounded-xl flex items-center justify-center hover:bg-sky-100"
                  >
                    <Edit className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => setDeleteConfirm(p)}
                    className="w-9 h-9 bg-red-50 text-red-600 rounded-xl flex items-center justify-center hover:bg-red-100"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Edit/Create Modal */}
      {showForm && (
        <Modal title={isNew ? 'Nouveau parachute' : `Modifier ${editTarget?.number}`} onClose={() => setShowForm(false)}>
          <div className="space-y-3 max-h-[70vh] overflow-y-auto">
            <FormField label="Numéro" value={editForm.number} onChange={v => setEditForm(f => ({ ...f, number: v }))} placeholder="ex: BOI 14" />
            <div>
              <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide block mb-1">Catégorie</label>
              <div className="grid grid-cols-3 gap-2">
                {CATEGORIES.map(c => (
                  <button key={c} onClick={() => setEditForm(f => ({ ...f, category: c }))}
                    className={`py-2.5 rounded-xl text-sm font-semibold border-2 transition-colors ${editForm.category === c ? 'bg-sky-500 text-white border-sky-500' : 'border-gray-200 text-gray-600'}`}>
                    {c}
                  </button>
                ))}
              </div>
            </div>
            <FormField label="Container" value={editForm.container} onChange={v => setEditForm(f => ({ ...f, container: v }))} placeholder="ex: JAVELIN" />
            <FormField label="Voilure principale" value={editForm.main_canopy} onChange={v => setEditForm(f => ({ ...f, main_canopy: v }))} placeholder="ex: NAVIGATOR 230" />
            <FormField label="Voilure réserve" value={editForm.reserve_canopy} onChange={v => setEditForm(f => ({ ...f, reserve_canopy: v }))} placeholder="ex: OPTIMUM 220" />
            <div>
              <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide block mb-1">Statut</label>
              <select
                value={editForm.status}
                onChange={e => setEditForm(f => ({ ...f, status: e.target.value as ParachuteStatus }))}
                className="w-full border-2 border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-sky-500"
              >
                {STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
            <div>
              <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide block mb-1">Nombre de sauts</label>
              <input
                type="number"
                value={editForm.jump_count}
                onChange={e => setEditForm(f => ({ ...f, jump_count: parseInt(e.target.value) || 0 }))}
                min={0}
                className="w-full border-2 border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-sky-500"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide block mb-1">Date de repack réserve</label>
              <input
                type="date"
                value={editForm.reserve_packed_date}
                onChange={e => setEditForm(f => ({ ...f, reserve_packed_date: e.target.value }))}
                className="w-full border-2 border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-sky-500"
              />
            </div>
            <button
              onClick={handleSave}
              disabled={saving || !editForm.number.trim()}
              className="w-full py-4 bg-sky-600 text-white rounded-2xl font-bold text-base disabled:opacity-40 hover:bg-sky-700 flex items-center justify-center gap-2 mt-2"
            >
              <Save className="w-5 h-5" />
              {saving ? 'Enregistrement...' : 'Enregistrer'}
            </button>
          </div>
        </Modal>
      )}

      {/* Delete Confirm */}
      {deleteConfirm && (
        <Modal title="Supprimer le parachute" onClose={() => setDeleteConfirm(null)}>
          <div className="space-y-4">
            <div className="flex items-center gap-3 bg-red-50 border border-red-200 rounded-xl p-3">
              <AlertTriangle className="w-5 h-5 text-red-500 flex-shrink-0" />
              <p className="text-sm text-red-700">
                Supprimer <strong>{deleteConfirm.number}</strong> ? Cette action est irréversible.
              </p>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <button onClick={() => setDeleteConfirm(null)} className="py-3 border-2 border-gray-200 rounded-xl font-semibold text-gray-600">Annuler</button>
              <button onClick={() => handleDelete(deleteConfirm)} className="py-3 bg-red-500 text-white rounded-xl font-semibold hover:bg-red-600">Supprimer</button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}

function FormField({ label, value, onChange, placeholder }: { label: string; value: string; onChange: (v: string) => void; placeholder?: string }) {
  return (
    <div>
      <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide block mb-1">{label}</label>
      <input
        type="text"
        value={value}
        onChange={e => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full border-2 border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-sky-500"
      />
    </div>
  );
}

function PinPad({ value, onChange, onConfirm }: { value: string; onChange: (v: string) => void; onConfirm: () => void }) {
  const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '', '0', '⌫'];
  return (
    <div className="grid grid-cols-3 gap-3">
      {keys.map((k, i) => {
        if (!k) return <div key={i} />;
        if (k === '⌫') {
          return (
            <button
              key={i}
              onClick={() => onChange(value.slice(0, -1))}
              className="h-14 bg-gray-100 rounded-2xl flex items-center justify-center text-xl font-bold text-gray-600 hover:bg-gray-200 active:bg-gray-300"
            >
              {k}
            </button>
          );
        }
        return (
          <button
            key={i}
            onClick={() => {
              const next = (value + k).slice(0, 4);
              onChange(next);
              if (next.length === 4) setTimeout(() => onConfirm(), 100);
            }}
            className="h-14 bg-white border-2 border-gray-200 rounded-2xl flex items-center justify-center text-xl font-bold text-gray-800 hover:bg-sky-50 hover:border-sky-300 active:bg-sky-100"
          >
            {k}
          </button>
        );
      })}
    </div>
  );
}
