import React, { useState, useEffect, useCallback } from 'react';

// ─── Données fictives ────────────────────────────────────────────────────────

const KPI_DATA = [
  { label: 'Bus Actifs',    value: 12, color: 'emerald', icon: '🚌', trend: '+2 aujourd\'hui', up: true  },
  { label: 'Retards',       value: 3,  color: 'rose',    icon: '⏱',  trend: '-1 vs moyenne',   up: false },
  { label: 'Passagers / h', value: 1450, color: 'blue',  icon: '👥', trend: '+5 % ce matin',   up: true  },
  { label: 'Incidents',     value: 0,  color: 'amber',   icon: '⚠',  trend: 'Tout est calme',  up: true  },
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
  'En route':   { bg: 'bg-emerald-50', text: 'text-emerald-700', dot: 'bg-emerald-500' },
  'À l\'arrêt': { bg: 'bg-amber-50',   text: 'text-amber-700',   dot: 'bg-amber-400'   },
  'Retard':     { bg: 'bg-rose-50',    text: 'text-rose-700',    dot: 'bg-rose-500'    },
};

const KPI_COLORS = {
  emerald: { bg: 'bg-emerald-50', text: 'text-emerald-600', border: 'border-emerald-200', icon: 'bg-emerald-100' },
  rose:    { bg: 'bg-rose-50',    text: 'text-rose-600',    border: 'border-rose-200',    icon: 'bg-rose-100'    },
  blue:    { bg: 'bg-blue-50',    text: 'text-blue-600',    border: 'border-blue-200',    icon: 'bg-blue-100'    },
  amber:   { bg: 'bg-amber-50',   text: 'text-amber-600',   border: 'border-amber-200',   icon: 'bg-amber-100'   },
};

const ALERT_STYLES = {
  warning: { bar: 'bg-amber-400',   bg: 'bg-amber-50',   text: 'text-amber-800',   badge: 'bg-amber-100 text-amber-700'   },
  info:    { bar: 'bg-blue-400',    bg: 'bg-blue-50',    text: 'text-blue-800',    badge: 'bg-blue-100 text-blue-700'     },
  success: { bar: 'bg-emerald-400', bg: 'bg-emerald-50', text: 'text-emerald-800', badge: 'bg-emerald-100 text-emerald-700' },
};

// ─── Sous-composants ─────────────────────────────────────────────────────────

/** Carte KPI avec valeur, tendance et couleur sémantique */
const KpiCard = ({ label, value, color, icon, trend, up }) => {
  const c = KPI_COLORS[color];
  return (
    <div className={`rounded-xl border ${c.border} ${c.bg} p-5 flex flex-col gap-3`}>
      <div className="flex items-center justify-between">
        <span className="text-sm font-medium text-slate-500">{label}</span>
        <span className={`w-8 h-8 rounded-lg flex items-center justify-center text-base ${c.icon}`}>
          {icon}
        </span>
      </div>
      <div className={`text-3xl font-bold ${c.text}`}>
        {typeof value === 'number' ? value.toLocaleString('fr-FR') : value}
      </div>
      <div className={`text-xs font-medium ${up ? 'text-emerald-600' : 'text-rose-500'}`}>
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
    <div className="bg-white rounded-xl border border-slate-200 p-5">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-semibold text-slate-700">Vue d'ensemble de la flotte</h3>
        <span className="text-xs bg-emerald-100 text-emerald-700 font-medium px-2.5 py-1 rounded-full flex items-center gap-1.5">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse inline-block" />
          En direct
        </span>
      </div>

      <div
        className="relative w-full rounded-lg overflow-hidden"
        style={{ height: 220, background: 'linear-gradient(135deg, #e8f0e8 0%, #dceadc 50%, #d4e4d4 100%)' }}
        role="img"
        aria-label="Carte de la flotte de bus"
      >
        {/* Grille de fond */}
        <svg width="100%" height="100%" className="absolute inset-0 opacity-20" aria-hidden="true">
          {[20, 40, 60, 80].map(x => (
            <line key={`v${x}`} x1={`${x}%`} y1="0" x2={`${x}%`} y2="100%" stroke="#6b7280" strokeWidth="0.5" />
          ))}
          {[25, 50, 75].map(y => (
            <line key={`h${y}`} x1="0" y1={`${y}%`} x2="100%" y2={`${y}%`} stroke="#6b7280" strokeWidth="0.5" />
          ))}
        </svg>

        {/* Routes simulées */}
        <svg width="100%" height="100%" className="absolute inset-0 opacity-40" aria-hidden="true">
          <path d="M 10% 50% Q 30% 20% 50% 35% T 90% 25%" stroke="#94a3b8" strokeWidth="2" fill="none" />
          <path d="M 5% 75% Q 40% 65% 65% 55% T 95% 70%" stroke="#94a3b8" strokeWidth="2" fill="none" />
          <path d="M 15% 15% L 85% 85%" stroke="#94a3b8" strokeWidth="1.5" fill="none" />
        </svg>

        {/* Icônes de bus animées */}
        {buses.map((bus, i) => {
          const pos = positions[i] || { x: 50, y: 50 };
          const offset = Math.sin((tick + i) * 0.5) * 1.5;
          const isDelayed = bus.status === 'Retard';
          return (
            <div
              key={bus.id}
              className="absolute transition-all duration-1000"
              style={{
                left: `${pos.x + offset}%`,
                top:  `${pos.y + offset * 0.5}%`,
                transform: 'translate(-50%, -50%)',
              }}
              title={`${bus.id} — ${bus.driver}`}
            >
              <div className={`w-7 h-7 rounded-lg flex items-center justify-center shadow-md text-white text-xs font-bold ${isDelayed ? 'bg-rose-500' : 'bg-blue-600'}`}>
                {bus.id.replace('B-', '')}
              </div>
            </div>
          );
        })}

        <div className="absolute bottom-2 right-2 bg-white/80 backdrop-blur-sm rounded text-xs text-slate-500 px-2 py-1">
          Carte simulée — intégration Mapbox prévue
        </div>
      </div>
    </div>
  );
};

/** Barre de taux d'occupation avec couleur sémantique */
const OccupancyBar = ({ passengers, capacity }) => {
  const pct = capacity > 0 ? Math.round((passengers / capacity) * 100) : 0;
  const color = pct >= 90 ? 'bg-rose-500' : pct >= 70 ? 'bg-amber-400' : 'bg-emerald-500';
  return (
    <div className="flex items-center gap-2 min-w-0">
      <div className="flex-1 bg-slate-100 rounded-full h-1.5 min-w-0">
        <div
          className={`h-1.5 rounded-full transition-all ${color}`}
          style={{ width: `${pct}%` }}
          role="progressbar"
          aria-valuenow={pct}
          aria-valuemin={0}
          aria-valuemax={100}
        />
      </div>
      <span className="text-xs text-slate-400 shrink-0 tabular-nums">{passengers}/{capacity}</span>
    </div>
  );
};

// ─── Composant principal ─────────────────────────────────────────────────────

/**
 * TransportDashboard — Tableau de bord principal du module Transport scolaire.
 *
 * Props :
 *   onNavigate(view, busId?) — navigation vers 'buses', 'routes', 'tracking'
 *   alerts                  — liste des alertes actives (état global)
 *   onDismissAlert(id)      — callback de suppression d'alerte
 */
const TransportDashboard = ({ onNavigate, alerts = [], onDismissAlert }) => {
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
    <div className="min-h-screen bg-slate-50">
      <div className="max-w-screen-xl mx-auto px-6 py-6 space-y-6">

        {/* ── Alertes actives ────────────────────────────────────────── */}
        {alerts.length > 0 && (
          <div className="space-y-2" role="region" aria-label="Alertes actives">
            {alerts.map(alert => {
              const s = ALERT_STYLES[alert.type] || ALERT_STYLES.info;
              return (
                <div
                  key={alert.id}
                  className={`flex items-start gap-3 rounded-xl p-3.5 border border-slate-100 ${s.bg}`}
                  role="alert"
                >
                  <div className={`w-1 self-stretch rounded-full shrink-0 ${s.bar}`} />
                  <div className="flex-1 min-w-0">
                    <span className={`text-xs font-semibold px-2 py-0.5 rounded mr-2 ${s.badge}`}>
                      {alert.bus}
                    </span>
                    <span className={`text-sm ${s.text}`}>{alert.msg}</span>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="text-xs text-slate-400">{alert.time}</span>
                    <button
                      onClick={() => onDismissAlert && onDismissAlert(alert.id)}
                      className="text-slate-400 hover:text-slate-600 text-lg leading-none"
                      aria-label="Fermer l'alerte"
                    >
                      &times;
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* ── KPIs ─────────────────────────────────────────────────── */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {KPI_DATA.map((kpi, i) => <KpiCard key={i} {...kpi} />)}
        </div>

        {/* ── Carte + Actions rapides ───────────────────────────────── */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <div className="lg:col-span-2">
            <MapCard buses={FLEET_BUSES} />
          </div>

          <div className="flex flex-col gap-3">
            <h3 className="text-sm font-semibold text-slate-600 uppercase tracking-wide">
              Actions rapides
            </h3>
            {[
              { label: 'Gérer les bus',       icon: '🚌', view: 'buses',    desc: `${FLEET_BUSES.length} véhicules` },
              { label: 'Voir les itinéraires', icon: '🗺️', view: 'routes',   desc: '6 lignes actives' },
              { label: 'Suivi temps réel',     icon: '📡', view: 'tracking', desc: 'Bus B-101' },
            ].map(item => (
              <button
                key={item.view}
                onClick={() => handleNavigate(item.view, 'B-101')}
                className="flex items-center gap-3 bg-white border border-slate-200 rounded-xl px-4 py-3.5 text-left hover:border-blue-300 hover:bg-blue-50/50 transition-all group"
              >
                <span className="text-xl">{item.icon}</span>
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-medium text-slate-700 group-hover:text-blue-700">
                    {item.label}
                  </div>
                  <div className="text-xs text-slate-400">{item.desc}</div>
                </div>
                <span className="text-slate-300 group-hover:text-blue-400 text-lg">›</span>
              </button>
            ))}
          </div>
        </div>

        {/* ── Tableau de la flotte ─────────────────────────────────── */}
        <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-4 border-b border-slate-100">
            <h3 className="text-sm font-semibold text-slate-700">État de la flotte</h3>
            <div className="flex items-center gap-2 flex-wrap">
              {['Tous', 'En route', 'À l\'arrêt', 'Retard'].map(f => (
                <button
                  key={f}
                  onClick={() => setStatusFilter(f)}
                  className={`text-xs px-3 py-1.5 rounded-full font-medium transition-colors ${
                    statusFilter === f
                      ? 'bg-blue-600 text-white'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {f}
                </button>
              ))}
              <input
                type="search"
                placeholder="Rechercher…"
                value={search}
                onChange={e => setSearch(e.target.value)}
                className="text-xs px-3 py-1.5 rounded-full border border-slate-200 outline-none focus:border-blue-400 focus:ring-1 focus:ring-blue-100 w-40 bg-slate-50"
                aria-label="Rechercher un bus"
              />
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-sm" aria-label="Tableau de la flotte">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/70">
                  {['Bus ID', 'Chauffeur', 'Itinéraire', 'Statut', 'Prochain arrêt', 'Occupation', 'Retard', 'Action'].map(h => (
                    <th key={h} className="text-left text-xs font-medium text-slate-500 px-4 py-3">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {filteredBuses.map(bus => {
                  const sc = STATUS_CONFIG[bus.status] || STATUS_CONFIG['En route'];
                  return (
                    <tr key={bus.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="px-4 py-3 font-semibold text-slate-800 font-mono text-xs">
                        {bus.id}
                      </td>
                      <td className="px-4 py-3 text-slate-600">{bus.driver}</td>
                      <td className="px-4 py-3 text-slate-500 text-xs">{bus.route}</td>
                      <td className="px-4 py-3">
                        <span className={`inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-1 rounded-full ${sc.bg} ${sc.text}`}>
                          <span className={`w-1.5 h-1.5 rounded-full ${sc.dot}`} />
                          {bus.status}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-slate-500 text-xs max-w-[140px] truncate">
                        {bus.nextStop}
                      </td>
                      <td className="px-4 py-3 w-36">
                        <OccupancyBar passengers={bus.passengers} capacity={bus.capacity} />
                      </td>
                      <td className="px-4 py-3">
                        {bus.delay > 0
                          ? <span className="text-xs font-semibold text-rose-600">+{bus.delay} min</span>
                          : <span className="text-xs text-emerald-600 font-medium">—</span>
                        }
                      </td>
                      <td className="px-4 py-3">
                        <button
                          onClick={() => handleNavigate('tracking', bus.id)}
                          className="text-xs font-medium text-blue-600 hover:text-blue-800 bg-blue-50 hover:bg-blue-100 px-3 py-1.5 rounded-lg transition-colors"
                        >
                          Tracker
                        </button>
                      </td>
                    </tr>
                  );
                })}
                {filteredBuses.length === 0 && (
                  <tr>
                    <td colSpan={8} className="text-center text-slate-400 py-12 text-sm">
                      Aucun bus correspondant à votre filtre.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

      </div>
    </div>
  );
};

export default TransportDashboard;