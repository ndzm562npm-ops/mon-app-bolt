import { useEffect, useState } from 'react';
import { LogIn, LogOut, AlertTriangle, CheckCircle, Clock, Hash, Package, Shield, ChevronDown } from 'lucide-react';
import { fetchParachuteById, fetchMovementsByParachute, checkoutParachute, checkinParachute, findOrCreatePersonnel } from '../lib/api';
import type { Parachute, Movement, Personnel } from '../lib/types';
import { getWeeksOfYear } from '../lib/types';
import type { Page } from '../App';
import BackButton from '../components/BackButton';
import StatusBadge from '../components/StatusBadge';
import Modal from '../components/Modal';
import PersonSearch from '../components/PersonSearch';

interface Props {
  navigate: (page: Page, params?: Record<string, string>) => void;
  params: Record<string, string>;
}

function formatDateTime(ts: string | null) {
  if (!ts) return '—';
  const d = new Date(ts);
  return d.toLocaleString('fr-FR', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' });
}

function formatDate(ds: string | null) {
  if (!ds) return '—';
  const [y, m, d] = ds.split('-');
  return `${d}/${m}/${y}`;
}

/** Retourne la semaine ISO courante */
function currentISOWeek(): { week: number; year: number } {
  const now = new Date();
  const tmp = new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()));
  tmp.setUTCDate(tmp.getUTCDate() + 4 - (tmp.getUTCDay() || 7));
  const yearStart = new Date(Date.UTC(tmp.getUTCFullYear(), 0, 1));
  const week = Math.ceil((((tmp.getTime() - yearStart.getTime()) / 86400000) + 1) / 7);
  return { week, year: tmp.getUTCFullYear() };
}

export default function ParachuteDetail({ navigate, params }: Props) {
  const [parachute, setParachute] = useState<Parachute | null>(null);
  const [movements, setMovements] = useState<Movement[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCheckout, setShowCheckout] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  // Checkout wizard state
  const [checkoutStep, setCheckoutStep] = useState<'person' | 'details'>('person');
  const [selectedPerson, setSelectedPerson] = useState<Personnel | null>(null);
  const [pendingFirst, setPendingFirst] = useState('');
  const [pendingLast, setPendingLast] = useState('');

  const nowWeek = currentISOWeek();
  const currentYear = nowWeek.year;
  const weeks = getWeeksOfYear(currentYear);

  const [selectedWeek, setSelectedWeek] = useState<number>(nowWeek.week);
  const [sessionType, setSessionType] = useState('');

  const load = async () => {
    if (!params.id) return;
    setLoading(true);
    try {
      const [p, m] = await Promise.all([
        fetchParachuteById(params.id),
        fetchMovementsByParachute(params.id, 5),
      ]);
      setParachute(p);
      setMovements(m);
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, [params.id]);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3500);
  };

  const openCheckout = () => {
    setCheckoutStep('person');
    setSelectedPerson(null);
    setPendingFirst('');
    setPendingLast('');
    setSelectedWeek(nowWeek.week);
    setSessionType('');
    setShowCheckout(true);
  };

  const handlePersonSelected = (p: Personnel) => {
    setSelectedPerson(p);
    setPendingFirst(p.first_name);
    setPendingLast(p.last_name);
    setCheckoutStep('details');
  };

  const handlePersonCreated = (firstName: string, lastName: string) => {
    setPendingFirst(firstName);
    setPendingLast(lastName);
    setSelectedPerson(null);
    setCheckoutStep('details');
  };

  const handleConfirmCheckout = async () => {
    if (!parachute || (!pendingFirst && !pendingLast)) return;
    setProcessing(true);
    setShowCheckout(false);
    try {
      const person = await findOrCreatePersonnel(pendingFirst, pendingLast);
      await checkoutParachute(parachute.id, person.id, selectedWeek, currentYear, sessionType || undefined);
      showToast(`Perçu par ${person.last_name} ${person.first_name}`);
      await load();
    } catch (e: any) {
      setError(e.message);
    } finally {
      setProcessing(false);
    }
  };

  const handleCheckin = async () => {
    if (!parachute) return;
    setProcessing(true);
    try {
      await checkinParachute(parachute.id);
      showToast('Parachute réintégré — Disponible');
      await load();
    } catch (e: any) {
      setError(e.message);
    } finally {
      setProcessing(false);
    }
  };

  const now = new Date();
  const reserveValid = parachute?.reserve_valid_until ? new Date(parachute.reserve_valid_until) > now : null;
  const daysUntilExpiry = parachute?.reserve_valid_until
    ? Math.ceil((new Date(parachute.reserve_valid_until).getTime() - now.getTime()) / (1000 * 60 * 60 * 24))
    : null;

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 px-4 pt-8">
        <div className="max-w-lg mx-auto">
          <div className="h-5 w-20 bg-gray-200 rounded mb-6 animate-pulse" />
          <div className="h-40 bg-white rounded-2xl animate-pulse mb-4" />
          <div className="h-24 bg-white rounded-2xl animate-pulse" />
        </div>
      </div>
    );
  }

  if (!parachute) {
    return (
      <div className="min-h-screen bg-gray-50 px-4 pt-8">
        <div className="max-w-lg mx-auto">
          <BackButton onClick={() => navigate('dashboard')} />
          <div className="text-center py-16 text-gray-400">Parachute non trouvé</div>
        </div>
      </div>
    );
  }

  const reserveExpired = parachute.reserve_valid_until ? new Date(parachute.reserve_valid_until) < now : false;
  const canCheckout = parachute.status === 'Available' && !reserveExpired;
  const canCheckin = parachute.status === 'Checked Out';

  return (
    <div className="min-h-screen bg-gray-50 pb-24">
      {/* Toast */}
      {toast && (
        <div className="fixed top-4 left-1/2 -translate-x-1/2 z-50 bg-gray-900 text-white px-5 py-3 rounded-2xl shadow-lg text-sm font-medium flex items-center gap-2 animate-fade-in">
          <CheckCircle className="w-4 h-4 text-emerald-400" />
          {toast}
        </div>
      )}

      <div className="px-4 pt-8">
        <div className="max-w-lg mx-auto">
          <BackButton onClick={() => navigate('dashboard')} />

          {/* Header Card */}
          <div className="bg-gradient-to-br from-slate-800 to-slate-900 rounded-2xl p-5 text-white mb-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs text-slate-400 font-medium tracking-widest uppercase mb-1">{parachute.category}</p>
                <h1 className="text-3xl font-black">{parachute.number}</h1>
              </div>
              <StatusBadge status={parachute.status} size="md" />
            </div>

            {parachute.status === 'Checked Out' && parachute.personnel && (
              <div className="mt-4 bg-orange-500/20 border border-orange-500/30 rounded-xl px-3 py-2.5 flex items-center gap-3">
                <div className="w-9 h-9 bg-orange-500 rounded-full flex items-center justify-center font-bold text-sm flex-shrink-0">
                  {(parachute.personnel as any).first_name[0]}{(parachute.personnel as any).last_name[0]}
                </div>
                <div>
                  <div className="font-bold text-orange-100">
                    {(parachute.personnel as any).last_name} {(parachute.personnel as any).first_name}
                  </div>
                  <div className="text-xs text-orange-300 flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    Perçu le {formatDateTime(parachute.checkout_time)}
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Reserve expired warning */}
          {reserveExpired && parachute.status === 'Available' && (
            <div className="bg-red-50 border border-red-300 rounded-2xl px-4 py-3 mb-4 flex items-center gap-3">
              <AlertTriangle className="w-5 h-5 text-red-500 flex-shrink-0" />
              <div>
                <div className="text-sm font-bold text-red-700">Réserve expirée — Perception bloquée</div>
                <div className="text-xs text-red-500 mt-0.5">Ce parachute nécessite un repack avant utilisation</div>
              </div>
            </div>
          )}

          {/* Action Buttons */}
          <div className="grid grid-cols-2 gap-3 mb-4">
            <button
              onClick={openCheckout}
              disabled={!canCheckout || processing}
              className="flex items-center justify-center gap-2 py-4 bg-emerald-500 text-white rounded-2xl font-bold text-base disabled:opacity-40 disabled:cursor-not-allowed hover:bg-emerald-600 active:bg-emerald-700 transition-colors shadow-sm"
            >
              <LogOut className="w-5 h-5" />
              PERCEVOIR
            </button>
            <button
              onClick={handleCheckin}
              disabled={!canCheckin || processing}
              className="flex items-center justify-center gap-2 py-4 bg-orange-500 text-white rounded-2xl font-bold text-base disabled:opacity-40 disabled:cursor-not-allowed hover:bg-orange-600 active:bg-orange-700 transition-colors shadow-sm"
            >
              <LogIn className="w-5 h-5" />
              RÉINTÉGRER
            </button>
          </div>

          {error && (
            <div className="bg-red-50 border border-red-200 rounded-xl p-3 mb-4 text-sm text-red-700 flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 flex-shrink-0" />
              {error}
            </div>
          )}

          {/* Details */}
          <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden mb-4">
            <div className="px-4 py-3 bg-gray-50 border-b border-gray-100">
              <h2 className="text-sm font-bold text-gray-600 uppercase tracking-wide">Équipement</h2>
            </div>
            <DetailRow icon={<Package className="w-4 h-4" />} label="Container" value={parachute.container} />
            <DetailRow icon={<Package className="w-4 h-4 text-sky-500" />} label="Voilure principale" value={parachute.main_canopy} />
            <DetailRow icon={<Package className="w-4 h-4 text-emerald-500" />} label="Voilure de réserve" value={parachute.reserve_canopy} />
            <DetailRow icon={<Hash className="w-4 h-4" />} label="Nombre de sauts" value={String(parachute.jump_count)} />
          </div>

          {/* Reserve Validity */}
          <div className={`rounded-2xl border overflow-hidden mb-4 ${reserveValid === false ? 'border-red-200' : reserveValid && daysUntilExpiry !== null && daysUntilExpiry < 60 ? 'border-yellow-200' : 'border-gray-100'}`}>
            <div className={`px-4 py-3 border-b flex items-center gap-2 ${reserveValid === false ? 'bg-red-50 border-red-200' : reserveValid && daysUntilExpiry !== null && daysUntilExpiry < 60 ? 'bg-yellow-50 border-yellow-200' : 'bg-gray-50 border-gray-100'}`}>
              <Shield className={`w-4 h-4 ${reserveValid === false ? 'text-red-500' : reserveValid === true ? 'text-emerald-500' : 'text-gray-400'}`} />
              <h2 className="text-sm font-bold text-gray-600 uppercase tracking-wide">Réserve</h2>
              {reserveValid === false && (
                <span className="ml-auto text-xs font-bold text-red-600 bg-red-100 px-2 py-0.5 rounded-full">EXPIRÉE</span>
              )}
              {reserveValid === true && (
                <span className="ml-auto text-xs font-bold text-emerald-600 bg-emerald-100 px-2 py-0.5 rounded-full">VALIDE</span>
              )}
            </div>
            <div className="bg-white">
              <DetailRow icon={null} label="Date de repack" value={formatDate(parachute.reserve_packed_date)} />
              <DetailRow
                icon={null}
                label="Valide jusqu'au"
                value={formatDate(parachute.reserve_valid_until)}
                valueClass={reserveValid === false ? 'text-red-600 font-bold' : reserveValid && daysUntilExpiry !== null && daysUntilExpiry < 60 ? 'text-yellow-600 font-semibold' : undefined}
                sub={daysUntilExpiry !== null ? (daysUntilExpiry > 0 ? `J-${daysUntilExpiry}` : `Expirée depuis ${Math.abs(daysUntilExpiry)} jours`) : undefined}
              />
            </div>
          </div>

          {/* Movement History */}
          <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden mb-4">
            <div className="px-4 py-3 bg-gray-50 border-b border-gray-100 flex items-center justify-between">
              <h2 className="text-sm font-bold text-gray-600 uppercase tracking-wide">Derniers mouvements</h2>
              <button
                onClick={() => navigate('history', { parachuteId: parachute.id })}
                className="text-xs text-sky-600 font-semibold"
              >
                Voir tout
              </button>
            </div>
            {movements.length === 0 ? (
              <div className="px-4 py-6 text-center text-gray-400 text-sm">Aucun mouvement</div>
            ) : (
              movements.map((m, i) => (
                <div key={m.id} className={`px-4 py-3 ${i < movements.length - 1 ? 'border-b border-gray-50' : ''}`}>
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center text-xs font-bold text-gray-600 flex-shrink-0">
                      {(m.personnel as any)?.first_name?.[0]}{(m.personnel as any)?.last_name?.[0]}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="font-semibold text-gray-800 text-sm">
                        {(m.personnel as any)?.last_name} {(m.personnel as any)?.first_name}
                      </div>
                      <div className="text-xs text-gray-400">
                        {formatDateTime(m.checkout_time)}
                        {m.checkin_time && ` → ${formatDateTime(m.checkin_time)}`}
                      </div>
                      {(m.week_number || m.session_type) && (
                        <div className="flex items-center gap-2 mt-0.5 flex-wrap">
                          {m.week_number && (
                            <span className="text-xs bg-sky-50 text-sky-700 font-medium px-1.5 py-0.5 rounded">S{String(m.week_number).padStart(2,'0')}</span>
                          )}
                          {m.session_type && (
                            <span className="text-xs bg-slate-50 text-slate-600 font-medium px-1.5 py-0.5 rounded truncate max-w-[160px]">{m.session_type}</span>
                          )}
                        </div>
                      )}
                    </div>
                    {m.checkin_time ? (
                      <span className="text-xs bg-emerald-100 text-emerald-700 font-semibold px-2 py-0.5 rounded-full">Rendu</span>
                    ) : (
                      <span className="text-xs bg-orange-100 text-orange-700 font-semibold px-2 py-0.5 rounded-full">En cours</span>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Checkout Modal — step 1: person */}
      {showCheckout && checkoutStep === 'person' && (
        <Modal title="Perception — Bénéficiaire" onClose={() => setShowCheckout(false)}>
          <PersonSearch
            onSelect={handlePersonSelected}
            onCreateNew={handlePersonCreated}
            placeholder="Rechercher un parachutiste..."
          />
        </Modal>
      )}

      {/* Checkout Modal — step 2: week + session */}
      {showCheckout && checkoutStep === 'details' && (
        <Modal
          title="Perception — Détails"
          onClose={() => setShowCheckout(false)}
        >
          <div className="space-y-4">
            {/* Recap person */}
            <div className="flex items-center gap-3 bg-emerald-50 border border-emerald-200 rounded-xl px-3 py-2.5">
              <div className="w-9 h-9 bg-emerald-500 rounded-full flex items-center justify-center font-bold text-white text-sm flex-shrink-0">
                {pendingFirst[0]}{pendingLast[0]}
              </div>
              <div>
                <div className="text-xs text-emerald-600 font-medium">Bénéficiaire</div>
                <div className="font-bold text-emerald-900">{pendingLast} {pendingFirst}</div>
              </div>
              <button
                onClick={() => setCheckoutStep('person')}
                className="ml-auto text-xs text-emerald-600 font-semibold underline"
              >
                Changer
              </button>
            </div>

            {/* Week selector */}
            <div>
              <label className="text-xs font-bold text-gray-500 uppercase tracking-wide block mb-1.5">
                Semaine
              </label>
              <div className="relative">
                <select
                  value={selectedWeek}
                  onChange={e => setSelectedWeek(Number(e.target.value))}
                  className="w-full appearance-none border-2 border-gray-200 rounded-xl px-4 py-3 text-sm font-semibold text-gray-800 focus:outline-none focus:border-sky-500 bg-white pr-10"
                >
                  {weeks.map(w => (
                    <option key={w.week} value={w.week}>
                      {w.label}{w.week === nowWeek.week ? ' ← cette semaine' : ''}
                    </option>
                  ))}
                </select>
                <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
              </div>
            </div>

            {/* Session type */}
            <div>
              <label className="text-xs font-bold text-gray-500 uppercase tracking-wide block mb-1.5">
                Type de séance <span className="text-gray-400 font-normal normal-case">(optionnel)</span>
              </label>
              <input
                type="text"
                value={sessionType}
                onChange={e => setSessionType(e.target.value)}
                placeholder="ex: Paraclub Esclaverie, Mimizan..."
                className="w-full border-2 border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-sky-500 bg-white"
              />
              {/* Quick-pick shortcuts */}
              <div className="flex flex-wrap gap-2 mt-2">
                {['Paraclub Esclaverie', 'Paraclub Mimizan', 'Instruction', 'Compétition'].map(s => (
                  <button
                    key={s}
                    onClick={() => setSessionType(s)}
                    className={`text-xs px-2.5 py-1 rounded-full border font-medium transition-colors ${sessionType === s ? 'bg-sky-500 text-white border-sky-500' : 'bg-white text-gray-600 border-gray-200 hover:border-sky-300'}`}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>

            <button
              onClick={handleConfirmCheckout}
              className="w-full py-4 bg-emerald-500 text-white rounded-2xl font-bold text-base hover:bg-emerald-600 active:bg-emerald-700 transition-colors flex items-center justify-center gap-2 mt-2"
            >
              <LogOut className="w-5 h-5" />
              Confirmer la perception
            </button>
          </div>
        </Modal>
      )}
    </div>
  );
}

interface DetailRowProps {
  icon: React.ReactNode;
  label: string;
  value: string;
  valueClass?: string;
  sub?: string;
}

function DetailRow({ icon, label, value, valueClass, sub }: DetailRowProps) {
  return (
    <div className="px-4 py-3 flex items-center gap-3 border-b last:border-b-0 border-gray-50">
      {icon ? (
        <div className="w-7 h-7 bg-gray-50 rounded-lg flex items-center justify-center text-gray-400 flex-shrink-0">{icon}</div>
      ) : (
        <div className="w-7 flex-shrink-0" />
      )}
      <span className="text-sm text-gray-500 flex-shrink-0 w-36">{label}</span>
      <div className="ml-auto text-right">
        <span className={`text-sm font-semibold text-gray-800 ${valueClass || ''}`}>{value}</span>
        {sub && <div className="text-xs text-gray-400 mt-0.5">{sub}</div>}
      </div>
    </div>
  );
}
