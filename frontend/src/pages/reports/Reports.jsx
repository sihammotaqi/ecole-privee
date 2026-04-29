import React, { useState, useMemo } from 'react';
import { PageHeader, Card, Button, Badge, Select } from '../../components/ui';
import {
  MagnifyingGlassIcon,
  ArrowDownTrayIcon,
  EyeIcon,
  FunnelIcon,
  DocumentTextIcon,
  PlusIcon
} from '@heroicons/react/24/outline';

// ─── Mock Data ────────────────────────────────────────────────────────────────
const REPORTS = [
  { id: 1, title: 'Rapport Mensuel – Avril 2025', type: 'Financier', status: 'Publié', date: '2025-04-30', size: '2.4 MB', author: 'Admin' },
  { id: 2, title: 'Rapport Trimestriel Q1 2025', type: 'Financier', status: 'Publié', date: '2025-03-31', size: '5.1 MB', author: 'Admin' },
  { id: 3, title: 'Performance Étudiants – Mars 2025', type: 'Étudiant', status: 'Publié', date: '2025-03-28', size: '1.8 MB', author: 'Directeur' },
  { id: 4, title: 'Rapport de Présence – Semaine 15', type: 'Étudiant', status: 'Brouillon', date: '2025-04-14', size: '0.9 MB', author: 'Directeur' },
  { id: 5, title: 'Audit Interne – Février 2025', type: 'Audit', status: 'Archivé', date: '2025-02-28', size: '3.7 MB', author: 'Auditeur' },
  { id: 6, title: 'Bilan Annuel 2024', type: 'Financier', status: 'Publié', date: '2025-01-15', size: '8.2 MB', author: 'Admin' },
  { id: 7, title: 'Statistiques d\'Inscription 2025', type: 'Étudiant', status: 'Publié', date: '2025-02-10', size: '1.2 MB', author: 'Registrar' },
  { id: 8, title: 'Rapport d\'Activité – Mars 2025', type: 'Audit', status: 'Brouillon', date: '2025-03-31', size: '2.0 MB', author: 'Manager' },
];

const TYPE_COLORS = {
  'Financier': { bg: 'bg-emerald-100 dark:bg-emerald-900/30', text: 'text-emerald-700 dark:text-emerald-400', dot: 'bg-emerald-500 dark:bg-emerald-400' },
  'Étudiant':  { bg: 'bg-indigo-100 dark:bg-indigo-900/30',    text: 'text-indigo-700 dark:text-indigo-400',    dot: 'bg-indigo-500 dark:bg-indigo-400'    },
  'Audit':     { bg: 'bg-amber-100 dark:bg-amber-900/30',   text: 'text-amber-700 dark:text-amber-400',   dot: 'bg-amber-500 dark:bg-amber-400'   },
};

const STATUS_VARIANTS = {
  'Publié':   'success',
  'Brouillon': 'secondary',
  'Archivé':  'danger',
};

// ─── Stat Card ─────────────────────────────────────────────────────────────────
const StatCard = ({ label, value, sub, accentClass }) => (
  <Card className="flex flex-col">
    <p className="text-xs font-bold uppercase tracking-widest text-gray-400 dark:text-gray-500 mb-2">{label}</p>
    <p className={`text-3xl font-black ${accentClass} mb-1`}>{value}</p>
    <p className="text-xs font-medium text-gray-500 dark:text-gray-400">{sub}</p>
  </Card>
);

// ─── Main Component ────────────────────────────────────────────────────────────
export default function Reports() {
  const [search, setSearch]     = useState('');
  const [typeFilter, setType]   = useState('Tous');
  const [statusFilter, setStatus] = useState('Tous');

  const types    = ['Tous', ...new Set(REPORTS.map(r => r.type))];
  const statuses = ['Tous', ...new Set(REPORTS.map(r => r.status))];

  const filtered = useMemo(() => REPORTS.filter(r => {
    const matchSearch = r.title.toLowerCase().includes(search.toLowerCase()) ||
                        r.author.toLowerCase().includes(search.toLowerCase());
    const matchType   = typeFilter   === 'Tous' || r.type   === typeFilter;
    const matchStatus = statusFilter === 'Tous' || r.status === statusFilter;
    return matchSearch && matchType && matchStatus;
  }), [search, typeFilter, statusFilter]);

  const stats = {
    total:    REPORTS.length,
    publie:   REPORTS.filter(r => r.status === 'Publié').length,
    brouillon:REPORTS.filter(r => r.status === 'Brouillon').length,
    archive:  REPORTS.filter(r => r.status === 'Archivé').length,
  };

  return (
    <div className="space-y-6">
      {/* ── Header ── */}
      <PageHeader
        title="Rapports"
        subtitle="Gestion et consultation de tous les rapports"
        action={
          <Button icon={PlusIcon}>
            Nouveau rapport
          </Button>
        }
      />

      {/* ── Stats ── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Total"     value={stats.total}     sub="Tous types confondus" accentClass="text-gray-900 dark:text-white" />
        <StatCard label="Publiés"   value={stats.publie}    sub="Accessibles"          accentClass="text-emerald-600 dark:text-emerald-400" />
        <StatCard label="Brouillons"value={stats.brouillon} sub="En cours de rédaction" accentClass="text-amber-500 dark:text-amber-400" />
        <StatCard label="Archivés"  value={stats.archive}   sub="Hors ligne"            accentClass="text-rose-500 dark:text-rose-400" />
      </div>

      <Card>
        {/* ── Filters ── */}
        <div className="flex flex-col sm:flex-row gap-4 mb-6">
          {/* Search */}
          <div className="relative flex-1">
            <MagnifyingGlassIcon className="absolute inset-y-0 left-3 my-auto w-5 h-5 text-gray-400 pointer-events-none" />
            <input
              type="text"
              placeholder="Rechercher un rapport…"
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 transition-all text-sm text-gray-900 dark:text-white"
            />
          </div>
          {/* Type filter */}
          <div className="relative w-full sm:w-48">
            <FunnelIcon className="absolute inset-y-0 left-3 my-auto w-5 h-5 text-gray-400 pointer-events-none" />
            <select
              value={typeFilter}
              onChange={e => setType(e.target.value)}
              className="w-full pl-10 pr-8 py-2 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 transition-all text-sm text-gray-900 dark:text-white appearance-none cursor-pointer"
            >
              {types.map(t => <option key={t} value={t}>{t}</option>)}
            </select>
          </div>
          {/* Status filter */}
          <div className="w-full sm:w-48">
            <Select
              value={statusFilter}
              onChange={e => setStatus(e.target.value)}
              options={statuses.map(s => ({ value: s, label: s }))}
            />
          </div>
        </div>

        {/* ── Table ── */}
        <div className="overflow-hidden border border-gray-100 dark:border-gray-700 rounded-xl">
          <div className="px-5 py-4 border-b border-gray-100 dark:border-gray-700 bg-gray-50/50 dark:bg-gray-800/50 flex items-center justify-between">
            <span className="text-sm font-bold text-gray-700 dark:text-gray-300">
              {filtered.length} rapport{filtered.length > 1 ? 's' : ''}
            </span>
          </div>

          {/* Desktop table */}
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead>
                <tr className="border-b border-gray-100 dark:border-gray-700 bg-gray-50/50 dark:bg-gray-800/50">
                  {['Rapport', 'Type', 'Statut', 'Date', 'Taille', 'Auteur', ''].map(h => (
                    <th key={h} className="px-5 py-3 text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
                {filtered.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="text-center py-12 text-gray-400 dark:text-gray-500 text-sm font-bold">
                      Aucun rapport trouvé.
                    </td>
                  </tr>
                ) : filtered.map(r => {
                  const tc = TYPE_COLORS[r.type] || TYPE_COLORS['Audit'];
                  const statusVariant = STATUS_VARIANTS[r.status] || 'secondary';
                  return (
                    <tr key={r.id} className="hover:bg-gray-50/60 dark:hover:bg-gray-800/60 transition-colors">
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <div className="p-2 bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 rounded-lg">
                            <DocumentTextIcon className="w-5 h-5" />
                          </div>
                          <span className="font-bold text-gray-900 dark:text-white leading-tight">{r.title}</span>
                        </div>
                      </td>
                      <td className="px-5 py-4">
                        <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold ${tc.bg} ${tc.text}`}>
                          <span className={`w-1.5 h-1.5 rounded-full ${tc.dot}`} />
                          {r.type}
                        </span>
                      </td>
                      <td className="px-5 py-4">
                        <Badge variant={statusVariant}>{r.status}</Badge>
                      </td>
                      <td className="px-5 py-4 font-bold text-gray-500 dark:text-gray-400 tabular-nums">{r.date}</td>
                      <td className="px-5 py-4 font-bold text-gray-400 dark:text-gray-500 tabular-nums">{r.size}</td>
                      <td className="px-5 py-4 font-medium text-gray-500 dark:text-gray-400">{r.author}</td>
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-2 justify-end">
                          <button aria-label="Voir" className="p-1.5 text-gray-400 hover:text-gray-900 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors">
                            <EyeIcon className="w-5 h-5" />
                          </button>
                          <button aria-label="Télécharger" className="p-1.5 text-gray-400 hover:text-gray-900 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors">
                            <ArrowDownTrayIcon className="w-5 h-5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Mobile cards */}
          <div className="md:hidden divide-y divide-gray-100 dark:divide-gray-700">
            {filtered.length === 0 ? (
              <p className="text-center py-10 text-gray-400 dark:text-gray-500 text-sm font-bold">Aucun rapport trouvé.</p>
            ) : filtered.map(r => {
              const tc = TYPE_COLORS[r.type] || TYPE_COLORS['Audit'];
              const statusVariant = STATUS_VARIANTS[r.status] || 'secondary';
              return (
                <div key={r.id} className="p-4 space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <p className="font-bold text-gray-900 dark:text-white text-sm leading-snug">{r.title}</p>
                    <Badge variant={statusVariant}>{r.status}</Badge>
                  </div>
                  <div className="flex items-center gap-3 flex-wrap">
                    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold ${tc.bg} ${tc.text}`}>
                      <span className={`w-1.5 h-1.5 rounded-full ${tc.dot}`} />
                      {r.type}
                    </span>
                    <span className="text-xs font-bold text-gray-400 dark:text-gray-500">{r.date}</span>
                    <span className="text-xs font-bold text-gray-400 dark:text-gray-500">{r.size}</span>
                  </div>
                  <div className="flex gap-2 pt-2">
                    <Button variant="secondary" className="flex-1 justify-center" size="sm" icon={EyeIcon}>
                      Voir
                    </Button>
                    <Button variant="secondary" className="flex-1 justify-center" size="sm" icon={ArrowDownTrayIcon}>
                      Télécharger
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </Card>
    </div>
  );
}
