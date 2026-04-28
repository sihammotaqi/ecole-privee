import React, { useState, useMemo } from 'react';

// ─── Mock Data ────────────────────────────────────────────────────────────────
const MONTHS = ['Jan', 'Fév', 'Mar', 'Avr', 'Mai', 'Jun'];

const MONTHLY_DATA = [
  { month: 'Jan', recettes: 420000, depenses: 310000 },
  { month: 'Fév', recettes: 385000, depenses: 295000 },
  { month: 'Mar', recettes: 510000, depenses: 340000 },
  { month: 'Avr', recettes: 470000, depenses: 360000 },
  { month: 'Mai', recettes: 530000, depenses: 380000 },
  { month: 'Jun', recettes: 495000, depenses: 355000 },
];

const TRANSACTIONS = [
  { id: 1, label: 'Frais d\'inscription – Promotion 2025', cat: 'Recette', amount: 182500, date: '2025-04-28', status: 'Validé' },
  { id: 2, label: 'Salaires – Avril 2025',                  cat: 'Dépense', amount: -210000, date: '2025-04-30', status: 'Validé' },
  { id: 3, label: 'Subvention Ministérielle Q2',             cat: 'Recette', amount: 95000,  date: '2025-04-25', status: 'Validé' },
  { id: 4, label: 'Entretien Bâtiment A',                   cat: 'Dépense', amount: -38500,  date: '2025-04-22', status: 'En attente' },
  { id: 5, label: 'Matériel Pédagogique',                   cat: 'Dépense', amount: -24000,  date: '2025-04-18', status: 'Validé' },
  { id: 6, label: 'Loyers Résidences Étudiantes',            cat: 'Recette', amount: 67200,  date: '2025-04-15', status: 'Validé' },
  { id: 7, label: 'Abonnement Logiciels',                   cat: 'Dépense', amount: -8900,   date: '2025-04-10', status: 'Validé' },
  { id: 8, label: 'Dons & Mécénat',                        cat: 'Recette', amount: 30000,  date: '2025-04-05', status: 'En attente' },
];

const fmt = (n) =>
  new Intl.NumberFormat('fr-MA', { style: 'currency', currency: 'MAD', maximumFractionDigits: 0 }).format(Math.abs(n));

// ─── Mini Bar Chart ────────────────────────────────────────────────────────────
const BarChart = ({ data }) => {
  const maxVal = Math.max(...data.flatMap(d => [d.recettes, d.depenses]));
  return (
    <div className="flex items-end gap-2 h-32 px-1">
      {data.map((d) => {
        const recPct = (d.recettes / maxVal) * 100;
        const depPct = (d.depenses / maxVal) * 100;
        return (
          <div key={d.month} className="flex-1 flex flex-col items-center gap-1">
            <div className="w-full flex items-end gap-0.5 h-24">
              <div
                className="flex-1 bg-emerald-400 rounded-t-sm transition-all duration-500 hover:bg-emerald-500 cursor-pointer"
                style={{ height: `${recPct}%` }}
                title={`Recettes: ${fmt(d.recettes)}`}
              />
              <div
                className="flex-1 bg-rose-300 rounded-t-sm transition-all duration-500 hover:bg-rose-400 cursor-pointer"
                style={{ height: `${depPct}%` }}
                title={`Dépenses: ${fmt(d.depenses)}`}
              />
            </div>
            <span className="text-xs text-slate-400 font-medium">{d.month}</span>
          </div>
        );
      })}
    </div>
  );
};

// ─── KPI Card ──────────────────────────────────────────────────────────────────
const KpiCard = ({ label, value, delta, accent, sub }) => (
  <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5">
    <p className="text-xs font-semibold uppercase tracking-widest text-slate-400 mb-2">{label}</p>
    <p className={`text-2xl font-black ${accent} mb-1`}>{value}</p>
    {delta != null && (
      <span className={`inline-flex items-center gap-1 text-xs font-semibold ${delta >= 0 ? 'text-emerald-600' : 'text-rose-600'}`}>
        <span>{delta >= 0 ? '↑' : '↓'}</span>
        <span>{Math.abs(delta)}% vs mois précédent</span>
      </span>
    )}
    {sub && <p className="text-xs text-slate-400 mt-1">{sub}</p>}
  </div>
);

// ─── Main Component ────────────────────────────────────────────────────────────
const FinancialReports = () => {
  const [period,     setPeriod]     = useState('2025');
  const [catFilter,  setCat]        = useState('Tous');
  const [statusFilter, setStatus]   = useState('Tous');
  const [activeTab,  setActiveTab]  = useState('overview');

  const cats     = ['Tous', 'Recette', 'Dépense'];
  const statuses = ['Tous', 'Validé', 'En attente'];

  const filtered = useMemo(() =>
    TRANSACTIONS.filter(t =>
      (catFilter    === 'Tous' || t.cat    === catFilter) &&
      (statusFilter === 'Tous' || t.status === statusFilter)
    ), [catFilter, statusFilter]);

  const totalRec  = TRANSACTIONS.filter(t => t.amount > 0).reduce((s, t) => s + t.amount, 0);
  const totalDep  = TRANSACTIONS.filter(t => t.amount < 0).reduce((s, t) => s + t.amount, 0);
  const solde     = totalRec + totalDep;
  const tauxEpargne = ((solde / totalRec) * 100).toFixed(1);

  const tabs = [
    { id: 'overview',      label: 'Vue d\'ensemble' },
    { id: 'transactions',  label: 'Transactions'    },
  ];

  return (
    <div className="min-h-screen bg-slate-50 font-sans">
      {/* ── Header ── */}
      <div className="bg-white border-b border-slate-100 px-6 py-5">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="text-2xl">💰</span>
              <h1 className="text-2xl font-black text-slate-900 tracking-tight">Rapports Financiers</h1>
            </div>
            <p className="text-sm text-slate-500">Bilan, recettes, dépenses et flux de trésorerie</p>
          </div>
          <div className="flex items-center gap-3">
            <select
              value={period}
              onChange={e => setPeriod(e.target.value)}
              className="px-4 py-2.5 text-sm font-semibold bg-slate-100 border-0 rounded-xl cursor-pointer focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
            >
              {['2025', '2024', '2023'].map(y => <option key={y}>{y}</option>)}
            </select>
            <button className="flex items-center gap-2 text-sm font-semibold text-white bg-emerald-600 px-4 py-2.5 rounded-xl hover:bg-emerald-700 transition">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"/>
              </svg>
              Exporter PDF
            </button>
          </div>
        </div>

        {/* Tabs */}
        <div className="max-w-6xl mx-auto mt-4 flex gap-1">
          {tabs.map(t => (
            <button
              key={t.id}
              onClick={() => setActiveTab(t.id)}
              className={`px-4 py-2 text-sm font-semibold rounded-lg transition ${
                activeTab === t.id
                  ? 'bg-slate-900 text-white'
                  : 'text-slate-500 hover:text-slate-800 hover:bg-slate-100'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-6 py-8 space-y-6">

        {activeTab === 'overview' && (
          <>
            {/* KPIs */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <KpiCard label="Total Recettes" value={fmt(totalRec)}     delta={+8.2}  accent="text-emerald-600"/>
              <KpiCard label="Total Dépenses" value={fmt(Math.abs(totalDep))} delta={-3.1} accent="text-rose-600"/>
              <KpiCard
                label="Solde Net"
                value={fmt(solde)}
                accent={solde >= 0 ? 'text-slate-900' : 'text-rose-600'}
                sub={solde >= 0 ? 'Excédentaire' : 'Déficitaire'}
              />
              <KpiCard label="Taux d'Épargne" value={`${tauxEpargne}%`} accent="text-indigo-600" sub="Recettes nettes"/>
            </div>

            {/* Chart + Legend */}
            <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-sm font-bold text-slate-800">Évolution Mensuelle – {period}</h2>
                <div className="flex items-center gap-4 text-xs text-slate-500">
                  <span className="flex items-center gap-1.5">
                    <span className="w-3 h-3 rounded-sm bg-emerald-400 inline-block"/>Recettes
                  </span>
                  <span className="flex items-center gap-1.5">
                    <span className="w-3 h-3 rounded-sm bg-rose-300 inline-block"/>Dépenses
                  </span>
                </div>
              </div>
              <BarChart data={MONTHLY_DATA}/>
            </div>

            {/* Category breakdown */}
            <div className="grid sm:grid-cols-2 gap-4">
              {/* Recettes breakdown */}
              <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5">
                <h3 className="text-sm font-bold text-slate-800 mb-4">Recettes par source</h3>
                <div className="space-y-3">
                  {[
                    { label: 'Inscriptions',  pct: 49, color: 'bg-emerald-500' },
                    { label: 'Subventions',   pct: 26, color: 'bg-emerald-400' },
                    { label: 'Résidences',    pct: 18, color: 'bg-emerald-300' },
                    { label: 'Dons',          pct:  7, color: 'bg-emerald-200' },
                  ].map(({ label, pct, color }) => (
                    <div key={label} className="flex items-center gap-3">
                      <span className="text-xs text-slate-500 w-24 flex-shrink-0">{label}</span>
                      <div className="flex-1 bg-slate-100 rounded-full h-2 overflow-hidden">
                        <div className={`h-full rounded-full ${color} transition-all duration-500`} style={{ width: `${pct}%` }}/>
                      </div>
                      <span className="text-xs font-bold text-slate-600 w-8 text-right">{pct}%</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Dépenses breakdown */}
              <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5">
                <h3 className="text-sm font-bold text-slate-800 mb-4">Dépenses par poste</h3>
                <div className="space-y-3">
                  {[
                    { label: 'Salaires',     pct: 58, color: 'bg-rose-500' },
                    { label: 'Entretien',    pct: 17, color: 'bg-rose-400' },
                    { label: 'Matériel',     pct: 13, color: 'bg-rose-300' },
                    { label: 'Logiciels',    pct:  5, color: 'bg-rose-200' },
                    { label: 'Autres',       pct:  7, color: 'bg-rose-100' },
                  ].map(({ label, pct, color }) => (
                    <div key={label} className="flex items-center gap-3">
                      <span className="text-xs text-slate-500 w-24 flex-shrink-0">{label}</span>
                      <div className="flex-1 bg-slate-100 rounded-full h-2 overflow-hidden">
                        <div className={`h-full rounded-full ${color} transition-all duration-500`} style={{ width: `${pct}%` }}/>
                      </div>
                      <span className="text-xs font-bold text-slate-600 w-8 text-right">{pct}%</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </>
        )}

        {activeTab === 'transactions' && (
          <>
            {/* Filters */}
            <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-4">
              <div className="flex flex-col sm:flex-row gap-3">
                <select value={catFilter} onChange={e => setCat(e.target.value)}
                  className="px-4 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none appearance-none cursor-pointer">
                  {cats.map(c => <option key={c}>{c}</option>)}
                </select>
                <select value={statusFilter} onChange={e => setStatus(e.target.value)}
                  className="px-4 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none appearance-none cursor-pointer">
                  {statuses.map(s => <option key={s}>{s}</option>)}
                </select>
                <span className="sm:ml-auto text-sm text-slate-400 self-center">
                  {filtered.length} transaction{filtered.length > 1 ? 's' : ''}
                </span>
              </div>
            </div>

            {/* Transactions table */}
            <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
              {/* Desktop */}
              <div className="hidden md:block overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-slate-100">
                      {['Libellé', 'Catégorie', 'Statut', 'Date', 'Montant'].map(h => (
                        <th key={h} className="px-5 py-3 text-xs font-semibold uppercase tracking-wider text-slate-400 text-left last:text-right">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-50">
                    {filtered.map(t => (
                      <tr key={t.id} className="hover:bg-slate-50/60 transition-colors">
                        <td className="px-5 py-4 font-medium text-slate-800">{t.label}</td>
                        <td className="px-5 py-4">
                          <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                            t.cat === 'Recette'
                              ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                              : 'bg-rose-50 text-rose-700 border border-rose-200'
                          }`}>{t.cat}</span>
                        </td>
                        <td className="px-5 py-4">
                          <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium border ${
                            t.status === 'Validé'
                              ? 'bg-green-50 text-green-700 border-green-200'
                              : 'bg-amber-50 text-amber-700 border-amber-200'
                          }`}>{t.status}</span>
                        </td>
                        <td className="px-5 py-4 text-slate-400 tabular-nums">{t.date}</td>
                        <td className={`px-5 py-4 font-bold tabular-nums text-right ${t.amount >= 0 ? 'text-emerald-600' : 'text-rose-600'}`}>
                          {t.amount >= 0 ? '+' : '−'} {fmt(t.amount)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot>
                    <tr className="border-t-2 border-slate-100 bg-slate-50">
                      <td colSpan={4} className="px-5 py-3 text-xs font-bold uppercase text-slate-500 tracking-wider">Solde total</td>
                      <td className={`px-5 py-3 font-black text-sm text-right tabular-nums ${solde >= 0 ? 'text-emerald-600' : 'text-rose-600'}`}>
                        {solde >= 0 ? '+' : '−'} {fmt(solde)}
                      </td>
                    </tr>
                  </tfoot>
                </table>
              </div>

              {/* Mobile cards */}
              <div className="md:hidden divide-y divide-slate-100">
                {filtered.map(t => (
                  <div key={t.id} className="p-4">
                    <div className="flex items-start justify-between gap-2 mb-2">
                      <p className="text-sm font-medium text-slate-800 leading-snug flex-1">{t.label}</p>
                      <p className={`text-sm font-black flex-shrink-0 ${t.amount >= 0 ? 'text-emerald-600' : 'text-rose-600'}`}>
                        {t.amount >= 0 ? '+' : '−'}{fmt(t.amount)}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${
                        t.cat === 'Recette' ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'
                      }`}>{t.cat}</span>
                      <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                        t.status === 'Validé' ? 'bg-green-50 text-green-700' : 'bg-amber-50 text-amber-700'
                      }`}>{t.status}</span>
                      <span className="text-xs text-slate-400">{t.date}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default FinancialReports;
