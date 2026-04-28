import React, { useState, useMemo, useCallback } from 'react';

// ─── Mock Data ────────────────────────────────────────────────────────────────
const MOCK_PAYMENTS = [
  { id: 'PAY-001', invoiceId: 'INV-2024-001', client: 'Acme Corp',        amount: 4850.00, method: 'virement',  date: '2024-01-28', status: 'completed', ref: 'VIR-ACME-2401' },
  { id: 'PAY-002', invoiceId: 'INV-2024-004', client: 'BrightPath Inc',   amount: 3150.75, method: 'cheque',    date: '2024-02-20', status: 'completed', ref: 'CHQ-2024-047'  },
  { id: 'PAY-003', invoiceId: 'INV-2024-007', client: 'Vertex Systems',   amount: 18750.00, method: 'virement', date: '2024-03-15', status: 'completed', ref: 'VIR-VRTX-0315' },
  { id: 'PAY-004', invoiceId: 'INV-2024-002', client: 'TechVision Ltd',   amount: 12300.50, method: 'carte',    date: '2024-03-20', status: 'pending',   ref: 'CB-2024-112'   },
  { id: 'PAY-005', invoiceId: 'INV-2024-003', client: 'Nova Solutions',   amount: 7200.00,  method: 'virement', date: '2024-03-22', status: 'failed',    ref: 'VIR-NOVA-0322' },
  { id: 'PAY-006', invoiceId: 'INV-2024-006', client: 'Meridian Group',   amount: 5500.00,  method: 'paypal',   date: '2024-03-25', status: 'pending',   ref: 'PP-2024-088'   },
  { id: 'PAY-007', invoiceId: 'INV-2024-008', client: 'Pinnacle Co',      amount: 2300.00,  method: 'cheque',   date: '2024-03-28', status: 'failed',    ref: 'CHQ-2024-091'  },
];

// ─── Config ───────────────────────────────────────────────────────────────────
const STATUS_CFG = {
  completed: { label: 'Réglé',      bg: 'bg-emerald-500/15', text: 'text-emerald-400', dot: 'bg-emerald-400' },
  pending:   { label: 'En attente', bg: 'bg-amber-500/15',   text: 'text-amber-400',   dot: 'bg-amber-400'   },
  failed:    { label: 'Échoué',     bg: 'bg-red-500/15',     text: 'text-red-400',     dot: 'bg-red-400'     },
};

const METHOD_CFG = {
  virement: { label: 'Virement',  icon: '🏦' },
  cheque:   { label: 'Chèque',    icon: '📄' },
  carte:    { label: 'Carte',     icon: '💳' },
  paypal:   { label: 'PayPal',    icon: '🅿️' },
};

const PAGE_SIZE = 5;

// ─── Helpers ──────────────────────────────────────────────────────────────────
const fmt = (n) => n.toLocaleString('fr-FR', { style: 'currency', currency: 'EUR' });
const fmtDate = (d) => new Date(d).toLocaleDateString('fr-FR', { day: '2-digit', month: 'short', year: 'numeric' });

// ─── Sub-components ───────────────────────────────────────────────────────────

const StatusBadge = React.memo(({ status }) => {
  const c = STATUS_CFG[status] ?? STATUS_CFG.pending;
  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold ${c.bg} ${c.text}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${c.dot}`} />
      {c.label}
    </span>
  );
});

const MethodBadge = React.memo(({ method }) => {
  const m = METHOD_CFG[method] ?? { label: method, icon: '💰' };
  return (
    <span className="inline-flex items-center gap-1.5 text-slate-400 text-sm">
      <span>{m.icon}</span>
      {m.label}
    </span>
  );
});

const SortIcon = ({ col, sortKey, sortDir }) =>
  sortKey !== col
    ? <span className="text-slate-600 text-xs">↕</span>
    : <span className="text-indigo-400 text-xs">{sortDir === 'asc' ? '↑' : '↓'}</span>;

const PaymentRow = React.memo(({ payment, onRetry, onView }) => (
  <tr className="border-b border-slate-700/50 hover:bg-slate-700/30 transition-colors group">
    <td className="px-4 py-3.5">
      <span className="text-indigo-400 font-mono text-sm font-medium">{payment.id}</span>
    </td>
    <td className="px-4 py-3.5">
      <div>
        <p className="text-slate-200 font-medium text-sm">{payment.client}</p>
        <p className="text-slate-500 text-xs font-mono">{payment.invoiceId}</p>
      </div>
    </td>
    <td className="px-4 py-3.5 text-slate-300 text-sm">{fmtDate(payment.date)}</td>
    <td className="px-4 py-3.5"><MethodBadge method={payment.method} /></td>
    <td className="px-4 py-3.5">
      <span className="text-slate-500 font-mono text-xs">{payment.ref}</span>
    </td>
    <td className="px-4 py-3.5">
      <span className="text-slate-100 font-semibold font-mono">{fmt(payment.amount)}</span>
    </td>
    <td className="px-4 py-3.5"><StatusBadge status={payment.status} /></td>
    <td className="px-4 py-3.5">
      <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
        <button
          onClick={() => onView(payment)}
          aria-label={`Voir le paiement ${payment.id}`}
          title="Voir la facture"
          className="p-1.5 rounded-lg text-slate-400 hover:text-indigo-400 hover:bg-indigo-500/10 transition-colors"
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
            <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
          </svg>
        </button>
        {payment.status === 'failed' && (
          <button
            onClick={() => onRetry(payment)}
            aria-label={`Réessayer le paiement ${payment.id}`}
            title="Réessayer"
            className="p-1.5 rounded-lg text-slate-400 hover:text-amber-400 hover:bg-amber-500/10 transition-colors"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
          </button>
        )}
      </div>
    </td>
  </tr>
));

// ─── Main Component ───────────────────────────────────────────────────────────

/**
 * PaymentsList – Liste complète des paiements reçus avec KPIs, recherche,
 * filtre de statut/méthode, tri de colonnes et pagination.
 *
 * Props (optionnelles) :
 *   onViewPayment   (payment) => void
 *   onRetryPayment  (payment) => void
 *   onRecordPayment () => void
 */
const PaymentsList = ({ onViewPayment, onRetryPayment, onRecordPayment }) => {
  const [payments, setPayments]       = useState(MOCK_PAYMENTS);
  const [search, setSearch]           = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [methodFilter, setMethodFilter] = useState('all');
  const [sortKey, setSortKey]         = useState('date');
  const [sortDir, setSortDir]         = useState('desc');
  const [page, setPage]               = useState(1);
  const [toast, setToast]             = useState(null);

  // ── Helpers ──────────────────────────────────────────────────────────
  const showToast = useCallback((msg, type = 'success') => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3000);
  }, []);

  const handleRetry = useCallback((payment) => {
    onRetryPayment?.(payment);
    // Simulate optimistic update
    setPayments(prev => prev.map(p => p.id === payment.id ? { ...p, status: 'pending' } : p));
    showToast(`Paiement ${payment.id} soumis à nouveau.`, 'info');
  }, [onRetryPayment, showToast]);

  // ── Sort toggle ───────────────────────────────────────────────────────
  const handleSort = useCallback((key) => {
    setSortKey(prev => {
      if (prev === key) { setSortDir(d => d === 'asc' ? 'desc' : 'asc'); return key; }
      setSortDir('asc'); return key;
    });
    setPage(1);
  }, []);

  // ── Stats ─────────────────────────────────────────────────────────────
  const stats = useMemo(() => ({
    total:     payments.length,
    completed: payments.filter(p => p.status === 'completed').length,
    pending:   payments.filter(p => p.status === 'pending').length,
    failed:    payments.filter(p => p.status === 'failed').length,
    received:  payments.filter(p => p.status === 'completed').reduce((s, p) => s + p.amount, 0),
  }), [payments]);

  // ── Filtered + sorted data ────────────────────────────────────────────
  const processed = useMemo(() => {
    let data = payments.filter(p => {
      const q = search.toLowerCase();
      const matchSearch = p.client.toLowerCase().includes(q)
        || p.id.toLowerCase().includes(q)
        || p.invoiceId.toLowerCase().includes(q)
        || p.ref.toLowerCase().includes(q);
      const matchStatus = statusFilter === 'all' || p.status === statusFilter;
      const matchMethod = methodFilter === 'all' || p.method === methodFilter;
      return matchSearch && matchStatus && matchMethod;
    });

    data.sort((a, b) => {
      let va = a[sortKey], vb = b[sortKey];
      if (sortKey === 'amount') { va = Number(va); vb = Number(vb); }
      if (va < vb) return sortDir === 'asc' ? -1 : 1;
      if (va > vb) return sortDir === 'asc' ? 1 : -1;
      return 0;
    });
    return data;
  }, [payments, search, statusFilter, methodFilter, sortKey, sortDir]);

  const totalPages  = Math.max(1, Math.ceil(processed.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const paginated   = processed.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  const COLS = [
    { key: 'id',     label: 'Réf.'       },
    { key: 'client', label: 'Client'      },
    { key: 'date',   label: 'Date'        },
    { key: 'method', label: 'Méthode'     },
    { key: 'ref',    label: 'Réf. externe' },
    { key: 'amount', label: 'Montant'     },
    { key: 'status', label: 'Statut'      },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-indigo-950 p-4 sm:p-6 lg:p-8 font-sans">

      {/* ── Toast ─────────────────────────────────────────────────────── */}
      {toast && (
        <div
          role="alert"
          className={`fixed top-4 right-4 z-50 flex items-center gap-3 px-4 py-3 rounded-xl shadow-2xl
            text-sm font-medium border animate-[slideIn_0.3s_ease]
            ${toast.type === 'success' ? 'bg-emerald-900/80 border-emerald-600/50 text-emerald-200'
            : toast.type === 'info'    ? 'bg-indigo-900/80 border-indigo-600/50 text-indigo-200'
            :                           'bg-red-900/80 border-red-600/50 text-red-200'}`}
        >
          <svg className="w-4 h-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
          </svg>
          {toast.msg}
        </div>
      )}

      {/* ── Header ────────────────────────────────────────────────────── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">Paiements</h1>
          <p className="text-slate-400 mt-1 text-sm">{stats.total} paiement{stats.total > 1 ? 's' : ''} enregistrés</p>
        </div>
        <button
          onClick={onRecordPayment}
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500
            text-white text-sm font-semibold rounded-xl transition-all shadow-lg shadow-indigo-500/20
            hover:shadow-indigo-500/40 hover:scale-[1.02] active:scale-95 focus-visible:outline-none
            focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-900"
          aria-label="Enregistrer un nouveau paiement"
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
          </svg>
          Enregistrer un paiement
        </button>
      </div>

      {/* ── KPI cards ─────────────────────────────────────────────────── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {[
          { label: 'Réglés',      value: stats.completed, color: 'text-emerald-400', from: 'from-emerald-500/10' },
          { label: 'En attente',  value: stats.pending,   color: 'text-amber-400',   from: 'from-amber-500/10'   },
          { label: 'Échoués',     value: stats.failed,    color: 'text-red-400',     from: 'from-red-500/10'     },
          { label: 'Reçus (total)', value: fmt(stats.received), color: 'text-indigo-400', from: 'from-indigo-500/10' },
        ].map(card => (
          <div key={card.label}
            className={`bg-gradient-to-br ${card.from} to-slate-800/60 border border-slate-700/50
              rounded-2xl p-4 backdrop-blur-sm`}>
            <p className="text-slate-400 text-xs font-medium uppercase tracking-wider">{card.label}</p>
            <p className={`${card.color} text-xl sm:text-2xl font-bold mt-1`}>{card.value}</p>
          </div>
        ))}
      </div>

      {/* ── Toolbar ───────────────────────────────────────────────────── */}
      <div className="flex flex-col sm:flex-row gap-3 mb-5">
        {/* Search */}
        <div className="relative flex-1">
          <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500 pointer-events-none"
            fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <input
            id="payment-search"
            type="search"
            placeholder="Client, référence, facture…"
            value={search}
            onChange={e => { setSearch(e.target.value); setPage(1); }}
            className="w-full bg-slate-800/60 border border-slate-700/60 rounded-xl pl-9 pr-4 py-2.5
              text-slate-200 placeholder-slate-500 text-sm focus:outline-none focus:border-indigo-500
              focus:ring-1 focus:ring-indigo-500 transition-colors"
            aria-label="Rechercher un paiement"
          />
        </div>
        {/* Status */}
        <select
          id="payment-status-filter"
          value={statusFilter}
          onChange={e => { setStatusFilter(e.target.value); setPage(1); }}
          className="bg-slate-800/60 border border-slate-700/60 rounded-xl px-4 py-2.5
            text-slate-300 text-sm focus:outline-none focus:border-indigo-500 focus:ring-1
            focus:ring-indigo-500 transition-colors cursor-pointer"
          aria-label="Filtrer par statut"
        >
          <option value="all">Tous les statuts</option>
          <option value="completed">Réglés</option>
          <option value="pending">En attente</option>
          <option value="failed">Échoués</option>
        </select>
        {/* Method */}
        <select
          id="payment-method-filter"
          value={methodFilter}
          onChange={e => { setMethodFilter(e.target.value); setPage(1); }}
          className="bg-slate-800/60 border border-slate-700/60 rounded-xl px-4 py-2.5
            text-slate-300 text-sm focus:outline-none focus:border-indigo-500 focus:ring-1
            focus:ring-indigo-500 transition-colors cursor-pointer"
          aria-label="Filtrer par méthode de paiement"
        >
          <option value="all">Toutes les méthodes</option>
          <option value="virement">Virement</option>
          <option value="cheque">Chèque</option>
          <option value="carte">Carte</option>
          <option value="paypal">PayPal</option>
        </select>
      </div>

      {/* ── Table ─────────────────────────────────────────────────────── */}
      <div className="bg-slate-800/40 border border-slate-700/50 rounded-2xl backdrop-blur-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full" aria-label="Liste des paiements">
            <thead>
              <tr className="border-b border-slate-700/60 bg-slate-800/60">
                {COLS.map(col => (
                  <th
                    key={col.key} scope="col"
                    onClick={() => handleSort(col.key)}
                    className="px-4 py-3 text-left text-xs font-semibold text-slate-400 uppercase
                      tracking-wider cursor-pointer select-none hover:text-slate-200 transition-colors"
                    aria-sort={sortKey === col.key ? (sortDir === 'asc' ? 'ascending' : 'descending') : 'none'}
                  >
                    <span className="inline-flex items-center gap-1.5">
                      {col.label}
                      <SortIcon col={col.key} sortKey={sortKey} sortDir={sortDir} />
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
                  <td colSpan={8} className="px-4 py-16 text-center text-slate-500">
                    <svg className="w-10 h-10 mx-auto mb-3 opacity-40" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                        d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
                    </svg>
                    Aucun paiement trouvé
                  </td>
                </tr>
              ) : (
                paginated.map(payment => (
                  <PaymentRow
                    key={payment.id}
                    payment={payment}
                    onView={onViewPayment ?? (() => {})}
                    onRetry={handleRetry}
                  />
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* ── Pagination ─────────────────────────────────────────────── */}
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

      <style>{`
        @keyframes slideIn {
          from { opacity: 0; transform: translateX(1rem); }
          to   { opacity: 1; transform: translateX(0); }
        }
      `}</style>
    </div>
  );
};

export default PaymentsList;
