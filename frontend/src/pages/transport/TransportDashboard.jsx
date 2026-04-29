import React, { useState, useEffect, useCallback } from 'react';
import { Card, Button, Badge, Input } from '../../components/ui';
import { 
  TruckIcon, 
  ClockIcon, 
  UserGroupIcon, 
  ExclamationTriangleIcon,
  SignalIcon, 
  MapIcon,
  XMarkIcon 
} from '@heroicons/react/24/outline';

// ─── Données fictives ────────────────────────────────────────────────────────

const KPI_DATA = [
  { label: 'Bus Actifs',    value: 12, color: 'emerald', icon: <TruckIcon className="w-6 h-6" />, trend: '+2 aujourd\'hui', up: true  },
  { label: 'Retards',       value: 3,  color: 'rose',    icon: <ClockIcon className="w-6 h-6" />,  trend: '-1 vs moyenne',   up: false },
  { label: 'Passagers / h', value: 1450, color: 'blue',  icon: <UserGroupIcon className="w-6 h-6" />, trend: '+5 % ce matin',   up: true  },
  { label: 'Incidents',     value: 0,  color: 'amber',   icon: <ExclamationTriangleIcon className="w-6 h-6" />,  trend: 'Tout est calme',  up: true  },
];

const FLEET_BUSES = [
  { id: 'B-101', driver: 'Jean Dupont',    route: 'Centre Ville',     status: 'En route',   nextStop: 'Gare Nord',                   passengers: 28, capacity: 40, delay: 0  },
  { id: 'B-102', driver: 'Marie Curie',    route: 'Aéroport',         status: 'À l\'arrêt', nextStop: 'Aéroport T2',                 passengers: 15, capacity: 30, delay: 0  },
  { id: 'B-103', driver: 'Paul Martin',    route: 'Gare du Nord',     status: 'En route',   nextStop: 'Place de la République',      passengers: 33, capacity: 40, delay: 0  },
  { id: 'B-104', driver: 'Sophie Bernard', route: 'Zone Industrielle', status: 'Retard',    nextStop: 'Lycée Voltaire',              passengers: 22, capacity: 35, delay: 12 },
  { id: 'B-105', driver: 'Lucas Petit',    route: 'Université',       status: 'Retard',     nextStop: 'Campus Est',                  passengers: 18, capacity: 40, delay: 8  },
  { id: 'B-106', driver: 'Alice Morin',    route: 'Quartier Sud',     status: 'En route',   nextStop: 'École Primaire Rousseau',     passengers: 30, capacity: 30, delay: 0  },
];

// ─── Styles utilitaires ──────────────────────────────────────────────────────

const STATUS_CONFIG = {
  'En route':   { variant: 'success', text: 'En route' },
  'À l\'arrêt': { variant: 'warning', text: 'À l\'arrêt' },
  'Retard':     { variant: 'danger',  text: 'Retard' },
};

const KPI_COLORS = {
  emerald: { bg: 'bg-emerald-50 dark:bg-emerald-900/20', text: 'text-emerald-600 dark:text-emerald-400', border: 'border-emerald-200 dark:border-emerald-800', icon: 'bg-emerald-100 dark:bg-emerald-800' },
  rose:    { bg: 'bg-rose-50 dark:bg-rose-900/20',    text: 'text-rose-600 dark:text-rose-400',    border: 'border-rose-200 dark:border-rose-800',    icon: 'bg-rose-100 dark:bg-rose-800'    },
  blue:    { bg: 'bg-indigo-50 dark:bg-indigo-900/20',    text: 'text-indigo-600 dark:text-indigo-400',    border: 'border-indigo-200 dark:border-indigo-800',    icon: 'bg-indigo-100 dark:bg-indigo-800'    },
  amber:   { bg: 'bg-amber-50 dark:bg-amber-900/20',   text: 'text-amber-600 dark:text-amber-400',   border: 'border-amber-200 dark:border-amber-800',   icon: 'bg-amber-100 dark:bg-amber-800'   },
};

const ALERT_STYLES = {
  warning: { bar: 'bg-amber-400 dark:bg-amber-500',   bg: 'bg-amber-50 dark:bg-amber-900/20',   text: 'text-amber-800 dark:text-amber-300',   badge: 'bg-amber-100 dark:bg-amber-900/50 text-amber-700 dark:text-amber-400'   },
  info:    { bar: 'bg-indigo-400 dark:bg-indigo-500',    bg: 'bg-indigo-50 dark:bg-indigo-900/20',    text: 'text-indigo-800 dark:text-indigo-300',    badge: 'bg-indigo-100 dark:bg-indigo-900/50 text-indigo-700 dark:text-indigo-400'     },
  success: { bar: 'bg-emerald-400 dark:bg-emerald-500', bg: 'bg-emerald-50 dark:bg-emerald-900/20', text: 'text-emerald-800 dark:text-emerald-300', badge: 'bg-emerald-100 dark:bg-emerald-900/50 text-emerald-700 dark:text-emerald-400' },
};

// ─── Sous-composants ─────────────────────────────────────────────────────────

/** Carte KPI avec valeur, tendance et couleur sémantique */
const KpiCard = ({ label, value, color, icon, trend, up }) => {
  const c = KPI_COLORS[color];
  return (
    <div className={`rounded-xl border ${c.border} ${c.bg} p-5 flex flex-col gap-3 transition-colors`}>
      <div className="flex items-center justify-between">
        <span className="text-sm font-bold text-gray-500 dark:text-gray-400">{label}</span>
        <span className={`w-8 h-8 rounded-lg flex items-center justify-center text-base ${c.icon}`}>
          {icon}
        </span>
      </div>
      <div className={`text-3xl font-black ${c.text}`}>
        {typeof value === 'number' ? value.toLocaleString('fr-FR') : value}
      </div>
      <div className={`text-xs font-bold ${up ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-500 dark:text-rose-400'}`}>
        {trend}
      </div>
    </div>
  );
};

/** Carte de carte simulée avec positions de bus animées */
const MapCard = ({ buses }) => {
  const [tick, setTick] = useState(0);

  useEffect(() => {
    const id = setInterval(() => setTick(t => t + 1), 2000);
    return () => clearInterval(id);
  }, []);

  // Positions relatives des bus sur la carte simulée (en %)
  const positions = [
    { x: 22, y: 35 }, { x: 68, y: 60 }, { x: 45, y: 20 },
    { x: 80, y: 30 }, { x: 30, y: 70 }, { x: 60, y: 45 },
  ];

  return (
    <Card className="h-full flex flex-col p-5">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-bold text-gray-700 dark:text-gray-300">Vue d'ensemble de la flotte</h3>
        <span className="text-xs bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400 font-bold px-2.5 py-1 rounded-full flex items-center gap-1.5">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse inline-block" />
          En direct
        </span>
      </div>

      <div
        className="relative w-full rounded-lg overflow-hidden flex-1 min-h-[220px]"
        style={{ background: 'linear-gradient(135deg, #e8f0e8 0%, #dceadc 50%, #d4e4d4 100%)' }}
        role="img"
        aria-label="Carte de la flotte de bus"
      >
        <div className="absolute inset-0 dark:bg-gray-800/80 pointer-events-none z-0 mix-blend-color" />
        
        {/* Grille de fond */}
        <svg width="100%" height="100%" className="absolute inset-0 opacity-20 dark:opacity-10 z-10" aria-hidden="true">
          {[20, 40, 60, 80].map(x => (
            <line key={`v${x}`} x1={`${x}%`} y1="0" x2={`${x}%`} y2="100%" stroke="currentColor" className="text-gray-900 dark:text-white" strokeWidth="0.5" />
          ))}
          {[25, 50, 75].map(y => (
            <line key={`h${y}`} x1="0" y1={`${y}%`} x2="100%" y2={`${y}%`} stroke="currentColor" className="text-gray-900 dark:text-white" strokeWidth="0.5" />
          ))}
        </svg>

        {/* Routes simulées */}
        <svg width="100%" height="100%" className="absolute inset-0 opacity-40 dark:opacity-20 z-10" aria-hidden="true">
          <path d="M 10% 50% Q 30% 20% 50% 35% T 90% 25%" stroke="currentColor" className="text-indigo-900 dark:text-indigo-400" strokeWidth="2" fill="none" />
          <path d="M 5% 75% Q 40% 65% 65% 55% T 95% 70%" stroke="currentColor" className="text-indigo-900 dark:text-indigo-400" strokeWidth="2" fill="none" />
          <path d="M 15% 15% L 85% 85%" stroke="currentColor" className="text-indigo-900 dark:text-indigo-400" strokeWidth="1.5" fill="none" />
        </svg>

        {/* Icônes de bus animées */}
        {buses.map((bus, i) => {
          const pos = positions[i] || { x: 50, y: 50 };
          const offset = Math.sin((tick + i) * 0.5) * 1.5;
          const isDelayed = bus.status === 'Retard';
          return (
            <div
              key={bus.id}
              className="absolute transition-all duration-1000 z-20"
              style={{
                left: `${pos.x + offset}%`,
                top:  `${pos.y + offset * 0.5}%`,
                transform: 'translate(-50%, -50%)',
              }}
              title={`${bus.id} — ${bus.driver}`}
            >
              <div className={`w-7 h-7 rounded-lg flex items-center justify-center shadow-md text-white text-xs font-bold ${isDelayed ? 'bg-rose-500' : 'bg-indigo-600'}`}>
                {bus.id.replace('B-', '')}
              </div>
            </div>
          );
        })}

        <div className="absolute bottom-2 right-2 bg-white/80 dark:bg-gray-900/80 backdrop-blur-sm rounded text-xs text-gray-500 dark:text-gray-400 px-2 py-1 font-medium z-20">
          Carte simulée — intégration Mapbox prévue
        </div>
      </div>
    </Card>
  );
};

/** Barre de taux d'occupation avec couleur sémantique */
const OccupancyBar = ({ passengers, capacity }) => {
  const pct = capacity > 0 ? Math.round((passengers / capacity) * 100) : 0;
  const color = pct >= 90 ? 'bg-rose-500' : pct >= 70 ? 'bg-amber-400' : 'bg-emerald-500';
  return (
    <div className="flex items-center gap-2 min-w-0">
      <div className="flex-1 bg-gray-100 dark:bg-gray-800 rounded-full h-1.5 min-w-0 overflow-hidden">
        <div
          className={`h-1.5 rounded-full transition-all ${color}`}
          style={{ width: `${pct}%` }}
          role="progressbar"
          aria-valuenow={pct}
          aria-valuemin={0}
          aria-valuemax={100}
        />
      </div>
      <span className="text-xs font-medium text-gray-400 shrink-0 tabular-nums">{passengers}/{capacity}</span>
    </div>
  );
};

// ─── Composant principal ─────────────────────────────────────────────────────

export default function TransportDashboard({ onNavigate, alerts = [], onDismissAlert }) {
  const [statusFilter, setStatusFilter] = useState('Tous');
  const [search, setSearch]             = useState('');

  const handleNavigate = useCallback((view, busId) => {
    if (onNavigate) onNavigate(view, busId);
  }, [onNavigate]);

  // Filtrage du tableau de la flotte
  const filteredBuses = FLEET_BUSES.filter(bus => {
    const matchStatus = statusFilter === 'Tous' || bus.status === statusFilter;
    const s = search.toLowerCase();
    const matchSearch = !s
      || bus.id.toLowerCase().includes(s)
      || bus.driver.toLowerCase().includes(s)
      || bus.route.toLowerCase().includes(s);
    return matchStatus && matchSearch;
  });

  return (
    <div className="space-y-6">

      {/* ── Alertes actives ────────────────────────────────────────── */}
      {alerts.length > 0 && (
        <div className="space-y-2" role="region" aria-label="Alertes actives">
          {alerts.map(alert => {
            const s = ALERT_STYLES[alert.type] || ALERT_STYLES.info;
            return (
              <div
                key={alert.id}
                className={`flex items-start gap-3 rounded-xl p-3.5 border border-gray-100 dark:border-gray-800 ${s.bg} transition-colors`}
                role="alert"
              >
                <div className={`w-1 self-stretch rounded-full shrink-0 ${s.bar}`} />
                <div className="flex-1 min-w-0">
                  <span className={`text-xs font-bold px-2 py-0.5 rounded mr-2 ${s.badge}`}>
                    {alert.bus}
                  </span>
                  <span className={`text-sm font-medium ${s.text}`}>{alert.msg}</span>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <span className="text-xs font-medium text-gray-400 dark:text-gray-500">{alert.time}</span>
                  <button
                    onClick={() => onDismissAlert && onDismissAlert(alert.id)}
                    className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 p-1"
                    aria-label="Fermer l'alerte"
                  >
                    <XMarkIcon className="w-5 h-5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* ── KPIs ─────────────────────────────────────────────────── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {KPI_DATA.map((kpi, i) => <KpiCard key={i} {...kpi} />)}
      </div>

      {/* ── Carte + Actions rapides ───────────────────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2">
          <MapCard buses={FLEET_BUSES} />
        </div>

        <div className="flex flex-col gap-3">
          <h3 className="text-sm font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
            Actions rapides
          </h3>
          {[
            { label: 'Gérer les bus',        icon: <TruckIcon className="w-6 h-6 text-blue-500" />, view: 'buses',    desc: `${FLEET_BUSES.length} véhicules` },
            { label: 'Voir les itinéraires', icon: <MapIcon className="w-6 h-6 text-emerald-500" />, view: 'routes',   desc: '6 lignes actives' },
            { label: 'Suivi temps réel',     icon: <SignalIcon className="w-6 h-6 text-amber-500" />, view: 'tracking', desc: 'Bus B-101' },
          ].map(item => (
            <button
              key={item.view}
              onClick={() => handleNavigate(item.view, 'B-101')}
              className="flex items-center gap-4 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl px-4 py-4 text-left hover:border-indigo-300 dark:hover:border-indigo-700 hover:bg-indigo-50/50 dark:hover:bg-indigo-900/20 transition-all group shadow-sm"
            >
              <span className="flex items-center justify-center p-2 rounded-lg bg-gray-50 dark:bg-gray-800">{item.icon}</span>
              <div className="flex-1 min-w-0">
                <div className="text-sm font-bold text-gray-700 dark:text-gray-200 group-hover:text-indigo-700 dark:group-hover:text-indigo-400 transition-colors">
                  {item.label}
                </div>
                <div className="text-xs font-medium text-gray-400 dark:text-gray-500 mt-0.5">{item.desc}</div>
              </div>
              <span className="text-gray-300 dark:text-gray-600 group-hover:text-indigo-400 dark:group-hover:text-indigo-500 text-lg transition-colors">›</span>
            </button>
          ))}
        </div>
      </div>

      {/* ── Tableau de la flotte ─────────────────────────────────── */}
      <Card className="overflow-hidden p-0">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-5 border-b border-gray-100 dark:border-gray-800">
          <h3 className="text-sm font-bold text-gray-900 dark:text-white">État de la flotte</h3>
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full sm:w-auto">
            <div className="flex items-center gap-1 bg-gray-100/50 dark:bg-gray-800/50 p-1 rounded-lg">
              {['Tous', 'En route', 'À l\'arrêt', 'Retard'].map(f => (
                <button
                  key={f}
                  onClick={() => setStatusFilter(f)}
                  className={`text-xs px-3 py-1.5 rounded-md font-bold transition-colors ${
                    statusFilter === f
                      ? 'bg-white dark:bg-gray-700 text-indigo-600 dark:text-indigo-400 shadow-sm'
                      : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 hover:bg-white/50 dark:hover:bg-gray-700/50'
                  }`}
                >
                  {f}
                </button>
              ))}
            </div>
            <Input
              type="search"
              placeholder="Rechercher…"
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="w-full sm:w-48"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead>
              <tr className="bg-gray-50/50 dark:bg-gray-800/50 border-b border-gray-100 dark:border-gray-800">
                {['Bus ID', 'Chauffeur', 'Itinéraire', 'Statut', 'Prochain arrêt', 'Occupation', 'Retard', 'Action'].map((h, i) => (
                  <th key={h} className={`px-4 py-3 text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider ${i === 7 ? 'text-right' : ''}`}>
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
              {filteredBuses.map(bus => {
                const sc = STATUS_CONFIG[bus.status] || STATUS_CONFIG['En route'];
                return (
                  <tr key={bus.id} className="hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors group">
                    <td className="px-4 py-4">
                      <div className="font-bold font-mono text-gray-900 dark:text-white">
                        {bus.id}
                      </div>
                    </td>
                    <td className="px-4 py-4 font-medium text-gray-700 dark:text-gray-300">{bus.driver}</td>
                    <td className="px-4 py-4 text-gray-500 dark:text-gray-400 font-medium text-sm">{bus.route}</td>
                    <td className="px-4 py-4">
                      <Badge variant={sc.variant}>{sc.text}</Badge>
                    </td>
                    <td className="px-4 py-4 text-gray-500 dark:text-gray-400 font-medium text-sm max-w-[140px] truncate">
                      {bus.nextStop}
                    </td>
                    <td className="px-4 py-4 w-36">
                      <OccupancyBar passengers={bus.passengers} capacity={bus.capacity} />
                    </td>
                    <td className="px-4 py-4">
                      {bus.delay > 0
                        ? <span className="text-sm font-bold text-rose-600 dark:text-rose-400">+{bus.delay} min</span>
                        : <span className="text-sm font-medium text-gray-400">—</span>
                      }
                    </td>
                    <td className="px-4 py-4 text-right">
                      <Button
                        variant="secondary"
                        size="sm"
                        onClick={() => handleNavigate('tracking', bus.id)}
                        icon={SignalIcon}
                      >
                        Tracker
                      </Button>
                    </td>
                  </tr>
                );
              })}
              {filteredBuses.length === 0 && (
                <tr>
                  <td colSpan={8} className="text-center text-gray-500 dark:text-gray-400 py-12 text-sm font-medium">
                    Aucun bus correspondant à votre filtre.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>

    </div>
  );
}