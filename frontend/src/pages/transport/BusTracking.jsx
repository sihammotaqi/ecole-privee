import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Card, Button, Badge, Select } from '../../components/ui';
import { 
  ArrowLeftIcon,
  PlayIcon,
  PauseIcon,
  ArrowPathIcon,
  ExclamationTriangleIcon,
  CheckCircleIcon,
  InformationCircleIcon
} from '@heroicons/react/24/outline';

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

const eventStyles = {
  info:    { bg: 'bg-indigo-100 dark:bg-indigo-900/30', text: 'text-indigo-700 dark:text-indigo-400', icon: InformationCircleIcon },
  success: { bg: 'bg-emerald-100 dark:bg-emerald-900/30', text: 'text-emerald-700 dark:text-emerald-400', icon: CheckCircleIcon },
  warning: { bg: 'bg-amber-100 dark:bg-amber-900/30', text: 'text-amber-700 dark:text-amber-400', icon: ExclamationTriangleIcon },
  danger:  { bg: 'bg-rose-100 dark:bg-rose-900/30', text: 'text-rose-700 dark:text-rose-400', icon: ExclamationTriangleIcon },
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
  <Card className={`flex flex-col items-center justify-center text-center p-4 ${highlight ? 'bg-indigo-600 dark:bg-indigo-700 border-indigo-600 dark:border-indigo-700' : ''}`}>
    <div className={`text-xs font-bold mb-1 ${highlight ? 'text-indigo-200' : 'text-gray-500 dark:text-gray-400'}`}>{label}</div>
    <div className={`text-2xl font-black tabular-nums ${highlight ? 'text-white' : 'text-gray-900 dark:text-white'}`}>{value}</div>
    {sub && <div className={`text-xs font-bold mt-1 ${highlight ? 'text-indigo-200' : 'text-gray-400 dark:text-gray-500'}`}>{sub}</div>}
  </Card>
);

// Barre de trajet animée
const RouteLine = ({ progress, stops }) => {
  const trackW = 80;
  const busPos  = 10 + (progress / 100) * trackW;

  return (
    <div
      className="relative w-full rounded-xl overflow-hidden min-h-[130px] flex items-center"
      style={{ background: 'linear-gradient(135deg,#e8f0e8,#dce8dc)' }}
      role="img"
      aria-label={`Bus à ${Math.round(progress)}% du trajet`}
    >
      <div className="absolute inset-0 dark:bg-gray-900/60 pointer-events-none mix-blend-color z-0" />
      {/* Grille */}
      <svg width="100%" height="100%" className="absolute inset-0 opacity-20 dark:opacity-10 z-10">
        {[20,40,60,80].map(x => <line key={x} x1={`${x}%`} y1="0" x2={`${x}%`} y2="100%" stroke="currentColor" className="text-gray-900 dark:text-white" strokeWidth="0.5"/>)}
      </svg>

      {/* Ligne du trajet (fond) */}
      <div
        className="absolute top-1/2 rounded-full bg-gray-300 dark:bg-gray-600 z-10"
        style={{ left: '10%', right: '10%', height: 6, transform: 'translateY(-50%)' }}
      />
      {/* Progression */}
      <div
        className="absolute top-1/2 rounded-full bg-indigo-500 dark:bg-indigo-400 transition-all duration-300 z-10"
        style={{ left: '10%', width: `${(progress / 100) * trackW}%`, height: 6, transform: 'translateY(-50%)' }}
      />

      {/* Arrêts */}
      {stops.map(stop => {
        const left = 10 + (stop.pos / 100) * trackW;
        const passed = progress >= stop.pos;
        return (
          <div
            key={stop.id}
            className="absolute flex flex-col items-center z-20"
            style={{ left: `${left}%`, top: '50%', transform: 'translate(-50%,-50%)' }}
          >
            <div className={`w-4 h-4 rounded-full border-2 border-white dark:border-gray-900 ${passed ? 'bg-indigo-500 dark:bg-indigo-400' : 'bg-gray-300 dark:bg-gray-600'}`} />
            <div className="absolute top-6 text-[10px] text-gray-700 dark:text-gray-300 whitespace-nowrap font-bold">{stop.name}</div>
          </div>
        );
      })}

      {/* Icône bus */}
      <div
        className="absolute z-30 flex items-center justify-center bg-indigo-600 dark:bg-indigo-500 text-white rounded-lg shadow-lg text-sm font-bold transition-all duration-300"
        style={{ left: `${busPos}%`, top: '50%', width: 34, height: 34, transform: 'translate(-50%,-50%)' }}
      >
        🚌
      </div>
    </div>
  );
};

// ─── Composant principal ─────────────────────────────────────────────────────

export default function BusTracking({ busId = 'B-101', onBack }) {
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
  
  const badgeVariant = !isPlaying
    ? (progress >= 100 ? 'success' : 'warning')
    : 'info';

  const busOptions = Object.keys(BUS_DATA).map(id => ({ value: id, label: id }));

  return (
    <div className="space-y-6">

      {/* En-tête avec navigation retour */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white dark:bg-gray-800 p-4 sm:px-6 sm:py-5 rounded-2xl border border-gray-200 dark:border-gray-700 shadow-sm sticky top-0 z-40">
        <div className="flex items-center gap-4">
          {onBack && (
            <button
              onClick={onBack}
              className="p-2 -ml-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
              aria-label="Retour"
            >
              <ArrowLeftIcon className="w-5 h-5" />
            </button>
          )}
          <div>
            <h1 className="text-xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
              Suivi en direct
              <Badge variant={badgeVariant} className="ml-2 flex items-center gap-1.5">
                {isPlaying && <span className="w-1.5 h-1.5 rounded-full bg-current animate-pulse inline-block" />}
                {statusLabel}
              </Badge>
            </h1>
            <div className="text-sm font-medium text-gray-500 dark:text-gray-400 mt-1">
              {busInfo.route} · {busInfo.driver}
            </div>
          </div>
        </div>
        <div className="w-full sm:w-48">
          <Select
            value={selectedBusId}
            onChange={e => { setSelectedBusId(e.target.value); reset(); }}
            options={busOptions}
          />
        </div>
      </div>

      {/* KPIs principaux */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Progression" value={`${Math.round(progress)}%`} highlight />
        <StatCard label="Vitesse" value={isPlaying ? `${speed} km/h` : '0 km/h'} sub="GPS live" />
        <StatCard label="Prochain arrêt" value={progress >= 100 ? 'Terminus' : nextStop?.name} sub={progress < 100 ? `dans ~${eta} min` : 'Arrivé'} />
        <StatCard label="Passagers" value={`${busInfo.passengers}/${busInfo.capacity}`} sub={`${Math.round((busInfo.passengers / busInfo.capacity) * 100)}% occupé`} />
      </div>

      {/* Carte / Ligne de trajet */}
      <Card>
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-sm font-bold text-gray-900 dark:text-white uppercase tracking-wider">Trajet en cours</h3>
          <span className="text-sm font-bold text-gray-500 dark:text-gray-400">{busInfo.route}</span>
        </div>
        <RouteLine progress={progress} stops={ROUTE_STOPS} />

        {/* Légende arrêts */}
        <div className="mt-8 grid grid-cols-2 sm:grid-cols-5 gap-3">
          {ROUTE_STOPS.map(stop => {
            const passed = progress >= stop.pos;
            const isCurrent = currentStop?.id === stop.id;
            return (
              <div
                key={stop.id}
                className={`rounded-xl p-3 text-center transition-all border ${
                  isCurrent ? 'border-indigo-400 dark:border-indigo-600 bg-indigo-50 dark:bg-indigo-900/30' :
                  passed ? 'border-emerald-200 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-900/20' :
                  'border-gray-100 dark:border-gray-800 bg-gray-50 dark:bg-gray-800/50'
                }`}
              >
                <div className={`text-xs font-bold mb-1 ${isCurrent ? 'text-indigo-700 dark:text-indigo-400' : passed ? 'text-emerald-600 dark:text-emerald-400' : 'text-gray-500 dark:text-gray-400'}`}>
                  {stop.name}
                </div>
                <div className={`text-[10px] font-bold ${passed ? 'text-emerald-500 dark:text-emerald-500' : 'text-gray-400 dark:text-gray-500'}`}>
                  {passed ? '✓ Passé' : `ETA +${Math.max(0, stop.eta - Math.floor(progress / 5))} min`}
                </div>
              </div>
            );
          })}
        </div>
      </Card>

      {/* Contrôles + Infos côte à côte */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

        {/* Contrôles */}
        <Card className="flex flex-col">
          <h3 className="text-sm font-bold text-gray-900 dark:text-white uppercase tracking-wider mb-6">Contrôles simulation</h3>
          <div className="flex gap-4 flex-wrap">
            {progress < 100 ? (
              <Button
                variant={isPlaying ? 'danger' : 'success'}
                onClick={toggle}
                className="flex-1 justify-center py-3"
                icon={isPlaying ? PauseIcon : PlayIcon}
              >
                {isPlaying ? 'Pause' : 'Reprendre'}
              </Button>
            ) : (
              <Button
                onClick={reset}
                className="flex-1 justify-center py-3"
                icon={ArrowPathIcon}
              >
                Nouveau trajet
              </Button>
            )}
            <Button
              variant="secondary"
              onClick={reset}
              className="py-3 px-6"
            >
              Réinitialiser
            </Button>
          </div>

          {/* Barre de progression globale */}
          <div className="mt-8 flex-1 flex flex-col justify-end">
            <div className="flex justify-between text-xs font-bold text-gray-400 dark:text-gray-500 mb-2">
              <span>0%</span>
              <span className="text-gray-700 dark:text-gray-300">{Math.round(progress)}%</span>
              <span>100%</span>
            </div>
            <div className="bg-gray-100 dark:bg-gray-800 rounded-full h-3 overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-indigo-600 dark:from-indigo-400 dark:to-indigo-500 transition-all duration-300"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        </Card>

        {/* Infos chauffeur + notification */}
        <Card className="flex flex-col">
          <h3 className="text-sm font-bold text-gray-900 dark:text-white uppercase tracking-wider mb-6">Informations</h3>
          <div className="space-y-5 flex-1">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-full bg-indigo-50 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-400 flex items-center justify-center font-black text-sm shrink-0">
                {busInfo.driver.split(' ').map(n => n[0]).join('').slice(0,2)}
              </div>
              <div>
                <div className="text-base font-bold text-gray-900 dark:text-white">{busInfo.driver}</div>
                <div className="text-sm font-medium text-gray-500 dark:text-gray-400">Chauffeur assigné</div>
              </div>
            </div>
            <div className="border-t border-gray-100 dark:border-gray-800 pt-5 grid grid-cols-2 gap-4">
              <div>
                <div className="text-xs font-bold text-gray-400 dark:text-gray-500 mb-1">Ligne</div>
                <div className="text-sm font-bold text-gray-700 dark:text-gray-300">{busInfo.route}</div>
              </div>
              <div>
                <div className="text-xs font-bold text-gray-400 dark:text-gray-500 mb-1">Capacité</div>
                <div className="text-sm font-bold text-gray-700 dark:text-gray-300">{busInfo.capacity} places</div>
              </div>
            </div>
            {/* Alerte retard fictive */}
            {progress > 45 && progress < 70 && isPlaying && (
              <div className="mt-auto flex items-start gap-3 bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-xl p-4">
                <ExclamationTriangleIcon className="w-5 h-5 text-amber-500 shrink-0" />
                <div>
                  <div className="text-sm font-bold text-amber-800 dark:text-amber-300">Trafic signalé</div>
                  <div className="text-xs font-medium text-amber-700 dark:text-amber-400 mt-0.5">Retard estimé : +3 min — Av. Kléber</div>
                </div>
              </div>
            )}
          </div>
        </Card>
      </div>

      {/* Journal des événements */}
      <Card>
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-sm font-bold text-gray-900 dark:text-white uppercase tracking-wider">Journal du trajet</h3>
          <Badge variant="default">{historyEvents.length} événements</Badge>
        </div>
        <div className="space-y-3 max-h-64 overflow-y-auto pr-2 custom-scrollbar">
          {historyEvents.map((ev, i) => {
            const style = eventStyles[ev.type] || eventStyles.info;
            const Icon = style.icon;
            return (
              <div key={i} className="flex items-start gap-4 p-2 hover:bg-gray-50 dark:hover:bg-gray-800/50 rounded-lg transition-colors">
                <span className="text-xs font-bold text-gray-400 dark:text-gray-500 tabular-nums mt-0.5 shrink-0 w-10">{ev.time}</span>
                <div className={`p-1 rounded-md shrink-0 ${style.bg} ${style.text}`}>
                  <Icon className="w-4 h-4" />
                </div>
                <span className="text-sm font-medium text-gray-700 dark:text-gray-300 mt-0.5">{ev.event}</span>
              </div>
            );
          })}
        </div>
      </Card>

    </div>
  );
}