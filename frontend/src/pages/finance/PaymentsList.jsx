import React, { useState, useMemo, useCallback } from 'react';
import { PageHeader, Card, Button, Badge, Input, Select } from '../../components/ui';
import { 
  PlusIcon,
  EyeIcon,
  ArrowPathIcon,
  MagnifyingGlassIcon,
  BuildingLibraryIcon, // Virement
  DocumentTextIcon, // Cheque
  CreditCardIcon, // Carte
  CurrencyDollarIcon, // Paypal
  ChevronLeftIcon,
  ChevronRightIcon
} from '@heroicons/react/24/outline';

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
  completed: { label: 'Réglé',      variant: 'success' },
  pending:   { label: 'En attente', variant: 'warning' },
  failed:    { label: 'Échoué',     variant: 'danger'  },
};

const METHOD_CFG = {
  virement: { label: 'Virement',  icon: BuildingLibraryIcon },
  cheque:   { label: 'Chèque',    icon: DocumentTextIcon },
  carte:    { label: 'Carte',     icon: CreditCardIcon },
  paypal:   { label: 'PayPal',    icon: CurrencyDollarIcon },
};

const PAGE_SIZE = 5;

// ─── Helpers ──────────────────────────────────────────────────────────────────
const fmt = (n) => n.toLocaleString('fr-FR', { style: 'currency', currency: 'EUR' });
const fmtDate = (d) => new Date(d).toLocaleDateString('fr-FR', { day: '2-digit', month: 'short', year: 'numeric' });

// ─── Sub-components ───────────────────────────────────────────────────────────

const StatusBadge = React.memo(({ status }) => {
  const c = STATUS_CFG[status] ?? STATUS_CFG.pending;
  return <Badge variant={c.variant}>{c.label}</Badge>;
});

const MethodBadge = React.memo(({ method }) => {
  const m = METHOD_CFG[method] ?? { label: method, icon: CurrencyDollarIcon };
  const Icon = m.icon;
  return (
    <span className="inline-flex items-center gap-1.5 text-gray-500 dark:text-gray-400 text-sm font-medium">
      <Icon className="w-4 h-4 text-gray-400 dark:text-gray-500" />
      {m.label}
    </span>
  );
});

const SortIcon = ({ col, sortKey, sortDir }) =>
  sortKey !== col
    ? <span className="text-gray-300 dark:text-gray-600 text-xs opacity-0 group-hover:opacity-100 transition-opacity">↕</span>
    : <span className="text-indigo-500 text-xs">{sortDir === 'asc' ? '↑' : '↓'}</span>;

const PaymentRow = React.memo(({ payment, onRetry, onView }) => (
  <tr className="border-b border-gray-100 dark:border-gray-800 hover:bg-gray-50/50 dark:hover:bg-gray-800/50 transition-colors group">
    <td className="px-4 py-3.5">
      <span className="text-indigo-600 dark:text-indigo-400 font-mono text-sm font-bold">{payment.id}</span>
    </td>
    <td className="px-4 py-3.5">
      <div>
        <p className="text-gray-900 dark:text-white font-bold text-sm">{payment.client}</p>
        <p className="text-gray-500 dark:text-gray-400 text-xs font-mono">{payment.invoiceId}</p>
      </div>
    </td>
    <td className="px-4 py-3.5 text-gray-600 dark:text-gray-300 text-sm font-medium">{fmtDate(payment.date)}</td>
    <td className="px-4 py-3.5"><MethodBadge method={payment.method} /></td>
    <td className="px-4 py-3.5">
      <span className="text-gray-500 dark:text-gray-400 font-mono text-xs">{payment.ref}</span>
    </td>
    <td className="px-4 py-3.5">
      <span className="text-gray-900 dark:text-white font-bold font-mono">{fmt(payment.amount)}</span>
    </td>
    <td className="px-4 py-3.5"><StatusBadge status={payment.status} /></td>
    <td className="px-4 py-3.5">
      <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
        <button
          onClick={() => onView(payment)}
          aria-label={`Voir le paiement ${payment.id}`}
          title="Voir la facture"
          className="p-1.5 rounded-lg text-gray-400 hover:text-indigo-600 dark:hover:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-900/30 transition-colors"
        >
          <EyeIcon className="w-5 h-5" />
        </button>
        {payment.status === 'failed' && (
          <button
            onClick={() => onRetry(payment)}
            aria-label={`Réessayer le paiement ${payment.id}`}
            title="Réessayer"
            className="p-1.5 rounded-lg text-gray-400 hover:text-amber-600 dark:hover:text-amber-400 hover:bg-amber-50 dark:hover:bg-amber-900/30 transition-colors"
          >
            <ArrowPathIcon className="w-5 h-5" />
          </button>
        )}
      </div>
    </td>
  </tr>
));

// ─── Main Component ───────────────────────────────────────────────────────────

export default function PaymentsList({ onViewPayment, onRetryPayment, onRecordPayment }) {
  const [payments, setPayments]       = useState(MOCK_PAYMENTS);
  const [search, setSearch]           = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [methodFilter, setMethodFilter] = useState('all');
  const [sortKey, setSortKey]         = useState('date');
  const [sortDir, setSortDir]         = useState('desc');
  const [page, setPage]               = useState(1);

  const handleRetry = useCallback((payment) => {
    onRetryPayment?.(payment);
    // Simulate optimistic update
    setPayments(prev => prev.map(p => p.id === payment.id ? { ...p, status: 'pending' } : p));
  }, [onRetryPayment]);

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
    <div className="space-y-6 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">

      {/* ── Header ────────────────────────────────────────────────────── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <PageHeader 
          title="Paiements" 
          subtitle={`${stats.total} paiement${stats.total > 1 ? 's' : ''} enregistrés`}
        />
        <Button
          onClick={onRecordPayment}
          icon={PlusIcon}
        >
          Enregistrer un paiement
        </Button>
      </div>

      {/* ── KPI cards ─────────────────────────────────────────────────── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Réglés',      value: stats.completed, colorClass: 'text-emerald-600 dark:text-emerald-400', bgClass: 'bg-emerald-50 dark:bg-emerald-900/20', borderClass: 'border-emerald-100 dark:border-emerald-800/50' },
          { label: 'En attente',  value: stats.pending,   colorClass: 'text-amber-600 dark:text-amber-400', bgClass: 'bg-amber-50 dark:bg-amber-900/20', borderClass: 'border-amber-100 dark:border-amber-800/50' },
          { label: 'Échoués',     value: stats.failed,    colorClass: 'text-red-600 dark:text-red-400', bgClass: 'bg-red-50 dark:bg-red-900/20', borderClass: 'border-red-100 dark:border-red-800/50' },
          { label: 'Reçus (total)', value: fmt(stats.received), colorClass: 'text-indigo-600 dark:text-indigo-400', bgClass: 'bg-indigo-50 dark:bg-indigo-900/20', borderClass: 'border-indigo-100 dark:border-indigo-800/50' },
        ].map(card => (
          <Card key={card.label} padding="p-5" className={`${card.bgClass} border ${card.borderClass}`}>
            <p className="text-gray-500 dark:text-gray-400 text-xs font-bold uppercase tracking-wider mb-1">{card.label}</p>
            <p className={`${card.colorClass} text-2xl font-black`}>{card.value}</p>
          </Card>
        ))}
      </div>

      <Card padding="p-0" className="overflow-hidden">
        {/* ── Toolbar ───────────────────────────────────────────────────── */}
        <div className="p-4 border-b border-gray-100 dark:border-gray-800 bg-gray-50/50 dark:bg-gray-800/30 flex flex-col sm:flex-row gap-4">
          <div className="flex-1 min-w-[200px]">
            <Input
              icon={MagnifyingGlassIcon}
              placeholder="Client, référence, facture…"
              value={search}
              onChange={e => { setSearch(e.target.value); setPage(1); }}
            />
          </div>
          <div className="w-full sm:w-48">
            <Select
              value={statusFilter}
              onChange={e => { setStatusFilter(e.target.value); setPage(1); }}
              options={[
                { value: 'all', label: 'Tous les statuts' },
                { value: 'completed', label: 'Réglés' },
                { value: 'pending', label: 'En attente' },
                { value: 'failed', label: 'Échoués' },
              ]}
            />
          </div>
          <div className="w-full sm:w-48">
            <Select
              value={methodFilter}
              onChange={e => { setMethodFilter(e.target.value); setPage(1); }}
              options={[
                { value: 'all', label: 'Toutes les méthodes' },
                { value: 'virement', label: 'Virement' },
                { value: 'cheque', label: 'Chèque' },
                { value: 'carte', label: 'Carte' },
                { value: 'paypal', label: 'PayPal' },
              ]}
            />
          </div>
        </div>

        {/* ── Table ─────────────────────────────────────────────────────── */}
        <div className="overflow-x-auto">
          <table className="w-full min-w-[800px]" aria-label="Liste des paiements">
            <thead>
              <tr className="border-b border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/50">
                {COLS.map(col => (
                  <th
                    key={col.key} scope="col"
                    onClick={() => handleSort(col.key)}
                    className="px-4 py-3 text-left text-xs font-bold text-gray-500 dark:text-gray-400 uppercase
                      tracking-wider cursor-pointer select-none hover:text-gray-700 dark:hover:text-gray-200 transition-colors group"
                    aria-sort={sortKey === col.key ? (sortDir === 'asc' ? 'ascending' : 'descending') : 'none'}
                  >
                    <span className="inline-flex items-center gap-1.5">
                      {col.label}
                      <SortIcon col={col.key} sortKey={sortKey} sortDir={sortDir} />
                    </span>
                  </th>
                ))}
                <th scope="col" className="px-4 py-3 text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody>
              {paginated.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-4 py-16 text-center text-gray-500 dark:text-gray-400">
                    <DocumentTextIcon className="w-12 h-12 mx-auto mb-3 opacity-40" />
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
          <div className="flex items-center justify-between px-4 py-3 border-t border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/50">
            <p className="text-gray-500 dark:text-gray-400 text-sm font-medium">
              {(currentPage - 1) * PAGE_SIZE + 1}–{Math.min(currentPage * PAGE_SIZE, processed.length)} sur {processed.length}
            </p>
            <div className="flex items-center gap-1" role="navigation" aria-label="Pagination">
              <button
                onClick={() => setPage(p => Math.max(1, p - 1))}
                disabled={currentPage === 1}
                className="p-1.5 rounded-lg text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white hover:bg-gray-200 dark:hover:bg-gray-700
                  disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                aria-label="Page précédente"
              >
                <ChevronLeftIcon className="w-5 h-5" />
              </button>
              {Array.from({ length: totalPages }, (_, i) => i + 1).map(p => (
                <button
                  key={p}
                  onClick={() => setPage(p)}
                  aria-current={p === currentPage ? 'page' : undefined}
                  className={`min-w-[32px] h-8 rounded-lg text-sm font-bold transition-colors
                    ${p === currentPage
                      ? 'bg-indigo-600 text-white shadow-md shadow-indigo-500/20'
                      : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white hover:bg-gray-200 dark:hover:bg-gray-700'}`}
                >
                  {p}
                </button>
              ))}
              <button
                onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                disabled={currentPage === totalPages}
                className="p-1.5 rounded-lg text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white hover:bg-gray-200 dark:hover:bg-gray-700
                  disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                aria-label="Page suivante"
              >
                <ChevronRightIcon className="w-5 h-5" />
              </button>
            </div>
          </div>
        )}
      </Card>
    </div>
  );
}
