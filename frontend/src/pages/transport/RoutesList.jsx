import React, { useState } from 'react';
import { PageHeader, Card, Button, Badge } from '../../components/ui';
import { 
  MagnifyingGlassIcon, 
  MapIcon, 
  ChevronDownIcon, 
  ChevronUpIcon,
  SignalIcon,
  PencilSquareIcon,
  UsersIcon,
  PlusIcon
} from '@heroicons/react/24/outline';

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
  const variant = status === 'Actif' ? 'success' : 'danger';
  return (
    <Badge variant={variant}>{status}</Badge>
  );
};

// Affichage d'un itinéraire (ligne de temps verticale)
const RouteStops = ({ stops }) => (
  <div className="space-y-0">
    {stops.map((stop, i) => {
      const isFirst = i === 0;
      const isLast = i === stops.length - 1;
      const dotColor = isFirst ? 'bg-indigo-600' : isLast ? 'bg-emerald-500' : 'bg-gray-300 dark:bg-gray-600';
      return (
        <div key={stop.id} className="flex gap-3">
          {/* Timeline */}
          <div className="flex flex-col items-center">
            <div className={`w-3 h-3 rounded-full ${dotColor} ring-2 ring-white dark:ring-gray-900 z-10 mt-0.5`}></div>
            {!isLast && <div className="w-0.5 bg-gray-200 dark:bg-gray-700 flex-1 my-0.5" style={{ minHeight: 20 }}></div>}
          </div>
          {/* Contenu */}
          <div className={`pb-3 flex-1 ${isLast ? '' : ''}`}>
            <div className="flex items-center justify-between">
              <span className={`text-sm ${isFirst || isLast ? 'font-bold text-gray-800 dark:text-gray-200' : 'font-medium text-gray-600 dark:text-gray-400'}`}>
                {stop.name}
              </span>
              <span className="text-xs font-bold text-gray-400 dark:text-gray-500 tabular-nums ml-3">{stop.time}</span>
            </div>
          </div>
        </div>
      );
    })}
  </div>
);

// Carte d'un itinéraire
const RouteCard = ({ route, expanded, onToggle, onTrack }) => (
  <div className={`bg-white dark:bg-gray-800 rounded-xl border transition-all overflow-hidden ${expanded ? 'border-indigo-300 dark:border-indigo-700 shadow-sm' : 'border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600'}`}>
    {/* En-tête de la carte */}
    <button
      className="w-full text-left px-5 py-4 focus:outline-none"
      onClick={() => onToggle(route.id)}
      aria-expanded={expanded}
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 rounded-xl bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 flex items-center justify-center text-sm font-black shrink-0">
            {route.id}
          </div>
          <div>
            <div className="text-base font-bold text-gray-900 dark:text-white">{route.name}</div>
            <div className="text-sm font-medium text-gray-500 dark:text-gray-400 mt-0.5">{route.direction}</div>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <StatusBadge status={route.status} />
          <div className="text-gray-400 dark:text-gray-500 transition-transform">
            {expanded ? <ChevronUpIcon className="w-5 h-5" /> : <ChevronDownIcon className="w-5 h-5" />}
          </div>
        </div>
      </div>

      {/* Méta en ligne */}
      <div className="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-xs font-bold text-gray-500 dark:text-gray-400">
        <span className="flex items-center gap-1.5"><MapIcon className="w-4 h-4 text-gray-400" /> {route.busId} — {route.driver}</span>
        <span className="flex items-center gap-1.5"><span className="text-gray-400">📏</span> {route.distance}</span>
        <span className="flex items-center gap-1.5"><span className="text-gray-400">⏱</span> {route.duration}</span>
        <span className="flex items-center gap-1.5"><UsersIcon className="w-4 h-4 text-gray-400" /> {route.students} élèves</span>
        <span className="flex items-center gap-1.5"><span className="text-gray-400">🌅</span> Matin : {route.morningDep}</span>
        <span className="flex items-center gap-1.5"><span className="text-gray-400">🌇</span> Soir : {route.eveningDep}</span>
      </div>
    </button>

    {/* Détail (accordéon) */}
    {expanded && (
      <div className="border-t border-gray-100 dark:border-gray-700 px-5 py-5 bg-gray-50/50 dark:bg-gray-800/50">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* Arrêts */}
          <div>
            <h4 className="text-xs font-bold text-gray-400 dark:text-gray-500 uppercase tracking-wider mb-4">Arrêts</h4>
            <RouteStops stops={route.stops} />
          </div>
          {/* Carte simulée */}
          <div className="flex flex-col">
            <h4 className="text-xs font-bold text-gray-400 dark:text-gray-500 uppercase tracking-wider mb-4">Aperçu itinéraire</h4>
            <div
              className="rounded-xl overflow-hidden relative flex items-center justify-center flex-1 min-h-[140px]"
              style={{ background: 'linear-gradient(135deg,#e8f4e8,#dce8dc)' }}
            >
              <div className="absolute inset-0 dark:bg-gray-900/60 pointer-events-none z-0 mix-blend-color" />
              <svg width="100%" height="100%" viewBox="0 0 300 140" className="absolute inset-0 opacity-40 z-10">
                <line x1="20" y1="70" x2="280" y2="70" stroke="currentColor" className="text-gray-500 dark:text-gray-400" strokeWidth="2" strokeDasharray="4"/>
              </svg>
              {route.stops.map((stop, i) => {
                const isFirst = i === 0;
                const isLast = i === route.stops.length - 1;
                return (
                  <div
                    key={stop.id}
                    className="absolute flex flex-col items-center z-20"
                    style={{ left: `${(i / (route.stops.length - 1)) * 86 + 7}%`, top: '50%', transform: 'translate(-50%, -50%)' }}
                  >
                    <div className={`w-3.5 h-3.5 rounded-full border-2 border-white dark:border-gray-900 shadow ${isFirst ? 'bg-indigo-600' : isLast ? 'bg-emerald-500' : 'bg-gray-400'}`}></div>
                    <div className="text-[10px] font-bold text-gray-700 dark:text-gray-300 mt-1.5 max-w-[50px] text-center leading-tight">
                      {stop.name.split(' ')[1] || stop.name.split(' ')[0]}
                    </div>
                  </div>
                );
              })}
              <span className="absolute bottom-2 right-2 text-gray-500 dark:text-gray-400 text-xs font-medium z-20">Carte Mapbox (non connectée)</span>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="flex flex-wrap gap-3 mt-6 pt-5 border-t border-gray-100 dark:border-gray-700">
          <Button
            size="sm"
            onClick={() => onTrack && onTrack(route.busId)}
            icon={SignalIcon}
          >
            Suivi en temps réel
          </Button>
          <Button
            size="sm"
            variant="secondary"
            icon={PencilSquareIcon}
          >
            Modifier l'itinéraire
          </Button>
          <Button
            size="sm"
            variant="secondary"
            icon={UsersIcon}
          >
            Voir les élèves affectés
          </Button>
        </div>
      </div>
    )}
  </div>
);

// ─── Composant principal ─────────────────────────────────────────────────────

export default function RoutesList({ onTrack }) {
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
    <div className="space-y-6">

      <PageHeader
        title="Itinéraires & Lignes"
        subtitle={`${MOCK_ROUTES.length} lignes actives — ${totalStudents} élèves transportés`}
        action={
          <Button icon={PlusIcon}>
            Nouvelle ligne
          </Button>
        }
      />

      {/* Stats rapides */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { label: 'Lignes actives', value: MOCK_ROUTES.filter(r => r.status === 'Actif').length, icon: '🟢' },
          { label: 'Lignes suspendues', value: MOCK_ROUTES.filter(r => r.status === 'Suspendu').length, icon: '🔴' },
          { label: 'Élèves transportés', value: totalStudents, icon: '👥' },
          { label: 'Distance totale / jour', value: `${MOCK_ROUTES.reduce((acc, r) => acc + parseFloat(r.distance), 0).toFixed(1)} km`, icon: '📏' },
        ].map((stat, i) => (
          <Card key={i} className="flex flex-col gap-1 p-5">
            <div className="text-xl mb-1">{stat.icon}</div>
            <div className="text-2xl font-black text-gray-900 dark:text-white">{stat.value}</div>
            <div className="text-xs font-bold text-gray-500 dark:text-gray-400">{stat.label}</div>
          </Card>
        ))}
      </div>

      <Card>
        {/* Filtres */}
        <div className="flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-4 mb-6">
          <div className="relative flex-1 min-w-[200px]">
            <MagnifyingGlassIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              placeholder="Ligne, bus, chauffeur…"
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2 text-sm bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 text-gray-900 dark:text-white transition-colors"
            />
          </div>
          <div className="flex items-center gap-1 bg-gray-100/50 dark:bg-gray-800/50 p-1 rounded-lg">
            {['Tous', 'Actif', 'Suspendu'].map(f => (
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
        </div>

        {/* Liste */}
        <div className="space-y-4">
          {filtered.length === 0 && (
            <div className="py-16 text-center text-gray-400 dark:text-gray-500 text-sm font-bold border-2 border-dashed border-gray-100 dark:border-gray-800 rounded-xl">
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
      </Card>
    </div>
  );
}