import React, { useState, useEffect, useCallback, useRef } from 'react';

// ─── Données et constantes ──────────────────────────────────────────────────

const BUS_DATA = {
  'B-101': { driver: 'Jean Dupont', route: 'Ligne Centre Ville', capacity: 40, passengers: 28 },
  'B-102': { driver: 'Marie Curie', route: 'Ligne Aéroport', capacity: 30, passengers: 15 },
  'B-103': { driver: 'Paul Martin', route: 'Ligne Gare du Nord', capacity: 40, passengers: 33 },
  'B-104': { driver: 'Sophie Bernard', route: 'Ligne Zone Industrielle', capacity: 35, passengers: 22 },
  'B-105': { driver: 'Lucas Petit', route: 'Ligne Université', capacity: 40, passengers: 18 },
};

const ROUTE_STOPS = [
  { id: 1, name: 'École J. Jaurès', pos: 0,    eta: -4 },
  { id: 2, name: 'Parc Central',   pos: 22,   eta: 3 },
  { id: 3, name: 'Place du Marché', pos: 45,  eta: 9 },
  { id: 4, name: 'Gare Nord',      pos: 68,   eta: 15 },
  { id: 5, name: 'Université',     pos: 100,  eta: 21 },
];

const HISTORY_EVENTS = [
  { time: '07:32', event: 'Départ depuis École J. Jaurès', type: 'info' },
  { time: '07:41', event: 'Passage à Parc Central — 5 montées', type: 'success' },
  { time: '07:49', event: 'Arrêt Place du Marché — 3 montées', type: 'success' },
  { time: '07:52', event: 'Ralentissement — trafic dense', type: 'warning' },
];

const eventColors = {
  info:    'bg-blue-100 text-blue-700',
  success: 'bg-emerald-100 text-emerald-700',
  warning: 'bg-amber-100 text-amber-700',
  danger:  'bg-rose-100 text-rose-700',
};

// ─── Hook simulation GPS ─────────────────────────────────────────────────────

const useGpsSimulation = (initialProgress = 30) => {
  const [progress, setProgress] = useState(initialProgress);
  const [speed, setSpeed] = useState(48);
  const [isPlaying, setIsPlaying] = useState(true);
  const intervalRef = useRef(null);

  useEffect(() => {
    if (isPlaying && progress < 100) {
      intervalRef.current = setInterval(() => {
        setProgress(p => {
          const delta = 0.12 + Math.random() * 0.18;
          return Math.min(p + delta, 100);
        });
        setSpeed(Math.floor(38 + Math.random() * 22));
      }, 150);
    } else {
      clearInterval(intervalRef.current);
      if (progress >= 100) setIsPlaying(false);
    }
    return () => clearInterval(intervalRef.current);
  }, [isPlaying, progress]);

  const toggle = useCallback(() => setIsPlaying(p => !p), []);
  const reset  = useCallback(() => { setProgress(0); setIsPlaying(true); }, []);

  return { progress, speed, isPlaying, toggle, reset };
};

// ─── Sous-composants ────────────────────────────────────────────────────────

const StatCard = ({ label, value, sub, highlight }) => (
  <div className={`rounded-xl p-4 text-center ${highlight ? 'bg-blue-600 text-white' : 'bg-white border border-slate-200'}`}>
    <div className={`text-xs mb-1 ${highlight ? 'text-blue-200' : 'text-slate-400'}`}>{label}</div>
    <div className={`text-xl font-bold tabular-nums ${highlight ? 'text-white' : 'text-slate-800'}`}>{value}</div>
    {sub && <div className={`text-xs mt-0.5 ${highlight ? 'text-blue-200' : 'text-slate-400'}`}>{sub}</div>}
  </div>
);

// Barre de trajet animée
const RouteLine = ({ progress, stops }) => {
  const trackW = 80;
  const busPos  = 10 + (progress / 100) * trackW;

  return (
    <div
      className="relative w-full rounded-xl overflow-hidden"
      style={{ height: 130, background: 'linear-gradient(135deg,#e8f0e8,#dce8dc)' }}
      role="img"
      aria-label={`Bus à ${Math.round(progress)}% du trajet`}
    >
      {/* Grille */}
      <svg width="100%" height="100%" className="absolute inset-0 opacity-20">
        {[20,40,60,80].map(x => <line key={x} x1={`${x}%`} y1="0" x2={`${x}%`} y2="100%" stroke="#6b7280" strokeWidth="0.5"/>)}
      </svg>

      {/* Ligne du trajet (fond) */}
      <div
        className="absolute top-1/2 rounded-full bg-slate-300"
        style={{ left: '10%', right: '10%', height: 6, transform: 'translateY(-50%)' }}
      />
      {/* Progression */}
      <div
        className="absolute top-1/2 rounded-full bg-blue-500 transition-all duration-300"
        style={{ left: '10%', width: `${(progress / 100) * trackW}%`, height: 6, transform: 'translateY(-50%)' }}
      />

      {/* Arrêts */}
      {stops.map(stop => {
        const left = 10 + (stop.pos / 100) * trackW;
        const passed = progress >= stop.pos;
        return (
          <div
            key={stop.id}
            className="absolute flex flex-col items-center"
            style={{ left: `${left}%`, top: '50%', transform: 'translate(-50%,-50%)' }}
          >
            <div className={`w-3.5 h-3.5 rounded-full border-2 border-white z-10 ${passed ? 'bg-blue-500' : 'bg-slate-300'}`} />
            <div className="absolute top-5 text-[10px] text-slate-600 whitespace-nowrap font-medium">{stop.name}</div>
          </div>
        );
      })}

      {/* Icône bus */}
      <div
        className="absolute z-20 flex items-center justify-center bg-blue-600 text-white rounded-lg shadow-lg text-sm font-bold transition-all duration-300"
        style={{ left: `${busPos}%`, top: '50%', width: 34, height: 34, transform: 'translate(-50%,-50%)' }}
      >
        🚌
      </div>
    </div>
  );
};

// ─── Composant principal ─────────────────────────────────────────────────────

/**
 * BusTracking — Suivi GPS en temps réel d'un bus scolaire.
 *
 * Props :
 *   busId  — identifiant du bus (défaut 'B-101')
 *   onBack — callback pour revenir en arrière
 */
const BusTracking = ({ busId = 'B-101', onBack }) => {
  const { progress, speed, isPlaying, toggle, reset } = useGpsSimulation(30);
  const [historyEvents, setHistoryEvents] = useState(HISTORY_EVENTS);
  const [selectedBusId, setSelectedBusId] = useState(busId);

  const busInfo = BUS_DATA[selectedBusId] || BUS_DATA['B-101'];

  // Prochain arrêt
  const nextStop = ROUTE_STOPS.find(s => s.pos > progress) || ROUTE_STOPS[ROUTE_STOPS.length - 1];
  const currentStop = [...ROUTE_STOPS].reverse().find(s => s.pos <= progress);
  const eta = nextStop ? Math.max(0, nextStop.eta - Math.floor(progress / 5)) : 0;

  // Simuler des événements de log
  useEffect(() => {
    if (!isPlaying) return;
    const id = setInterval(() => {
      const msgs = [
        { event: `Vitesse actuelle : ${speed} km/h`, type: 'info' },
        { event: 'Signal GPS nominal', type: 'success' },
      ];
      const e = msgs[Math.floor(Math.random() * msgs.length)];
      const now = new Date();
      const time = `${String(now.getHours()).padStart(2,'0')}:${String(now.getMinutes()).padStart(2,'0')}`;
      setHistoryEvents(prev => [{ time, ...e }, ...prev].slice(0, 10));
    }, 8000);
    return () => clearInterval(id);
  }, [isPlaying, speed]);

  const statusLabel = !isPlaying
    ? (progress >= 100 ? 'Arrivé' : 'En pause')
    : 'En mouvement';
  const statusColor = !isPlaying
    ? (progress >= 100 ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700')
    : 'bg-blue-100 text-blue-700';

  return (
    <div className="min-h-screen bg-slate-50 font-sans">

      {/* En-tête */}
      <div className="bg-white border-b border-slate-200 px-6 py-4 sticky top-0 z-20">
        <div className="max-w-screen-lg mx-auto flex items-center justify-between gap-4 flex-wrap">
          <div className="flex items-center gap-3">
            {onBack && (
              <button
                onClick={onBack}
                className="text-slate-500 hover:text-slate-800 text-sm font-medium flex items-center gap-1 transition-colors"
              >
                ← Retour
              </button>
            )}
            <div>
              <h1 className="text-base font-bold text-slate-800">Suivi en direct — {selectedBusId}</h1>
              <div className="text-xs text-slate-400">{busInfo.route} · {busInfo.driver}</div>
            </div>
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            {/* Sélecteur de bus */}
            <select
              value={selectedBusId}
              onChange={e => { setSelectedBusId(e.target.value); reset(); }}
              className="text-xs border border-slate-200 rounded-lg px-2.5 py-1.5 bg-slate-50 focus:outline-none focus:border-blue-400"
            >
              {Object.keys(BUS_DATA).map(id => <option key={id} value={id}>{id}</option>)}
            </select>
            <span className={`text-xs font-semibold px-3 py-1.5 rounded-full flex items-center gap-1.5 ${statusColor}`}>
              {isPlaying && <span className="w-1.5 h-1.5 rounded-full bg-blue-500 animate-pulse inline-block"></span>}
              {statusLabel}
            </span>
          </div>
        </div>
      </div>

      <div className="max-w-screen-lg mx-auto px-6 py-6 space-y-5">

        {/* KPIs principaux */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <StatCard label="Progression" value={`${Math.round(progress)}%`} highlight />
          <StatCard label="Vitesse" value={isPlaying ? `${speed} km/h` : '0 km/h'} sub="GPS live" />
          <StatCard label="Prochain arrêt" value={progress >= 100 ? 'Terminus' : nextStop?.name} sub={progress < 100 ? `dans ~${eta} min` : 'Arrivé'} />
          <StatCard label="Passagers" value={`${busInfo.passengers}/${busInfo.capacity}`} sub={`${Math.round((busInfo.passengers / busInfo.capacity) * 100)}% occupé`} />
        </div>

        {/* Carte / Ligne de trajet */}
        <div className="bg-white rounded-xl border border-slate-200 p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-semibold text-slate-700">Trajet en cours</h3>
            <span className="text-xs text-slate-400">{busInfo.route}</span>
          </div>
          <RouteLine progress={progress} stops={ROUTE_STOPS} />

          {/* Légende arrêts */}
          <div className="mt-6 grid grid-cols-2 sm:grid-cols-5 gap-2">
            {ROUTE_STOPS.map(stop => {
              const passed = progress >= stop.pos;
              const isCurrent = currentStop?.id === stop.id;
              return (
                <div
                  key={stop.id}
                  className={`rounded-lg p-2.5 text-center text-xs border transition-all ${
                    isCurrent ? 'border-blue-400 bg-blue-50' :
                    passed ? 'border-emerald-200 bg-emerald-50' :
                    'border-slate-100 bg-slate-50'
                  }`}
                >
                  <div className={`font-semibold mb-0.5 ${isCurrent ? 'text-blue-700' : passed ? 'text-emerald-600' : 'text-slate-500'}`}>
                    {stop.name}
                  </div>
                  <div className={`text-[10px] ${passed ? 'text-emerald-500' : 'text-slate-400'}`}>
                    {passed ? '✓ Passé' : `ETA +${Math.max(0, stop.eta - Math.floor(progress / 5))} min`}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Contrôles + Infos côte à côte */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

          {/* Contrôles */}
          <div className="bg-white rounded-xl border border-slate-200 p-5">
            <h3 className="text-sm font-semibold text-slate-700 mb-4">Contrôles simulation</h3>
            <div className="flex gap-3 flex-wrap">
              {progress < 100 ? (
                <button
                  onClick={toggle}
                  className={`flex-1 text-sm font-semibold py-3 rounded-xl transition-all active:scale-[0.98] ${
                    isPlaying
                      ? 'bg-rose-500 text-white hover:bg-rose-600'
                      : 'bg-emerald-500 text-white hover:bg-emerald-600'
                  }`}
                >
                  {isPlaying ? '⏸ Pause' : '▶ Reprendre'}
                </button>
              ) : (
                <button
                  onClick={reset}
                  className="flex-1 text-sm font-semibold py-3 rounded-xl bg-blue-600 text-white hover:bg-blue-700 transition-all"
                >
                  🔄 Nouveau trajet
                </button>
              )}
              <button
                onClick={reset}
                className="text-sm font-semibold py-3 px-4 rounded-xl bg-slate-100 text-slate-600 hover:bg-slate-200 transition-all"
              >
                Réinitialiser
              </button>
            </div>

            {/* Barre de progression globale */}
            <div className="mt-5">
              <div className="flex justify-between text-xs text-slate-400 mb-1.5">
                <span>0%</span>
                <span className="font-semibold text-slate-600">{Math.round(progress)}%</span>
                <span>100%</span>
              </div>
              <div className="bg-slate-100 rounded-full h-3 overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-blue-500 to-blue-600 transition-all duration-300"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>
          </div>

          {/* Infos chauffeur + notification */}
          <div className="bg-white rounded-xl border border-slate-200 p-5">
            <h3 className="text-sm font-semibold text-slate-700 mb-4">Informations</h3>
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center font-bold text-sm shrink-0">
                  {busInfo.driver.split(' ').map(n => n[0]).join('').slice(0,2)}
                </div>
                <div>
                  <div className="text-sm font-semibold text-slate-800">{busInfo.driver}</div>
                  <div className="text-xs text-slate-400">Chauffeur assigné</div>
                </div>
              </div>
              <div className="border-t border-slate-100 pt-3 grid grid-cols-2 gap-3">
                <div>
                  <div className="text-xs text-slate-400 mb-0.5">Ligne</div>
                  <div className="text-sm font-medium text-slate-700">{busInfo.route}</div>
                </div>
                <div>
                  <div className="text-xs text-slate-400 mb-0.5">Capacité</div>
                  <div className="text-sm font-medium text-slate-700">{busInfo.capacity} places</div>
                </div>
              </div>
              {/* Alerte retard fictive */}
              {progress > 45 && progress < 70 && isPlaying && (
                <div className="flex items-start gap-2 bg-amber-50 border border-amber-200 rounded-xl px-3 py-2.5">
                  <span className="text-amber-500 text-sm mt-0.5">⚠</span>
                  <div>
                    <div className="text-xs font-semibold text-amber-800">Trafic signalé</div>
                    <div className="text-xs text-amber-700">Retard estimé : +3 min — Av. Kléber</div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Journal des événements */}
        <div className="bg-white rounded-xl border border-slate-200 p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-semibold text-slate-700">Journal du trajet</h3>
            <span className="text-xs text-slate-400">{historyEvents.length} événements</span>
          </div>
          <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
            {historyEvents.map((ev, i) => (
              <div key={i} className="flex items-start gap-3">
                <span className="text-xs text-slate-400 tabular-nums mt-0.5 shrink-0 w-10">{ev.time}</span>
                <span className={`text-xs font-medium px-2 py-0.5 rounded shrink-0 ${eventColors[ev.type] || eventColors.info}`}>
                  {ev.type === 'success' ? '✓' : ev.type === 'warning' ? '⚠' : 'ℹ'}
                </span>
                <span className="text-xs text-slate-600">{ev.event}</span>
              </div>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
};

export default BusTracking;