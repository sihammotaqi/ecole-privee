import React, { useState } from 'react';

// ─── Données fictives ───────────────────────────────────────────────────────

const MOCK_ROUTES = [
  {
    id: 'R-01',
    name: 'Ligne Centre Ville',
    direction: 'Centre Ville → Gare Nord → Université',
    type: 'Aller / Retour',
    busId: 'B-101',
    driver: 'Jean Dupont',
    distance: '12.4 km',
    duration: '35 min',
    stops: [
      { id: 's1', name: 'Départ — École Primaire J. Jaurès', time: '07:30', type: 'depart' },
      { id: 's2', name: 'Arrêt Parc Central', time: '07:42', type: 'stop' },
      { id: 's3', name: 'Arrêt Place du Marché', time: '07:50', type: 'stop' },
      { id: 's4', name: 'Arrêt Gare Nord', time: '07:58', type: 'stop' },
      { id: 's5', name: 'Terminus — Université', time: '08:05', type: 'terminus' },
    ],
    students: 28,
    status: 'Actif',
    morningDep: '07:30',
    eveningDep: '17:00',
  },
  {
    id: 'R-02',
    name: 'Ligne Aéroport',
    direction: 'Résidence Les Pins → Aéroport T2',
    type: 'Aller simple',
    busId: 'B-102',
    driver: 'Marie Curie',
    distance: '18.2 km',
    duration: '45 min',
    stops: [
      { id: 's1', name: 'Départ — Résidence Les Pins', time: '08:00', type: 'depart' },
      { id: 's2', name: 'Arrêt Centre Commercial', time: '08:15', type: 'stop' },
      { id: 's3', name: 'Arrêt Boulevard Périphérique', time: '08:30', type: 'stop' },
      { id: 's4', name: 'Terminus — Aéroport T2', time: '08:45', type: 'terminus' },
    ],
    students: 15,
    status: 'Actif',
    morningDep: '08:00',
    eveningDep: '18:30',
  },
  {
    id: 'R-03',
    name: 'Ligne Zone Industrielle',
    direction: 'Collège V. Hugo → Zone Industrielle',
    type: 'Aller / Retour',
    busId: 'B-104',
    driver: 'Sophie Bernard',
    distance: '9.8 km',
    duration: '28 min',
    stops: [
      { id: 's1', name: 'Départ — Collège V. Hugo', time: '07:45', type: 'depart' },
      { id: 's2', name: 'Arrêt Lycée Voltaire', time: '07:55', type: 'stop' },
      { id: 's3', name: 'Arrêt Av. de la Liberté', time: '08:05', type: 'stop' },
      { id: 's4', name: 'Terminus — Zone Industrielle', time: '08:13', type: 'terminus' },
    ],
    students: 22,
    status: 'Actif',
    morningDep: '07:45',
    eveningDep: '17:45',
  },
  {
    id: 'R-04',
    name: 'Ligne Université',
    direction: 'Cité U → Campus Est',
    type: 'Aller / Retour',
    busId: 'B-105',
    driver: 'Lucas Petit',
    distance: '14.0 km',
    duration: '40 min',
    stops: [
      { id: 's1', name: 'Départ — Cité Universitaire', time: '08:30', type: 'depart' },
      { id: 's2', name: 'Arrêt Bibliothèque Municipale', time: '08:42', type: 'stop' },
      { id: 's3', name: 'Arrêt Rue des Écoles', time: '08:53', type: 'stop' },
      { id: 's4', name: 'Terminus — Campus Est', time: '09:10', type: 'terminus' },
    ],
    students: 18,
    status: 'Actif',
    morningDep: '08:30',
    eveningDep: '18:00',
  },
  {
    id: 'R-05',
    name: 'Ligne Quartier Sud',
    direction: 'École Rousseau → Quartier Sud',
    type: 'Aller / Retour',
    busId: 'B-106',
    driver: 'Alice Morin',
    distance: '7.5 km',
    duration: '22 min',
    stops: [
      { id: 's1', name: 'Départ — École Rousseau', time: '07:15', type: 'depart' },
      { id: 's2', name: 'Arrêt Stade Municipal', time: '07:22', type: 'stop' },
      { id: 's3', name: 'Terminus — Quartier Sud', time: '07:37', type: 'terminus' },
    ],
    students: 30,
    status: 'Actif',
    morningDep: '07:15',
    eveningDep: '16:45',
  },
  {
    id: 'R-06',
    name: 'Ligne Gare du Nord',
    direction: 'Maternelle Arc-en-ciel → Gare du Nord',
    type: 'Aller simple',
    busId: 'B-103',
    driver: 'Paul Martin',
    distance: '11.1 km',
    duration: '30 min',
    stops: [
      { id: 's1', name: 'Départ — Maternelle Arc-en-ciel', time: '08:55', type: 'depart' },
      { id: 's2', name: 'Arrêt Place de la République', time: '09:05', type: 'stop' },
      { id: 's3', name: 'Terminus — Gare du Nord', time: '09:25', type: 'terminus' },
    ],
    students: 33,
    status: 'Suspendu',
    morningDep: '08:55',
    eveningDep: '—',
  },
];

// ─── Sous-composants ────────────────────────────────────────────────────────

const StatusBadge = ({ status }) => {
  const cfg = status === 'Actif'
    ? 'bg-emerald-50 text-emerald-700'
    : 'bg-rose-50 text-rose-600';
  return (
    <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${cfg}`}>{status}</span>
  );
};

// Affichage d'un itinéraire (ligne de temps verticale)
const RouteStops = ({ stops }) => (
  <div className="space-y-0">
    {stops.map((stop, i) => {
      const isFirst = i === 0;
      const isLast = i === stops.length - 1;
      const dotColor = isFirst ? 'bg-blue-600' : isLast ? 'bg-emerald-500' : 'bg-slate-300';
      return (
        <div key={stop.id} className="flex gap-3">
          {/* Timeline */}
          <div className="flex flex-col items-center">
            <div className={`w-3 h-3 rounded-full ${dotColor} ring-2 ring-white z-10 mt-0.5`}></div>
            {!isLast && <div className="w-0.5 bg-slate-200 flex-1 my-0.5" style={{ minHeight: 20 }}></div>}
          </div>
          {/* Contenu */}
          <div className={`pb-3 flex-1 ${isLast ? '' : ''}`}>
            <div className="flex items-center justify-between">
              <span className={`text-sm ${isFirst || isLast ? 'font-semibold text-slate-800' : 'text-slate-600'}`}>
                {stop.name}
              </span>
              <span className="text-xs text-slate-400 tabular-nums ml-3">{stop.time}</span>
            </div>
          </div>
        </div>
      );
    })}
  </div>
);

// Carte d'un itinéraire
const RouteCard = ({ route, expanded, onToggle, onTrack }) => (
  <div className={`bg-white rounded-xl border transition-all overflow-hidden ${expanded ? 'border-blue-300 shadow-sm' : 'border-slate-200 hover:border-slate-300'}`}>
    {/* En-tête de la carte */}
    <button
      className="w-full text-left px-5 py-4"
      onClick={() => onToggle(route.id)}
      aria-expanded={expanded}
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center text-sm font-bold shrink-0">
            {route.id}
          </div>
          <div>
            <div className="text-sm font-semibold text-slate-800">{route.name}</div>
            <div className="text-xs text-slate-400 mt-0.5">{route.direction}</div>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <StatusBadge status={route.status} />
          <div className="text-slate-300 text-lg">{expanded ? '▲' : '▼'}</div>
        </div>
      </div>

      {/* Méta en ligne */}
      <div className="mt-3 flex flex-wrap gap-4 text-xs text-slate-500">
        <span className="flex items-center gap-1">🚌 {route.busId} — {route.driver}</span>
        <span className="flex items-center gap-1">📏 {route.distance}</span>
        <span className="flex items-center gap-1">⏱ {route.duration}</span>
        <span className="flex items-center gap-1">👥 {route.students} élèves</span>
        <span className="flex items-center gap-1">🌅 Matin : {route.morningDep}</span>
        <span className="flex items-center gap-1">🌇 Soir : {route.eveningDep}</span>
      </div>
    </button>

    {/* Détail (accordéon) */}
    {expanded && (
      <div className="border-t border-slate-100 px-5 py-4 bg-slate-50/50">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Arrêts */}
          <div>
            <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-wide mb-3">Arrêts</h4>
            <RouteStops stops={route.stops} />
          </div>
          {/* Carte simulée */}
          <div>
            <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-wide mb-3">Aperçu itinéraire</h4>
            <div
              className="rounded-xl overflow-hidden relative flex items-center justify-center"
              style={{ height: 140, background: 'linear-gradient(135deg,#e8f4e8,#dce8dc)' }}
            >
              <svg width="100%" height="100%" viewBox="0 0 300 140" className="absolute inset-0 opacity-30">
                <line x1="20" y1="70" x2="280" y2="70" stroke="#64748b" strokeWidth="2" strokeDasharray="4"/>
              </svg>
              {route.stops.map((stop, i) => {
                const x = 20 + (i / (route.stops.length - 1)) * 260;
                const isFirst = i === 0;
                const isLast = i === route.stops.length - 1;
                return (
                  <div
                    key={stop.id}
                    className="absolute flex flex-col items-center"
                    style={{ left: `${(i / (route.stops.length - 1)) * 86 + 7}%`, top: '50%', transform: 'translate(-50%, -50%)' }}
                  >
                    <div className={`w-3 h-3 rounded-full border-2 border-white shadow ${isFirst ? 'bg-blue-600' : isLast ? 'bg-emerald-500' : 'bg-slate-400'}`}></div>
                    <div className="text-[9px] text-slate-600 mt-1 max-w-[50px] text-center leading-tight">{stop.name.split(' ')[1] || stop.name.split(' ')[0]}</div>
                  </div>
                );
              })}
              <span className="text-slate-400 text-xs">Carte Mapbox (non connectée)</span>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="flex gap-2 mt-4 pt-4 border-t border-slate-100">
          <button
            onClick={() => onTrack && onTrack(route.busId)}
            className="text-xs font-semibold text-blue-600 bg-blue-50 hover:bg-blue-100 px-3 py-2 rounded-lg transition-colors"
          >
            📡 Suivi en temps réel
          </button>
          <button className="text-xs font-semibold text-slate-600 bg-slate-100 hover:bg-slate-200 px-3 py-2 rounded-lg transition-colors">
            ✏️ Modifier l'itinéraire
          </button>
          <button className="text-xs font-semibold text-slate-600 bg-slate-100 hover:bg-slate-200 px-3 py-2 rounded-lg transition-colors">
            👥 Voir les élèves affectés
          </button>
        </div>
      </div>
    )}
  </div>
);

// ─── Composant principal ─────────────────────────────────────────────────────

/**
 * RoutesList — Gestion des itinéraires scolaires.
 *
 * Props :
 *   onTrack(busId) — navigue vers le suivi temps réel d'un bus
 */
const RoutesList = ({ onTrack }) => {
  const [search, setSearch] = useState('');
  const [expandedId, setExpandedId] = useState(null);
  const [statusFilter, setStatusFilter] = useState('Tous');

  const handleToggle = (id) => setExpandedId(prev => prev === id ? null : id);

  const filtered = MOCK_ROUTES.filter(route => {
    const s = search.toLowerCase();
    const matchSearch = !s
      || route.name.toLowerCase().includes(s)
      || route.id.toLowerCase().includes(s)
      || route.driver.toLowerCase().includes(s)
      || route.busId.toLowerCase().includes(s);
    const matchStatus = statusFilter === 'Tous' || route.status === statusFilter;
    return matchSearch && matchStatus;
  });

  const totalStudents = MOCK_ROUTES.reduce((acc, r) => acc + r.students, 0);

  return (
    <div className="min-h-screen bg-slate-50 font-sans">

      {/* En-tête */}
      <div className="bg-white border-b border-slate-200 px-6 py-5">
        <div className="max-w-screen-xl mx-auto flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-xl font-bold text-slate-800">Itinéraires & Lignes</h1>
            <p className="text-sm text-slate-500 mt-0.5">{MOCK_ROUTES.length} lignes actives — {totalStudents} élèves transportés</p>
          </div>
          <button className="text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 px-4 py-2 rounded-xl transition-colors">
            + Nouvelle ligne
          </button>
        </div>
      </div>

      <div className="max-w-screen-xl mx-auto px-6 py-6 space-y-5">

        {/* Stats rapides */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[
            { label: 'Lignes actives', value: MOCK_ROUTES.filter(r => r.status === 'Actif').length, icon: '🟢' },
            { label: 'Lignes suspendues', value: MOCK_ROUTES.filter(r => r.status === 'Suspendu').length, icon: '🔴' },
            { label: 'Élèves transportés', value: totalStudents, icon: '👥' },
            { label: 'Distance totale / jour', value: `${MOCK_ROUTES.reduce((acc, r) => acc + parseFloat(r.distance), 0).toFixed(1)} km`, icon: '📏' },
          ].map((stat, i) => (
            <div key={i} className="bg-white rounded-xl border border-slate-200 p-4">
              <div className="text-lg mb-1">{stat.icon}</div>
              <div className="text-xl font-bold text-slate-800">{stat.value}</div>
              <div className="text-xs text-slate-500 mt-0.5">{stat.label}</div>
            </div>
          ))}
        </div>

        {/* Filtres */}
        <div className="bg-white rounded-xl border border-slate-200 px-4 py-3 flex flex-wrap items-center gap-3">
          <div className="relative flex-1 min-w-48">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-sm">🔍</span>
            <input
              type="text"
              placeholder="Ligne, bus, chauffeur…"
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="w-full pl-8 pr-4 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:border-blue-400"
            />
          </div>
          {['Tous', 'Actif', 'Suspendu'].map(f => (
            <button
              key={f}
              onClick={() => setStatusFilter(f)}
              className={`text-xs px-3 py-1.5 rounded-full font-medium transition-colors ${statusFilter === f ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}
            >{f}</button>
          ))}
        </div>

        {/* Liste */}
        <div className="space-y-3">
          {filtered.length === 0 && (
            <div className="bg-white rounded-xl border border-slate-200 py-16 text-center text-slate-400 text-sm">
              Aucun itinéraire trouvé.
            </div>
          )}
          {filtered.map(route => (
            <RouteCard
              key={route.id}
              route={route}
              expanded={expandedId === route.id}
              onToggle={handleToggle}
              onTrack={onTrack}
            />
          ))}
        </div>

      </div>
    </div>
  );
};

export default RoutesList;