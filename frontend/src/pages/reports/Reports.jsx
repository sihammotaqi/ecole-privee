import React, { useState, useMemo } from 'react';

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
  'Financier': { bg: 'bg-emerald-100', text: 'text-emerald-700', dot: 'bg-emerald-500' },
  'Étudiant':  { bg: 'bg-blue-100',    text: 'text-blue-700',    dot: 'bg-blue-500'    },
  'Audit':     { bg: 'bg-amber-100',   text: 'text-amber-700',   dot: 'bg-amber-500'   },
};

const STATUS_STYLES = {
  'Publié':   { bg: 'bg-green-50',  text: 'text-green-700',  border: 'border-green-200' },
  'Brouillon':{ bg: 'bg-gray-50',   text: 'text-gray-600',   border: 'border-gray-200'  },
  'Archivé':  { bg: 'bg-rose-50',   text: 'text-rose-700',   border: 'border-rose-200'  },
};

// ─── Icons ─────────────────────────────────────────────────────────────────────
const IconSearch = () => (
  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <circle cx="11" cy="11" r="8"/><path strokeLinecap="round" d="m21 21-4.35-4.35"/>
  </svg>
);
const IconDownload = () => (
  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"/>
  </svg>
);
const IconEye = () => (
  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"/>
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"/>
  </svg>
);
const IconFilter = () => (
  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2a1 1 0 01-.293.707L13 13.414V19a1 1 0 01-.553.894l-4 2A1 1 0 017 21v-7.586L3.293 6.707A1 1 0 013 6V4z"/>
  </svg>
);
const IconFile = () => (
  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/>
  </svg>
);

// ─── Stat Card ─────────────────────────────────────────────────────────────────
const StatCard = ({ label, value, sub, accent }) => (
  <div className="bg-white rounded-2xl border border-slate-100 p-5 shadow-sm hover:shadow-md transition-shadow duration-200">
    <p className="text-xs font-semibold uppercase tracking-widest text-slate-400 mb-2">{label}</p>
    <p className={`text-3xl font-black ${accent} mb-1`}>{value}</p>
    <p className="text-xs text-slate-400">{sub}</p>
  </div>
);

// ─── Badge ─────────────────────────────────────────────────────────────────────
const Badge = ({ label, config }) => (
  <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold ${config.bg} ${config.text}`}>
    <span className={`w-1.5 h-1.5 rounded-full ${config.dot}`}/>
    {label}
  </span>
);

const StatusBadge = ({ status }) => {
  const s = STATUS_STYLES[status] || STATUS_STYLES['Brouillon'];
  return (
    <span className={`inline-block px-2.5 py-0.5 rounded-full text-xs font-medium border ${s.bg} ${s.text} ${s.border}`}>
      {status}
    </span>
  );
};

// ─── Main Component ────────────────────────────────────────────────────────────
const Reports = () => {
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
    <div className="min-h-screen bg-slate-50 font-sans">
      {/* ── Header ── */}
      <div className="bg-white border-b border-slate-100 px-6 py-5">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-black text-slate-900 tracking-tight">Rapports</h1>
            <p className="text-sm text-slate-500 mt-0.5">Gestion et consultation de tous les rapports</p>
          </div>
          <button className="inline-flex items-center gap-2 bg-slate-900 text-white text-sm font-semibold px-4 py-2.5 rounded-xl hover:bg-slate-700 transition-colors duration-150 self-start sm:self-auto">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4"/>
            </svg>
            Nouveau rapport
          </button>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-6 py-8 space-y-6">
        {/* ── Stats ── */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard label="Total"     value={stats.total}     sub="Tous types confondus" accent="text-slate-900"/>
          <StatCard label="Publiés"   value={stats.publie}    sub="Accessibles"          accent="text-green-600"/>
          <StatCard label="Brouillons"value={stats.brouillon} sub="En cours de rédaction" accent="text-amber-500"/>
          <StatCard label="Archivés"  value={stats.archive}   sub="Hors ligne"            accent="text-rose-500"/>
        </div>

        {/* ── Filters ── */}
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-4">
          <div className="flex flex-col sm:flex-row gap-3">
            {/* Search */}
            <div className="relative flex-1">
              <span className="absolute inset-y-0 left-3 flex items-center text-slate-400 pointer-events-none">
                <IconSearch/>
              </span>
              <input
                type="text"
                placeholder="Rechercher un rapport…"
                value={search}
                onChange={e => setSearch(e.target.value)}
                className="w-full pl-9 pr-4 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-slate-900/10 focus:border-slate-400 transition"
              />
            </div>
            {/* Type filter */}
            <div className="relative">
              <span className="absolute inset-y-0 left-3 flex items-center text-slate-400 pointer-events-none">
                <IconFilter/>
              </span>
              <select
                value={typeFilter}
                onChange={e => setType(e.target.value)}
                className="pl-9 pr-8 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-slate-900/10 appearance-none cursor-pointer"
              >
                {types.map(t => <option key={t}>{t}</option>)}
              </select>
            </div>
            {/* Status filter */}
            <select
              value={statusFilter}
              onChange={e => setStatus(e.target.value)}
              className="px-4 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-slate-900/10 appearance-none cursor-pointer"
            >
              {statuses.map(s => <option key={s}>{s}</option>)}
            </select>
          </div>
        </div>

        {/* ── Table ── */}
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-50 flex items-center justify-between">
            <span className="text-sm font-semibold text-slate-700">
              {filtered.length} rapport{filtered.length > 1 ? 's' : ''}
            </span>
          </div>

          {/* Desktop table */}
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-100 text-left">
                  {['Rapport', 'Type', 'Statut', 'Date', 'Taille', 'Auteur', ''].map(h => (
                    <th key={h} className="px-5 py-3 text-xs font-semibold text-slate-400 uppercase tracking-wider">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {filtered.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="text-center py-12 text-slate-400 text-sm">
                      Aucun rapport trouvé.
                    </td>
                  </tr>
                ) : filtered.map(r => {
                  const tc = TYPE_COLORS[r.type] || TYPE_COLORS['Audit'];
                  return (
                    <tr key={r.id} className="hover:bg-slate-50/60 transition-colors duration-100">
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <div className="p-2 bg-slate-100 rounded-lg text-slate-500"><IconFile/></div>
                          <span className="font-medium text-slate-800 leading-tight">{r.title}</span>
                        </div>
                      </td>
                      <td className="px-5 py-4"><Badge label={r.type} config={tc}/></td>
                      <td className="px-5 py-4"><StatusBadge status={r.status}/></td>
                      <td className="px-5 py-4 text-slate-500 tabular-nums">{r.date}</td>
                      <td className="px-5 py-4 text-slate-400 tabular-nums">{r.size}</td>
                      <td className="px-5 py-4 text-slate-500">{r.author}</td>
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-2 justify-end">
                          <button aria-label="Voir" className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-lg transition">
                            <IconEye/>
                          </button>
                          <button aria-label="Télécharger" className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-lg transition">
                            <IconDownload/>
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
          <div className="md:hidden divide-y divide-slate-100">
            {filtered.length === 0 ? (
              <p className="text-center py-10 text-slate-400 text-sm">Aucun rapport trouvé.</p>
            ) : filtered.map(r => {
              const tc = TYPE_COLORS[r.type] || TYPE_COLORS['Audit'];
              return (
                <div key={r.id} className="p-4 space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <p className="font-semibold text-slate-800 text-sm leading-snug">{r.title}</p>
                    <StatusBadge status={r.status}/>
                  </div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <Badge label={r.type} config={tc}/>
                    <span className="text-xs text-slate-400">{r.date}</span>
                    <span className="text-xs text-slate-400">{r.size}</span>
                  </div>
                  <div className="flex gap-2 pt-1">
                    <button className="flex-1 flex items-center justify-center gap-1.5 py-2 text-xs font-medium text-slate-600 bg-slate-100 rounded-lg hover:bg-slate-200 transition">
                      <IconEye/> Voir
                    </button>
                    <button className="flex-1 flex items-center justify-center gap-1.5 py-2 text-xs font-medium text-slate-600 bg-slate-100 rounded-lg hover:bg-slate-200 transition">
                      <IconDownload/> Télécharger
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Reports;
