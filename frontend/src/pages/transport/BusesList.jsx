import React, { useState, useCallback } from 'react';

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
  'En route':   { bg: 'bg-emerald-50', text: 'text-emerald-700', dot: 'bg-emerald-500', border: 'border-emerald-200' },
  'Retardé':    { bg: 'bg-rose-50',    text: 'text-rose-700',    dot: 'bg-rose-500',    border: 'border-rose-200' },
  'À l\'arrêt': { bg: 'bg-amber-50',   text: 'text-amber-700',   dot: 'bg-amber-400',   border: 'border-amber-200' },
  'Immobilisé': { bg: 'bg-slate-100',  text: 'text-slate-500',   dot: 'bg-slate-400',   border: 'border-slate-200' },
};

const VEHICLE_STATE_CFG = {
  'Bon':        { text: 'text-emerald-600', bg: 'bg-emerald-50' },
  'À réviser':  { text: 'text-amber-600',   bg: 'bg-amber-50' },
  'En panne':   { text: 'text-rose-600',    bg: 'bg-rose-50' },
};

// ─── Sous-composants ────────────────────────────────────────────────────────

const OccupancyBar = ({ passengers, capacity }) => {
  const pct = capacity > 0 ? Math.round((passengers / capacity) * 100) : 0;
  const color = pct >= 90 ? 'bg-rose-500' : pct >= 70 ? 'bg-amber-400' : 'bg-emerald-400';
  return (
    <div className="flex items-center gap-2">
      <div className="flex-1 bg-slate-100 rounded-full h-2">
        <div className={`h-2 rounded-full transition-all ${color}`} style={{ width: `${pct}%` }}></div>
      </div>
      <span className="text-xs text-slate-400 tabular-nums w-12 text-right">{passengers}/{capacity}</span>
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
      <div className="absolute inset-0 bg-black/30 backdrop-blur-sm"></div>
      <div
        className="relative bg-white rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden"
        onClick={e => e.stopPropagation()}
      >
        {/* En-tête */}
        <div className="bg-gradient-to-r from-blue-600 to-blue-700 px-6 py-5 text-white">
          <div className="flex items-start justify-between">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="text-2xl font-bold">{bus.id}</span>
                <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${sc.bg} ${sc.text}`}>
                  {bus.status}
                </span>
              </div>
              <div className="text-blue-200 text-sm">{bus.type} — {bus.immatriculation}</div>
            </div>
            <button onClick={onClose} className="text-blue-200 hover:text-white text-2xl leading-none mt-0.5">&times;</button>
          </div>
        </div>

        <div className="p-6 space-y-5">
          {/* Chauffeur */}
          <div>
            <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-wide mb-2">Chauffeur</h4>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center font-bold text-sm">
                {bus.driver.split(' ').map(n => n[0]).join('').slice(0, 2)}
              </div>
              <div>
                <div className="text-sm font-semibold text-slate-800">{bus.driver}</div>
                <div className="text-xs text-slate-400">{bus.driverPhone}</div>
              </div>
            </div>
          </div>

          {/* Trajet */}
          <div>
            <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-wide mb-2">Trajet du jour</h4>
            <div className="bg-slate-50 rounded-xl p-4 grid grid-cols-3 gap-3 text-center">
              <div>
                <div className="text-xs text-slate-400 mb-1">Départ</div>
                <div className="text-base font-bold text-slate-800">{bus.departure}</div>
              </div>
              <div className="flex items-center justify-center text-slate-300 text-xl">→</div>
              <div>
                <div className="text-xs text-slate-400 mb-1">Arrivée</div>
                <div className="text-base font-bold text-slate-800">{bus.arrival}</div>
              </div>
            </div>
            <div className="mt-2 text-sm text-slate-600 text-center">→ {bus.destination}</div>
          </div>

          {/* Occupation */}
          <div>
            <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-wide mb-2">Occupation</h4>
            <OccupancyBar passengers={bus.passengers} capacity={bus.capacity} />
          </div>

          {/* Véhicule */}
          <div className="grid grid-cols-2 gap-3">
            <div className="bg-slate-50 rounded-xl p-3">
              <div className="text-xs text-slate-400 mb-1">Kilométrage</div>
              <div className="text-sm font-semibold text-slate-700">{bus.km.toLocaleString('fr-FR')} km</div>
            </div>
            <div className="bg-slate-50 rounded-xl p-3">
              <div className="text-xs text-slate-400 mb-1">État du véhicule</div>
              <div className={`text-sm font-semibold ${vc.text}`}>{bus.vehicleState}</div>
            </div>
            <div className="bg-slate-50 rounded-xl p-3">
              <div className="text-xs text-slate-400 mb-1">Dernière révision</div>
              <div className="text-sm font-semibold text-slate-700">{bus.lastMaintenance}</div>
            </div>
            <div className="bg-slate-50 rounded-xl p-3">
              <div className="text-xs text-slate-400 mb-1">Prochaine révision</div>
              <div className="text-sm font-semibold text-slate-700">{bus.nextMaintenance}</div>
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-3 pt-1">
            <button
              onClick={() => onTrack(bus.id)}
              className="flex-1 bg-blue-600 text-white text-sm font-semibold py-2.5 rounded-xl hover:bg-blue-700 active:scale-[0.98] transition-all"
            >
              📡 Suivre en direct
            </button>
            <button
              onClick={onClose}
              className="flex-1 bg-slate-100 text-slate-700 text-sm font-semibold py-2.5 rounded-xl hover:bg-slate-200 transition-all"
            >
              Fermer
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

// ─── Composant principal ─────────────────────────────────────────────────────

/**
 * BusesList — Gestion complète de la flotte de bus.
 *
 * Props :
 *   onTrack(busId) — navigue vers le suivi temps réel d'un bus
 */
const BusesList = ({ onTrack }) => {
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
    <div className="min-h-screen bg-slate-50 font-sans">

      {/* En-tête page */}
      <div className="bg-white border-b border-slate-200 px-6 py-5">
        <div className="max-w-screen-xl mx-auto">
          <h1 className="text-xl font-bold text-slate-800">Gestion des Bus</h1>
          <p className="text-sm text-slate-500 mt-0.5">Flotte de {MOCK_BUSES.length} véhicules — {counts['En route'] || 0} en route</p>
        </div>
      </div>

      <div className="max-w-screen-xl mx-auto px-6 py-6 space-y-5">

        {/* Résumé statuts */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {Object.entries({
            'En route': { color: 'emerald', icon: '🟢' },
            'Retardé': { color: 'rose', icon: '🔴' },
            'À l\'arrêt': { color: 'amber', icon: '🟡' },
            'Immobilisé': { color: 'slate', icon: '⚫' },
          }).map(([status, { icon }]) => (
            <button
              key={status}
              onClick={() => setStatusFilter(statusFilter === status ? 'Tous' : status)}
              className={`rounded-xl border p-4 text-left transition-all ${statusFilter === status ? 'border-blue-400 bg-blue-50 ring-2 ring-blue-200' : 'border-slate-200 bg-white hover:border-slate-300'}`}
            >
              <div className="text-lg mb-1">{icon}</div>
              <div className="text-lg font-bold text-slate-800">{counts[status] || 0}</div>
              <div className="text-xs text-slate-500">{status}</div>
            </button>
          ))}
        </div>

        {/* Barre de recherche et filtres */}
        <div className="bg-white rounded-xl border border-slate-200 px-4 py-3 flex flex-wrap items-center gap-3">
          <div className="relative flex-1 min-w-48">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-sm">🔍</span>
            <input
              type="text"
              placeholder="ID, chauffeur, destination, immatriculation…"
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="w-full pl-8 pr-4 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:border-blue-400 focus:ring-1 focus:ring-blue-200"
            />
          </div>
          <select
            value={sortBy}
            onChange={e => setSortBy(e.target.value)}
            className="text-sm border border-slate-200 rounded-lg px-3 py-2 bg-slate-50 focus:outline-none focus:border-blue-400"
          >
            <option value="id">Trier par ID</option>
            <option value="driver">Trier par chauffeur</option>
            <option value="departure">Trier par départ</option>
          </select>
          <span className="text-xs text-slate-400">{filtered.length} résultat(s)</span>
        </div>

        {/* Liste des bus */}
        <div className="space-y-3">
          {filtered.length === 0 && (
            <div className="bg-white rounded-xl border border-slate-200 py-16 text-center text-slate-400 text-sm">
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
                className="bg-white rounded-xl border border-slate-200 hover:border-blue-300 hover:shadow-sm transition-all overflow-hidden cursor-pointer"
                onClick={() => setSelectedBus(bus)}
              >
                <div className="flex flex-wrap items-start gap-4 p-4">
                  {/* ID + statut */}
                  <div className="flex flex-col gap-1.5 min-w-[80px]">
                    <div className="text-lg font-bold text-slate-800">{bus.id}</div>
                    <span className={`inline-flex items-center gap-1.5 text-xs font-medium px-2 py-0.5 rounded-full ${sc.bg} ${sc.text} w-fit`}>
                      <span className={`w-1.5 h-1.5 rounded-full ${sc.dot}`}></span>
                      {bus.status}
                    </span>
                  </div>

                  {/* Infos trajet */}
                  <div className="flex-1 min-w-[160px] space-y-1">
                    <div className="text-sm font-semibold text-slate-700 flex items-center gap-2">
                      <span className="text-slate-400 text-xs">→</span> {bus.destination}
                    </div>
                    <div className="text-xs text-slate-400">{bus.type} · {bus.immatriculation}</div>
                    <div className="text-xs text-slate-500">
                      <span className="font-medium">{bus.driver}</span>
                    </div>
                  </div>

                  {/* Horaires */}
                  <div className="flex items-center gap-3 text-center">
                    <div>
                      <div className="text-base font-bold text-slate-800">{bus.departure}</div>
                      <div className="text-xs text-slate-400">Départ</div>
                    </div>
                    <div className="text-slate-300">→</div>
                    <div>
                      <div className="text-base font-bold text-slate-800">{bus.arrival}</div>
                      <div className="text-xs text-slate-400">Arrivée</div>
                    </div>
                  </div>

                  {/* Occupation */}
                  <div className="min-w-[100px] flex flex-col gap-1.5 justify-center">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-slate-400">Occupation</span>
                      <span className="font-semibold text-slate-600">{occ}%</span>
                    </div>
                    <div className="w-full bg-slate-100 rounded-full h-2">
                      <div className={`h-2 rounded-full ${occColor}`} style={{ width: `${occ}%` }}></div>
                    </div>
                    <div className="text-xs text-slate-400 text-right">{bus.passengers}/{bus.capacity} passagers</div>
                  </div>

                  {/* État véhicule */}
                  <div className={`flex flex-col items-center justify-center text-xs font-semibold px-3 py-2 rounded-xl ${vc.bg} ${vc.text}`}>
                    {bus.vehicleState}
                  </div>

                  {/* Bouton tracker */}
                  <div className="flex items-center">
                    <button
                      onClick={e => { e.stopPropagation(); handleTrack(bus.id); }}
                      disabled={bus.status === 'Immobilisé'}
                      className="text-xs font-semibold text-blue-600 hover:text-white bg-blue-50 hover:bg-blue-600 px-3 py-2 rounded-lg transition-all disabled:opacity-40 disabled:cursor-not-allowed"
                    >
                      📡 Suivre
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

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
};

export default BusesList;