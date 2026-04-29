import React, { useState, useCallback } from 'react';
import { PageHeader, Card, Button, Badge, Select } from '../../components/ui';
import { MagnifyingGlassIcon, SignalIcon, XMarkIcon } from '@heroicons/react/24/outline';

// ─── Données fictives ───────────────────────────────────────────────────────

const MOCK_BUSES = [
  {
    id: 'B-101', immatriculation: 'AB-123-CD', type: 'Bus 40 places',
    destination: 'Centre Ville', departure: '08:30', arrival: '09:00',
    status: 'En route', driver: 'Jean Dupont', driverPhone: '06 12 34 56 78',
    passengers: 28, capacity: 40, km: 45200, lastMaintenance: '2025-03-10', nextMaintenance: '2025-06-10',
    vehicleState: 'Bon',
  },
  {
    id: 'B-102', immatriculation: 'EF-456-GH', type: 'Minibus 30 places',
    destination: 'Aéroport', departure: '08:45', arrival: '09:30',
    status: 'Retardé', driver: 'Marie Curie', driverPhone: '06 23 45 67 89',
    passengers: 15, capacity: 30, km: 31800, lastMaintenance: '2025-02-15', nextMaintenance: '2025-05-15',
    vehicleState: 'Bon',
  },
  {
    id: 'B-103', immatriculation: 'IJ-789-KL', type: 'Bus 40 places',
    destination: 'Gare du Nord', departure: '09:00', arrival: '09:25',
    status: 'En route', driver: 'Paul Martin', driverPhone: '06 34 56 78 90',
    passengers: 33, capacity: 40, km: 62400, lastMaintenance: '2025-01-20', nextMaintenance: '2025-04-20',
    vehicleState: 'À réviser',
  },
  {
    id: 'B-104', immatriculation: 'MN-012-OP', type: 'Bus 35 places',
    destination: 'Zone Industrielle', departure: '09:15', arrival: '09:55',
    status: 'À l\'arrêt', driver: 'Sophie Bernard', driverPhone: '06 45 67 89 01',
    passengers: 22, capacity: 35, km: 28900, lastMaintenance: '2025-04-01', nextMaintenance: '2025-07-01',
    vehicleState: 'Bon',
  },
  {
    id: 'B-105', immatriculation: 'QR-345-ST', type: 'Bus 40 places',
    destination: 'Université', departure: '09:30', arrival: '10:05',
    status: 'Retardé', driver: 'Lucas Petit', driverPhone: '06 56 78 90 12',
    passengers: 18, capacity: 40, km: 55100, lastMaintenance: '2025-03-25', nextMaintenance: '2025-06-25',
    vehicleState: 'Bon',
  },
  {
    id: 'B-106', immatriculation: 'UV-678-WX', type: 'Minibus 30 places',
    destination: 'Quartier Sud', departure: '09:45', arrival: '10:15',
    status: 'Immobilisé', driver: '—', driverPhone: '—',
    passengers: 0, capacity: 30, km: 18700, lastMaintenance: '2024-12-05', nextMaintenance: '2025-03-05',
    vehicleState: 'En panne',
  },
];

// ─── Constantes de style ────────────────────────────────────────────────────

const STATUS_CFG = {
  'En route':   { variant: 'success', text: 'En route' },
  'Retardé':    { variant: 'danger',  text: 'Retardé' },
  'À l\'arrêt': { variant: 'warning', text: 'À l\'arrêt' },
  'Immobilisé': { variant: 'default', text: 'Immobilisé' },
};

const VEHICLE_STATE_CFG = {
  'Bon':        { text: 'text-emerald-600 dark:text-emerald-400', bg: 'bg-emerald-50 dark:bg-emerald-900/30' },
  'À réviser':  { text: 'text-amber-600 dark:text-amber-400',   bg: 'bg-amber-50 dark:bg-amber-900/30' },
  'En panne':   { text: 'text-rose-600 dark:text-rose-400',    bg: 'bg-rose-50 dark:bg-rose-900/30' },
};

// ─── Sous-composants ────────────────────────────────────────────────────────

const OccupancyBar = ({ passengers, capacity }) => {
  const pct = capacity > 0 ? Math.round((passengers / capacity) * 100) : 0;
  const color = pct >= 90 ? 'bg-rose-500' : pct >= 70 ? 'bg-amber-400' : 'bg-emerald-400';
  return (
    <div className="flex items-center gap-2">
      <div className="flex-1 bg-gray-100 dark:bg-gray-800 rounded-full h-2 overflow-hidden">
        <div className={`h-2 rounded-full transition-all ${color}`} style={{ width: `${pct}%` }}></div>
      </div>
      <span className="text-xs font-medium text-gray-400 dark:text-gray-500 tabular-nums w-12 text-right">{passengers}/{capacity}</span>
    </div>
  );
};

// Modale détail bus
const BusDetailModal = ({ bus, onClose, onTrack }) => {
  if (!bus) return null;
  const sc = STATUS_CFG[bus.status] || STATUS_CFG['À l\'arrêt'];
  const vc = VEHICLE_STATE_CFG[bus.vehicleState] || VEHICLE_STATE_CFG['Bon'];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" onClick={onClose}>
      <div className="absolute inset-0 bg-gray-900/60 dark:bg-gray-950/80 backdrop-blur-sm"></div>
      <div
        className="relative bg-white dark:bg-gray-900 rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden border border-gray-100 dark:border-gray-800"
        onClick={e => e.stopPropagation()}
      >
        {/* En-tête */}
        <div className="bg-gradient-to-r from-indigo-600 to-indigo-700 px-6 py-5 text-white">
          <div className="flex items-start justify-between">
            <div>
              <div className="flex items-center gap-3 mb-1">
                <span className="text-2xl font-black">{bus.id}</span>
                <Badge variant={sc.variant}>{sc.text}</Badge>
              </div>
              <div className="text-indigo-200 font-medium text-sm">{bus.type} — {bus.immatriculation}</div>
            </div>
            <button onClick={onClose} className="text-indigo-200 hover:text-white p-1 rounded-lg hover:bg-indigo-500/30 transition-colors">
              <XMarkIcon className="w-6 h-6" />
            </button>
          </div>
        </div>

        <div className="p-6 space-y-5">
          {/* Chauffeur */}
          <div>
            <h4 className="text-xs font-bold text-gray-400 dark:text-gray-500 uppercase tracking-wider mb-2">Chauffeur</h4>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-indigo-50 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-400 flex items-center justify-center font-bold text-sm">
                {bus.driver.split(' ').map(n => n[0]).join('').slice(0, 2)}
              </div>
              <div>
                <div className="text-sm font-bold text-gray-900 dark:text-white">{bus.driver}</div>
                <div className="text-xs font-medium text-gray-500 dark:text-gray-400">{bus.driverPhone}</div>
              </div>
            </div>
          </div>

          {/* Trajet */}
          <div>
            <h4 className="text-xs font-bold text-gray-400 dark:text-gray-500 uppercase tracking-wider mb-2">Trajet du jour</h4>
            <div className="bg-gray-50 dark:bg-gray-800/50 rounded-xl p-4 grid grid-cols-3 gap-3 text-center border border-gray-100 dark:border-gray-800">
              <div>
                <div className="text-xs font-bold text-gray-400 dark:text-gray-500 mb-1">Départ</div>
                <div className="text-base font-black text-gray-900 dark:text-white">{bus.departure}</div>
              </div>
              <div className="flex items-center justify-center text-gray-300 dark:text-gray-600 text-xl font-bold">→</div>
              <div>
                <div className="text-xs font-bold text-gray-400 dark:text-gray-500 mb-1">Arrivée</div>
                <div className="text-base font-black text-gray-900 dark:text-white">{bus.arrival}</div>
              </div>
            </div>
            <div className="mt-2 text-sm font-bold text-gray-600 dark:text-gray-400 text-center">→ {bus.destination}</div>
          </div>

          {/* Occupation */}
          <div>
            <h4 className="text-xs font-bold text-gray-400 dark:text-gray-500 uppercase tracking-wider mb-2">Occupation</h4>
            <OccupancyBar passengers={bus.passengers} capacity={bus.capacity} />
          </div>

          {/* Véhicule */}
          <div className="grid grid-cols-2 gap-3">
            <div className="bg-gray-50 dark:bg-gray-800/50 rounded-xl p-3 border border-gray-100 dark:border-gray-800">
              <div className="text-xs font-bold text-gray-400 dark:text-gray-500 mb-1">Kilométrage</div>
              <div className="text-sm font-bold text-gray-700 dark:text-gray-300">{bus.km.toLocaleString('fr-FR')} km</div>
            </div>
            <div className="bg-gray-50 dark:bg-gray-800/50 rounded-xl p-3 border border-gray-100 dark:border-gray-800">
              <div className="text-xs font-bold text-gray-400 dark:text-gray-500 mb-1">État du véhicule</div>
              <div className={`text-sm font-bold ${vc.text}`}>{bus.vehicleState}</div>
            </div>
            <div className="bg-gray-50 dark:bg-gray-800/50 rounded-xl p-3 border border-gray-100 dark:border-gray-800">
              <div className="text-xs font-bold text-gray-400 dark:text-gray-500 mb-1">Dernière révision</div>
              <div className="text-sm font-bold text-gray-700 dark:text-gray-300">{bus.lastMaintenance}</div>
            </div>
            <div className="bg-gray-50 dark:bg-gray-800/50 rounded-xl p-3 border border-gray-100 dark:border-gray-800">
              <div className="text-xs font-bold text-gray-400 dark:text-gray-500 mb-1">Prochaine révision</div>
              <div className="text-sm font-bold text-gray-700 dark:text-gray-300">{bus.nextMaintenance}</div>
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-3 pt-2">
            <Button
              className="flex-1 justify-center"
              onClick={() => onTrack(bus.id)}
              icon={SignalIcon}
            >
              Suivre en direct
            </Button>
            <Button
              className="flex-1 justify-center"
              variant="secondary"
              onClick={onClose}
            >
              Fermer
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

// ─── Composant principal ─────────────────────────────────────────────────────

export default function BusesList({ onTrack }) {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('Tous');
  const [sortBy, setSortBy] = useState('id');
  const [selectedBus, setSelectedBus] = useState(null);

  const handleTrack = useCallback((id) => {
    setSelectedBus(null);
    if (onTrack) onTrack(id);
  }, [onTrack]);

  // Filtrage + tri
  const filtered = MOCK_BUSES
    .filter(bus => {
      const s = search.toLowerCase();
      const matchSearch = !s
        || bus.id.toLowerCase().includes(s)
        || bus.driver.toLowerCase().includes(s)
        || bus.destination.toLowerCase().includes(s)
        || bus.immatriculation.toLowerCase().includes(s);
      const matchStatus = statusFilter === 'Tous' || bus.status === statusFilter;
      return matchSearch && matchStatus;
    })
    .sort((a, b) => {
      if (sortBy === 'id') return a.id.localeCompare(b.id);
      if (sortBy === 'driver') return a.driver.localeCompare(b.driver);
      if (sortBy === 'departure') return a.departure.localeCompare(b.departure);
      return 0;
    });

  const counts = MOCK_BUSES.reduce((acc, b) => {
    acc[b.status] = (acc[b.status] || 0) + 1;
    return acc;
  }, {});

  return (
    <div className="space-y-6">

      <PageHeader
        title="Gestion des Bus"
        subtitle={`Flotte de ${MOCK_BUSES.length} véhicules — ${counts['En route'] || 0} en route`}
      />

      {/* Résumé statuts */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {Object.entries({
          'En route': { color: 'emerald', icon: '🟢' },
          'Retardé': { color: 'rose', icon: '🔴' },
          'À l\'arrêt': { color: 'amber', icon: '🟡' },
          'Immobilisé': { color: 'slate', icon: '⚫' },
        }).map(([status, { icon }]) => (
          <button
            key={status}
            onClick={() => setStatusFilter(statusFilter === status ? 'Tous' : status)}
            className={`rounded-xl border p-4 text-left transition-all ${statusFilter === status ? 'border-indigo-400 dark:border-indigo-600 bg-indigo-50 dark:bg-indigo-900/20 ring-2 ring-indigo-200 dark:ring-indigo-800' : 'border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 hover:border-gray-300 dark:hover:border-gray-700 shadow-sm'}`}
          >
            <div className="text-lg mb-1">{icon}</div>
            <div className="text-lg font-black text-gray-900 dark:text-white">{counts[status] || 0}</div>
            <div className="text-xs font-bold text-gray-500 dark:text-gray-400">{status}</div>
          </button>
        ))}
      </div>

      <Card>
        {/* Barre de recherche et filtres */}
        <div className="flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-4 mb-6">
          <div className="flex-1 min-w-[200px] relative">
            <MagnifyingGlassIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              placeholder="ID, chauffeur, destination, immatriculation…"
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2 text-sm bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 text-gray-900 dark:text-white transition-colors"
            />
          </div>
          <Select
            value={sortBy}
            onChange={e => setSortBy(e.target.value)}
            options={[
              { value: 'id', label: 'Trier par ID' },
              { value: 'driver', label: 'Trier par chauffeur' },
              { value: 'departure', label: 'Trier par départ' }
            ]}
          />
          <span className="text-xs font-bold text-gray-400 dark:text-gray-500">{filtered.length} résultat(s)</span>
        </div>

        {/* Liste des bus */}
        <div className="space-y-4">
          {filtered.length === 0 && (
            <div className="py-16 text-center text-gray-400 dark:text-gray-500 text-sm font-bold border-2 border-dashed border-gray-100 dark:border-gray-800 rounded-xl">
              Aucun bus trouvé.
            </div>
          )}
          {filtered.map(bus => {
            const sc = STATUS_CFG[bus.status] || STATUS_CFG['À l\'arrêt'];
            const vc = VEHICLE_STATE_CFG[bus.vehicleState] || VEHICLE_STATE_CFG['Bon'];
            const occ = bus.capacity > 0 ? Math.round((bus.passengers / bus.capacity) * 100) : 0;
            const occColor = occ >= 90 ? 'bg-rose-500' : occ >= 70 ? 'bg-amber-400' : 'bg-emerald-400';

            return (
              <div
                key={bus.id}
                className="bg-white dark:bg-gray-800/50 rounded-xl border border-gray-200 dark:border-gray-700 hover:border-indigo-300 dark:hover:border-indigo-700 hover:shadow-md transition-all overflow-hidden cursor-pointer group"
                onClick={() => setSelectedBus(bus)}
              >
                <div className="flex flex-wrap items-center gap-6 p-5">
                  {/* ID + statut */}
                  <div className="flex flex-col gap-2 min-w-[100px]">
                    <div className="text-xl font-black text-gray-900 dark:text-white">{bus.id}</div>
                    <Badge variant={sc.variant} className="w-fit">{sc.text}</Badge>
                  </div>

                  {/* Infos trajet */}
                  <div className="flex-1 min-w-[160px] space-y-1.5 border-l border-gray-100 dark:border-gray-700 pl-6">
                    <div className="text-sm font-bold text-gray-800 dark:text-gray-200 flex items-center gap-2 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                      <span className="text-gray-400 dark:text-gray-500 text-xs font-bold">→</span> {bus.destination}
                    </div>
                    <div className="text-xs font-medium text-gray-400 dark:text-gray-500">{bus.type} · {bus.immatriculation}</div>
                    <div className="text-xs text-gray-500 dark:text-gray-400 font-bold">
                      {bus.driver}
                    </div>
                  </div>

                  {/* Horaires */}
                  <div className="flex items-center gap-4 text-center border-l border-gray-100 dark:border-gray-700 pl-6">
                    <div>
                      <div className="text-base font-black text-gray-900 dark:text-white">{bus.departure}</div>
                      <div className="text-xs font-bold text-gray-400 dark:text-gray-500 mt-0.5">Départ</div>
                    </div>
                    <div className="text-gray-300 dark:text-gray-600 font-bold">→</div>
                    <div>
                      <div className="text-base font-black text-gray-900 dark:text-white">{bus.arrival}</div>
                      <div className="text-xs font-bold text-gray-400 dark:text-gray-500 mt-0.5">Arrivée</div>
                    </div>
                  </div>

                  {/* Occupation */}
                  <div className="min-w-[120px] flex flex-col gap-2 justify-center border-l border-gray-100 dark:border-gray-700 pl-6">
                    <div className="flex items-center justify-between text-xs font-bold">
                      <span className="text-gray-400 dark:text-gray-500">Occupation</span>
                      <span className="text-gray-600 dark:text-gray-300">{occ}%</span>
                    </div>
                    <div className="w-full bg-gray-100 dark:bg-gray-800 rounded-full h-2 overflow-hidden">
                      <div className={`h-2 rounded-full ${occColor}`} style={{ width: `${occ}%` }}></div>
                    </div>
                    <div className="text-xs font-medium text-gray-400 dark:text-gray-500 text-right">{bus.passengers}/{bus.capacity} passagers</div>
                  </div>

                  {/* État véhicule */}
                  <div className={`flex flex-col items-center justify-center text-xs font-bold px-3 py-2 rounded-lg border border-transparent ${vc.bg} ${vc.text} ml-auto`}>
                    {bus.vehicleState}
                  </div>

                  {/* Bouton tracker */}
                  <div className="flex items-center pl-2">
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={e => { e.stopPropagation(); handleTrack(bus.id); }}
                      disabled={bus.status === 'Immobilisé'}
                      icon={SignalIcon}
                    >
                      Suivre
                    </Button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </Card>

      {/* Modale détail */}
      {selectedBus && (
        <BusDetailModal
          bus={selectedBus}
          onClose={() => setSelectedBus(null)}
          onTrack={handleTrack}
        />
      )}
    </div>
  );
}