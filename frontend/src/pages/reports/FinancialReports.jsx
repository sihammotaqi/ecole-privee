import React, { useState, useMemo } from 'react';
import { PageHeader, Card, Button, Badge, Select } from '../../components/ui';
import {
  ArrowDownTrayIcon,
  BanknotesIcon,
  ArrowTrendingUpIcon,
  ArrowTrendingDownIcon
} from '@heroicons/react/24/outline';

// ─── Mock Data ────────────────────────────────────────────────────────────────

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
            <div className="w-full flex items-end justify-center gap-1 h-24">
              <div
                className="w-1/2 max-w-[12px] bg-emerald-400 dark:bg-emerald-500 rounded-t-md transition-all duration-500 hover:bg-emerald-500 dark:hover:bg-emerald-400 cursor-pointer"
                style={{ height: `${recPct}%` }}
                title={`Recettes: ${fmt(d.recettes)}`}
              />
              <div
                className="w-1/2 max-w-[12px] bg-rose-400 dark:bg-rose-500 rounded-t-md transition-all duration-500 hover:bg-rose-500 dark:hover:bg-rose-400 cursor-pointer"
                style={{ height: `${depPct}%` }}
                title={`Dépenses: ${fmt(d.depenses)}`}
              />
            </div>
            <span className="text-xs font-bold text-gray-400 dark:text-gray-500">{d.month}</span>
          </div>
        );
      })}
    </div>
  );
};

// ─── KPI Card ──────────────────────────────────────────────────────────────────
const KpiCard = ({ label, value, delta, accentClass, sub }) => (
  <Card className="flex flex-col p-5">
    <p className="text-xs font-bold uppercase tracking-widest text-gray-400 dark:text-gray-500 mb-2">{label}</p>
    <p className={`text-2xl font-black tabular-nums ${accentClass} mb-1`}>{value}</p>
    {delta != null && (
      <span className={`inline-flex items-center gap-1 text-xs font-bold ${delta >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}`}>
        <span>{delta >= 0 ? <ArrowTrendingUpIcon className="w-3.5 h-3.5" /> : <ArrowTrendingDownIcon className="w-3.5 h-3.5" />}</span>
        <span>{Math.abs(delta)}% vs mois précédent</span>
      </span>
    )}
    {sub && <p className="text-xs font-medium text-gray-400 dark:text-gray-500 mt-2">{sub}</p>}
  </Card>
);

// ─── Main Component ────────────────────────────────────────────────────────────
export default function FinancialReports() {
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
    <div className="space-y-6">
      {/* ── Header ── */}
      <PageHeader
        title={
          <div className="flex items-center gap-2">
            <BanknotesIcon className="w-8 h-8 text-emerald-500" />
            <span>Rapports Financiers</span>
          </div>
        }
        subtitle="Bilan, recettes, dépenses et flux de trésorerie"
        action={
          <div className="flex items-center gap-3">
            <Select
              value={period}
              onChange={e => setPeriod(e.target.value)}
              options={[
                { value: '2025', label: '2025' },
                { value: '2024', label: '2024' },
                { value: '2023', label: '2023' }
              ]}
              className="w-32"
            />
            <Button icon={ArrowDownTrayIcon} className="bg-emerald-600 hover:bg-emerald-700 text-white">
              Exporter PDF
            </Button>
          </div>
        }
      />

      {/* Tabs Navigation */}
      <div className="flex gap-2 border-b border-gray-200 dark:border-gray-700 pb-px">
        {tabs.map(t => (
          <button
            key={t.id}
            onClick={() => setActiveTab(t.id)}
            className={`px-4 py-2.5 text-sm font-bold border-b-2 transition-colors ${
              activeTab === t.id
                ? 'border-indigo-600 text-indigo-600 dark:border-indigo-400 dark:text-indigo-400'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300 dark:text-gray-400 dark:hover:text-gray-300 dark:hover:border-gray-600'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div className="space-y-6 pt-2">

        {activeTab === 'overview' && (
          <>
            {/* KPIs */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <KpiCard label="Total Recettes" value={fmt(totalRec)}     delta={+8.2}  accentClass="text-emerald-600 dark:text-emerald-400"/>
              <KpiCard label="Total Dépenses" value={fmt(Math.abs(totalDep))} delta={-3.1} accentClass="text-rose-600 dark:text-rose-400"/>
              <KpiCard
                label="Solde Net"
                value={fmt(solde)}
                accentClass={solde >= 0 ? 'text-gray-900 dark:text-white' : 'text-rose-600 dark:text-rose-400'}
                sub={solde >= 0 ? 'Excédentaire' : 'Déficitaire'}
              />
              <KpiCard label="Taux d'Épargne" value={`${tauxEpargne}%`} accentClass="text-indigo-600 dark:text-indigo-400" sub="Recettes nettes"/>
            </div>

            {/* Chart + Legend */}
            <Card>
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-sm font-bold text-gray-900 dark:text-white uppercase tracking-wider">Évolution Mensuelle – {period}</h2>
                <div className="flex items-center gap-4 text-xs font-bold text-gray-500 dark:text-gray-400">
                  <span className="flex items-center gap-2">
                    <span className="w-3 h-3 rounded-sm bg-emerald-400 dark:bg-emerald-500 inline-block"/>Recettes
                  </span>
                  <span className="flex items-center gap-2">
                    <span className="w-3 h-3 rounded-sm bg-rose-400 dark:bg-rose-500 inline-block"/>Dépenses
                  </span>
                </div>
              </div>
              <BarChart data={MONTHLY_DATA}/>
            </Card>

            {/* Category breakdown */}
            <div className="grid lg:grid-cols-2 gap-6">
              {/* Recettes breakdown */}
              <Card>
                <h3 className="text-sm font-bold text-gray-900 dark:text-white uppercase tracking-wider mb-6">Recettes par source</h3>
                <div className="space-y-4">
                  {[
                    { label: 'Inscriptions',  pct: 49, color: 'bg-emerald-500 dark:bg-emerald-400' },
                    { label: 'Subventions',   pct: 26, color: 'bg-emerald-400 dark:bg-emerald-500' },
                    { label: 'Résidences',    pct: 18, color: 'bg-emerald-300 dark:bg-emerald-600' },
                    { label: 'Dons',          pct:  7, color: 'bg-emerald-200 dark:bg-emerald-700' },
                  ].map(({ label, pct, color }) => (
                    <div key={label} className="flex items-center gap-4">
                      <span className="text-xs font-bold text-gray-500 dark:text-gray-400 w-28 flex-shrink-0">{label}</span>
                      <div className="flex-1 bg-gray-100 dark:bg-gray-800 rounded-full h-2.5 overflow-hidden">
                        <div className={`h-full rounded-full ${color} transition-all duration-500`} style={{ width: `${pct}%` }}/>
                      </div>
                      <span className="text-xs font-black text-gray-700 dark:text-gray-300 w-10 text-right">{pct}%</span>
                    </div>
                  ))}
                </div>
              </Card>

              {/* Dépenses breakdown */}
              <Card>
                <h3 className="text-sm font-bold text-gray-900 dark:text-white uppercase tracking-wider mb-6">Dépenses par poste</h3>
                <div className="space-y-4">
                  {[
                    { label: 'Salaires',     pct: 58, color: 'bg-rose-500 dark:bg-rose-400' },
                    { label: 'Entretien',    pct: 17, color: 'bg-rose-400 dark:bg-rose-500' },
                    { label: 'Matériel',     pct: 13, color: 'bg-rose-300 dark:bg-rose-600' },
                    { label: 'Logiciels',    pct:  5, color: 'bg-rose-200 dark:bg-rose-700' },
                    { label: 'Autres',       pct:  7, color: 'bg-rose-100 dark:bg-rose-800' },
                  ].map(({ label, pct, color }) => (
                    <div key={label} className="flex items-center gap-4">
                      <span className="text-xs font-bold text-gray-500 dark:text-gray-400 w-28 flex-shrink-0">{label}</span>
                      <div className="flex-1 bg-gray-100 dark:bg-gray-800 rounded-full h-2.5 overflow-hidden">
                        <div className={`h-full rounded-full ${color} transition-all duration-500`} style={{ width: `${pct}%` }}/>
                      </div>
                      <span className="text-xs font-black text-gray-700 dark:text-gray-300 w-10 text-right">{pct}%</span>
                    </div>
                  ))}
                </div>
              </Card>
            </div>
          </>
        )}

        {activeTab === 'transactions' && (
          <Card className="p-0 sm:p-0">
            {/* Filters */}
            <div className="p-5 border-b border-gray-100 dark:border-gray-700 bg-gray-50/50 dark:bg-gray-800/50">
              <div className="flex flex-col sm:flex-row gap-4 items-center">
                <div className="w-full sm:w-48">
                  <Select
                    value={catFilter}
                    onChange={e => setCat(e.target.value)}
                    options={cats.map(c => ({ value: c, label: c }))}
                  />
                </div>
                <div className="w-full sm:w-48">
                  <Select
                    value={statusFilter}
                    onChange={e => setStatus(e.target.value)}
                    options={statuses.map(s => ({ value: s, label: s }))}
                  />
                </div>
                <span className="sm:ml-auto text-sm font-bold text-gray-500 dark:text-gray-400">
                  {filtered.length} transaction{filtered.length > 1 ? 's' : ''}
                </span>
              </div>
            </div>

            {/* Transactions table */}
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead>
                  <tr className="border-b border-gray-100 dark:border-gray-700 bg-gray-50/50 dark:bg-gray-800/50">
                    {['Libellé', 'Catégorie', 'Statut', 'Date', 'Montant'].map(h => (
                      <th key={h} className="px-5 py-3 text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400 last:text-right">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
                  {filtered.map(t => (
                    <tr key={t.id} className="hover:bg-gray-50/60 dark:hover:bg-gray-800/60 transition-colors">
                      <td className="px-5 py-4 font-bold text-gray-900 dark:text-white">{t.label}</td>
                      <td className="px-5 py-4">
                        <Badge variant={t.cat === 'Recette' ? 'success' : 'danger'}>{t.cat}</Badge>
                      </td>
                      <td className="px-5 py-4">
                        <Badge variant={t.status === 'Validé' ? 'success' : 'warning'}>{t.status}</Badge>
                      </td>
                      <td className="px-5 py-4 font-bold text-gray-500 dark:text-gray-400 tabular-nums">{t.date}</td>
                      <td className={`px-5 py-4 font-black tabular-nums text-right ${t.amount >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}`}>
                        {t.amount >= 0 ? '+' : '−'} {fmt(t.amount)}
                      </td>
                    </tr>
                  ))}
                  {filtered.length === 0 && (
                    <tr>
                      <td colSpan={5} className="text-center py-12 text-gray-400 dark:text-gray-500 text-sm font-bold">
                        Aucune transaction ne correspond à ces critères.
                      </td>
                    </tr>
                  )}
                </tbody>
                {filtered.length > 0 && (
                  <tfoot>
                    <tr className="border-t-2 border-gray-100 dark:border-gray-700 bg-gray-50/80 dark:bg-gray-800/80">
                      <td colSpan={4} className="px-5 py-4 text-xs font-black uppercase text-gray-500 dark:text-gray-400 tracking-wider">Solde total affiché</td>
                      <td className={`px-5 py-4 font-black text-base text-right tabular-nums ${solde >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}`}>
                        {solde >= 0 ? '+' : '−'} {fmt(solde)}
                      </td>
                    </tr>
                  </tfoot>
                )}
              </table>
            </div>

            {/* Mobile transactions (fallback layout info: we rely on standard overflow-x-auto, but can keep basic mobile stack if needed, removed here to rely on responsive table scroll which is cleaner in Cards) */}
          </Card>
        )}
      </div>
    </div>
  );
}
