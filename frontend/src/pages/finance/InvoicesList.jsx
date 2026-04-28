import React, { useState, useMemo, useCallback } from 'react';

// ─── Mock Data ────────────────────────────────────────────────────────────────
const MOCK_INVOICES = [
  { id: 'INV-2024-001', client: 'Acme Corp',        amount: 4850.00, status: 'paid',     date: '2024-01-15', dueDate: '2024-02-15' },
  { id: 'INV-2024-002', client: 'TechVision Ltd',   amount: 12300.50, status: 'pending', date: '2024-02-01', dueDate: '2024-03-01' },
  { id: 'INV-2024-003', client: 'Nova Solutions',   amount: 7200.00, status: 'overdue',  date: '2024-01-20', dueDate: '2024-02-20' },
  { id: 'INV-2024-004', client: 'BrightPath Inc',   amount: 3150.75, status: 'paid',     date: '2024-02-10', dueDate: '2024-03-10' },
  { id: 'INV-2024-005', client: 'Skyline Partners', amount: 9800.00, status: 'draft',    date: '2024-02-18', dueDate: '2024-03-18' },
  { id: 'INV-2024-006', client: 'Meridian Group',   amount: 5500.00, status: 'pending',  date: '2024-02-22', dueDate: '2024-03-22' },
  { id: 'INV-2024-007', client: 'Vertex Systems',   amount: 18750.00, status: 'paid',    date: '2024-03-01', dueDate: '2024-04-01' },
  { id: 'INV-2024-008', client: 'Pinnacle Co',      amount: 2300.00, status: 'overdue',  date: '2024-01-05', dueDate: '2024-02-05' },
];

// ─── Constants ────────────────────────────────────────────────────────────────
const STATUS_CONFIG = {
  paid:    { label: 'Payée',     bg: 'bg-emerald-500/15', text: 'text-emerald-400', dot: 'bg-emerald-400' },
  pending: { label: 'En attente', bg: 'bg-amber-500/15',  text: 'text-amber-400',   dot: 'bg-amber-400'   },
  overdue: { label: 'En retard', bg: 'bg-red-500/15',     text: 'text-red-400',     dot: 'bg-red-400'     },
  draft:   { label: 'Brouillon', bg: 'bg-slate-500/15',   text: 'text-slate-400',   dot: 'bg-slate-400'   },
};

const PAGE_SIZE = 5;

// ─── Sub-components ───────────────────────────────────────────────────────────

/** Status badge pill */
const StatusBadge = React.memo(({ status }) => {
  const cfg = STATUS_CONFIG[status] ?? STATUS_CONFIG.draft;
  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold ${cfg.bg} ${cfg.text}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${cfg.dot}`} />
      {cfg.label}
    </span>
  );
});

/** Column sort icon */
const SortIcon = ({ column, sortKey, sortDir }) => {
  if (sortKey !== column) return <span className="text-slate-600 text-xs">↕</span>;
  return <span className="text-indigo-400 text-xs">{sortDir === 'asc' ? '↑' : '↓'}</span>;
};

/** Single invoice row */
const InvoiceRow = React.memo(({ invoice, onView, onEdit, onDelete }) => (
  <tr className="border-b border-slate-700/50 hover:bg-slate-700/30 transition-colors group">
    <td className="px-4 py-3.5">
      <span className="text-indigo-400 font-mono text-sm font-medium">{invoice.id}</span>
    </td>
    <td className="px-4 py-3.5">
      <span className="text-slate-200 font-medium">{invoice.client}</span>
    </td>
    <td className="px-4 py-3.5 text-slate-300 text-sm">
      {new Date(invoice.date).toLocaleDateString('fr-FR')}
    </td>
    <td className="px-4 py-3.5 text-slate-300 text-sm">
      {new Date(invoice.dueDate).toLocaleDateString('fr-FR')}
    </td>
    <td className="px-4 py-3.5">
      <span className="text-slate-100 font-semibold">
        {invoice.amount.toLocaleString('fr-FR', { style: 'currency', currency: 'EUR' })}
      </span>
    </td>
    <td className="px-4 py-3.5">
      <StatusBadge status={invoice.status} />
    </td>
    <td className="px-4 py-3.5">
      <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
        <button
          onClick={() => onView(invoice)}
          aria-label={`Voir la facture ${invoice.id}`}
          className="p-1.5 rounded-lg text-slate-400 hover:text-indigo-400 hover:bg-indigo-500/10 transition-colors"
          title="Voir"
        >
          {/* eye icon */}
          <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
            <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
          </svg>
        </button>
        <button
          onClick={() => onEdit(invoice)}
          aria-label={`Modifier la facture ${invoice.id}`}
          className="p-1.5 rounded-lg text-slate-400 hover:text-amber-400 hover:bg-amber-500/10 transition-colors"
          title="Modifier"
        >
          {/* pencil icon */}
          <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
          </svg>
        </button>
        <button
          onClick={() => onDelete(invoice.id)}
          aria-label={`Supprimer la facture ${invoice.id}`}
          className="p-1.5 rounded-lg text-slate-400 hover:text-red-400 hover:bg-red-500/10 transition-colors"
          title="Supprimer"
        >
          {/* trash icon */}
          <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
          </svg>
        </button>
      </div>
    </td>
  </tr>
));

// ─── Main Component ───────────────────────────────────────────────────────────

/**
 * InvoicesList – Liste complète des factures avec recherche, filtre de statut,
 * tri de colonnes, pagination et actions CRUD.
 *
 * Props (optionnelles pour intégration réelle) :
 *   onCreateInvoice  () => void
 *   onViewInvoice    (invoice) => void
 *   onEditInvoice    (invoice) => void
 */
const InvoicesList = ({ onCreateInvoice, onViewInvoice, onEditInvoice }) => {
  const [invoices, setInvoices]       = useState(MOCK_INVOICES);
  const [search, setSearch]           = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [sortKey, setSortKey]         = useState('date');
  const [sortDir, setSortDir]         = useState('desc');
  const [page, setPage]               = useState(1);
  const [toast, setToast]             = useState(null);

  // ── Sort toggle ──────────────────────────────────────────────────────────
  const handleSort = useCallback((key) => {
    setSortKey(prev => {
      if (prev === key) { setSortDir(d => d === 'asc' ? 'desc' : 'asc'); return key; }
      setSortDir('asc');
      return key;
    });
    setPage(1);
  }, []);

  // ── Delete ───────────────────────────────────────────────────────────────
  const handleDelete = useCallback((id) => {
    if (!window.confirm(`Supprimer la facture ${id} ?`)) return;
    setInvoices(prev => prev.filter(inv => inv.id !== id));
    showToast('Facture supprimée avec succès.', 'success');
  }, []);

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  // ── Filtered + sorted + paginated data ──────────────────────────────────
  const processed = useMemo(() => {
    let data = invoices.filter(inv => {
      const matchesSearch = inv.client.toLowerCase().includes(search.toLowerCase())
        || inv.id.toLowerCase().includes(search.toLowerCase());
      const matchesStatus = statusFilter === 'all' || inv.status === statusFilter;
      return matchesSearch && matchesStatus;
    });

    data.sort((a, b) => {
      let valA = a[sortKey];
      let valB = b[sortKey];
      if (sortKey === 'amount') { valA = Number(valA); valB = Number(valB); }
      if (valA < valB) return sortDir === 'asc' ? -1 : 1;
      if (valA > valB) return sortDir === 'asc' ? 1 : -1;
      return 0;
    });

    return data;
  }, [invoices, search, statusFilter, sortKey, sortDir]);

  const totalPages  = Math.max(1, Math.ceil(processed.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const paginated   = processed.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  // ── Summary stats ────────────────────────────────────────────────────────
  const stats = useMemo(() => ({
    total:   invoices.length,
    paid:    invoices.filter(i => i.status === 'paid').length,
    pending: invoices.filter(i => i.status === 'pending').length,
    overdue: invoices.filter(i => i.status === 'overdue').length,
    revenue: invoices.filter(i => i.status === 'paid').reduce((s, i) => s + i.amount, 0),
  }), [invoices]);

  const COLS = ['id', 'client', 'date', 'dueDate', 'amount', 'status'];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-indigo-950 p-4 sm:p-6 lg:p-8 font-sans">

      {/* ── Toast ─────────────────────────────────────────────────────────── */}
      {toast && (
        <div
          role="alert"
          className={`fixed top-4 right-4 z-50 flex items-center gap-3 px-4 py-3 rounded-xl shadow-2xl text-sm font-medium
            animate-[slideIn_0.3s_ease] border
            ${toast.type === 'success'
              ? 'bg-emerald-900/80 border-emerald-600/50 text-emerald-200'
              : 'bg-red-900/80 border-red-600/50 text-red-200'}`}
        >
          <svg className="w-4 h-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            {toast.type === 'success'
              ? <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
              : <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />}
          </svg>
          {toast.message}
        </div>
      )}

      {/* ── Header ────────────────────────────────────────────────────────── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">Factures</h1>
          <p className="text-slate-400 mt-1 text-sm">{stats.total} facture{stats.total > 1 ? 's' : ''} au total</p>
        </div>
        <button
          onClick={onCreateInvoice}
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500
            text-white text-sm font-semibold rounded-xl transition-all shadow-lg shadow-indigo-500/20
            hover:shadow-indigo-500/40 hover:scale-[1.02] active:scale-95 focus-visible:outline-none
            focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-900"
          aria-label="Créer une nouvelle facture"
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
          </svg>
          Nouvelle facture
        </button>
      </div>

      {/* ── Stats cards ───────────────────────────────────────────────────── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {[
          { label: 'Payées',     value: stats.paid,    color: 'text-emerald-400', bg: 'from-emerald-500/10' },
          { label: 'En attente', value: stats.pending,  color: 'text-amber-400',  bg: 'from-amber-500/10'   },
          { label: 'En retard',  value: stats.overdue,  color: 'text-red-400',    bg: 'from-red-500/10'     },
          {
            label: 'Revenus encaissés',
            value: stats.revenue.toLocaleString('fr-FR', { style: 'currency', currency: 'EUR' }),
            color: 'text-indigo-400',
            bg:    'from-indigo-500/10',
          },
        ].map((card) => (
          <div
            key={card.label}
            className={`bg-gradient-to-br ${card.bg} to-slate-800/60 border border-slate-700/50
              rounded-2xl p-4 backdrop-blur-sm`}
          >
            <p className="text-slate-400 text-xs font-medium uppercase tracking-wider">{card.label}</p>
            <p className={`${card.color} text-xl sm:text-2xl font-bold mt-1`}>{card.value}</p>
          </div>
        ))}
      </div>

      {/* ── Toolbar ───────────────────────────────────────────────────────── */}
      <div className="flex flex-col sm:flex-row gap-3 mb-5">
        {/* Search */}
        <div className="relative flex-1">
          <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500 pointer-events-none"
            fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <input
            id="invoice-search"
            type="search"
            placeholder="Rechercher par client ou numéro…"
            value={search}
            onChange={e => { setSearch(e.target.value); setPage(1); }}
            className="w-full bg-slate-800/60 border border-slate-700/60 rounded-xl pl-9 pr-4 py-2.5
              text-slate-200 placeholder-slate-500 text-sm focus:outline-none focus:border-indigo-500
              focus:ring-1 focus:ring-indigo-500 transition-colors"
            aria-label="Rechercher une facture"
          />
        </div>

        {/* Status filter */}
        <select
          id="invoice-status-filter"
          value={statusFilter}
          onChange={e => { setStatusFilter(e.target.value); setPage(1); }}
          className="bg-slate-800/60 border border-slate-700/60 rounded-xl px-4 py-2.5
            text-slate-300 text-sm focus:outline-none focus:border-indigo-500
            focus:ring-1 focus:ring-indigo-500 transition-colors cursor-pointer"
          aria-label="Filtrer par statut"
        >
          <option value="all">Tous les statuts</option>
          <option value="paid">Payées</option>
          <option value="pending">En attente</option>
          <option value="overdue">En retard</option>
          <option value="draft">Brouillons</option>
        </select>
      </div>

      {/* ── Table ─────────────────────────────────────────────────────────── */}
      <div className="bg-slate-800/40 border border-slate-700/50 rounded-2xl backdrop-blur-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full" aria-label="Liste des factures">
            <thead>
              <tr className="border-b border-slate-700/60 bg-slate-800/60">
                {[
                  { key: 'id',      label: 'N° Facture'    },
                  { key: 'client',  label: 'Client'        },
                  { key: 'date',    label: 'Date'          },
                  { key: 'dueDate', label: 'Échéance'      },
                  { key: 'amount',  label: 'Montant'       },
                  { key: 'status',  label: 'Statut'        },
                ].map(col => (
                  <th
                    key={col.key}
                    scope="col"
                    onClick={() => handleSort(col.key)}
                    className="px-4 py-3 text-left text-xs font-semibold text-slate-400 uppercase
                      tracking-wider cursor-pointer select-none hover:text-slate-200 transition-colors"
                    aria-sort={sortKey === col.key ? (sortDir === 'asc' ? 'ascending' : 'descending') : 'none'}
                  >
                    <span className="inline-flex items-center gap-1.5">
                      {col.label}
                      <SortIcon column={col.key} sortKey={sortKey} sortDir={sortDir} />
                    </span>
                  </th>
                ))}
                <th scope="col" className="px-4 py-3 text-xs font-semibold text-slate-400 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody>
              {paginated.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-16 text-center text-slate-500">
                    <svg className="w-10 h-10 mx-auto mb-3 opacity-40" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                        d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                    Aucune facture trouvée
                  </td>
                </tr>
              ) : (
                paginated.map(invoice => (
                  <InvoiceRow
                    key={invoice.id}
                    invoice={invoice}
                    onView={onViewInvoice ?? (() => {})}
                    onEdit={onEditInvoice ?? (() => {})}
                    onDelete={handleDelete}
                  />
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* ── Pagination ───────────────────────────────────────────────────── */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between px-4 py-3 border-t border-slate-700/50">
            <p className="text-slate-500 text-xs">
              {(currentPage - 1) * PAGE_SIZE + 1}–{Math.min(currentPage * PAGE_SIZE, processed.length)} sur {processed.length}
            </p>
            <div className="flex items-center gap-1" role="navigation" aria-label="Pagination">
              <button
                onClick={() => setPage(p => Math.max(1, p - 1))}
                disabled={currentPage === 1}
                className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-700
                  disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                aria-label="Page précédente"
              >
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
                </svg>
              </button>
              {Array.from({ length: totalPages }, (_, i) => i + 1).map(p => (
                <button
                  key={p}
                  onClick={() => setPage(p)}
                  aria-current={p === currentPage ? 'page' : undefined}
                  className={`w-7 h-7 rounded-lg text-xs font-medium transition-colors
                    ${p === currentPage
                      ? 'bg-indigo-600 text-white shadow shadow-indigo-500/30'
                      : 'text-slate-400 hover:text-white hover:bg-slate-700'}`}
                >
                  {p}
                </button>
              ))}
              <button
                onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                disabled={currentPage === totalPages}
                className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-700
                  disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                aria-label="Page suivante"
              >
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                </svg>
              </button>
            </div>
          </div>
        )}
      </div>

      {/* ── Animation keyframes (inject once) ────────────────────────────── */}
      <style>{`
        @keyframes slideIn {
          from { opacity: 0; transform: translateX(1rem); }
          to   { opacity: 1; transform: translateX(0);    }
        }
      `}</style>
    </div>
  );
};

export default InvoicesList;
