import React, { useState, useMemo, useCallback } from 'react';
import { PageHeader, Card, Button, Badge, Input, Select } from '../../components/ui';
import { 
  PlusIcon,
  EyeIcon,
  PencilSquareIcon,
  TrashIcon,
  MagnifyingGlassIcon,
  DocumentTextIcon
} from '@heroicons/react/24/outline';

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
  paid:    { label: 'Payée',     variant: 'success' },
  pending: { label: 'En attente', variant: 'warning' },
  overdue: { label: 'En retard', variant: 'danger'  },
  draft:   { label: 'Brouillon', variant: 'gray'    },
};

const PAGE_SIZE = 5;

// ─── Sub-components ───────────────────────────────────────────────────────────

/** Status badge pill */
const StatusBadge = React.memo(({ status }) => {
  const cfg = STATUS_CONFIG[status] ?? STATUS_CONFIG.draft;
  return <Badge variant={cfg.variant}>{cfg.label}</Badge>;
});

/** Column sort icon */
const SortIcon = ({ column, sortKey, sortDir }) => {
  if (sortKey !== column) return <span className="text-gray-300 dark:text-gray-600 text-xs opacity-0 group-hover:opacity-100 transition-opacity">↕</span>;
  return <span className="text-indigo-500 text-xs">{sortDir === 'asc' ? '↑' : '↓'}</span>;
};

/** Single invoice row */
const InvoiceRow = React.memo(({ invoice, onView, onEdit, onDelete }) => (
  <tr className="border-b border-gray-100 dark:border-gray-800 hover:bg-gray-50/50 dark:hover:bg-gray-800/50 transition-colors group">
    <td className="px-4 py-3.5">
      <span className="text-indigo-600 dark:text-indigo-400 font-mono text-sm font-bold">{invoice.id}</span>
    </td>
    <td className="px-4 py-3.5">
      <span className="text-gray-900 dark:text-white font-bold text-sm">{invoice.client}</span>
    </td>
    <td className="px-4 py-3.5 text-gray-600 dark:text-gray-300 text-sm font-medium">
      {new Date(invoice.date).toLocaleDateString('fr-FR')}
    </td>
    <td className="px-4 py-3.5 text-gray-600 dark:text-gray-300 text-sm font-medium">
      {new Date(invoice.dueDate).toLocaleDateString('fr-FR')}
    </td>
    <td className="px-4 py-3.5">
      <span className="text-gray-900 dark:text-white font-bold font-mono">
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
          className="p-1.5 rounded-lg text-gray-400 hover:text-indigo-600 dark:hover:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-900/30 transition-colors"
          title="Voir"
        >
          <EyeIcon className="w-5 h-5" />
        </button>
        <button
          onClick={() => onEdit(invoice)}
          aria-label={`Modifier la facture ${invoice.id}`}
          className="p-1.5 rounded-lg text-gray-400 hover:text-amber-600 dark:hover:text-amber-400 hover:bg-amber-50 dark:hover:bg-amber-900/30 transition-colors"
          title="Modifier"
        >
          <PencilSquareIcon className="w-5 h-5" />
        </button>
        <button
          onClick={() => onDelete(invoice.id)}
          aria-label={`Supprimer la facture ${invoice.id}`}
          className="p-1.5 rounded-lg text-gray-400 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/30 transition-colors"
          title="Supprimer"
        >
          <TrashIcon className="w-5 h-5" />
        </button>
      </div>
    </td>
  </tr>
));

// ─── Main Component ───────────────────────────────────────────────────────────

export default function InvoicesList({ onCreateInvoice, onViewInvoice, onEditInvoice }) {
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

  const COLS = [
    { key: 'id',      label: 'N° Facture'    },
    { key: 'client',  label: 'Client'        },
    { key: 'date',    label: 'Date'          },
    { key: 'dueDate', label: 'Échéance'      },
    { key: 'amount',  label: 'Montant'       },
    { key: 'status',  label: 'Statut'        },
  ];

  return (
    <div className="space-y-6 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">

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
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <PageHeader 
          title="Factures" 
          subtitle={`${stats.total} facture${stats.total > 1 ? 's' : ''} au total`}
        />
        <Button
          onClick={onCreateInvoice}
          icon={PlusIcon}
        >
          Nouvelle facture
        </Button>
      </div>

      {/* ── Stats cards ───────────────────────────────────────────────────── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Payées',     value: stats.paid,    colorClass: 'text-emerald-600 dark:text-emerald-400', bgClass: 'bg-emerald-50 dark:bg-emerald-900/20', borderClass: 'border-emerald-100 dark:border-emerald-800/50' },
          { label: 'En attente', value: stats.pending, colorClass: 'text-amber-600 dark:text-amber-400', bgClass: 'bg-amber-50 dark:bg-amber-900/20', borderClass: 'border-amber-100 dark:border-amber-800/50' },
          { label: 'En retard',  value: stats.overdue, colorClass: 'text-red-600 dark:text-red-400', bgClass: 'bg-red-50 dark:bg-red-900/20', borderClass: 'border-red-100 dark:border-red-800/50' },
          {
            label: 'Revenus encaissés',
            value: stats.revenue.toLocaleString('fr-FR', { style: 'currency', currency: 'EUR' }),
            colorClass: 'text-indigo-600 dark:text-indigo-400',
            bgClass: 'bg-indigo-50 dark:bg-indigo-900/20',
            borderClass: 'border-indigo-100 dark:border-indigo-800/50'
          },
        ].map((card) => (
          <Card key={card.label} padding="p-5" className={`${card.bgClass} border ${card.borderClass}`}>
            <p className="text-gray-500 dark:text-gray-400 text-xs font-bold uppercase tracking-wider mb-1">{card.label}</p>
            <p className={`${card.colorClass} text-2xl font-black`}>{card.value}</p>
          </Card>
        ))}
      </div>

      <Card padding="p-0" className="overflow-hidden">
        {/* ── Toolbar ───────────────────────────────────────────────────────── */}
        <div className="p-4 border-b border-gray-100 dark:border-gray-800 bg-gray-50/50 dark:bg-gray-800/30 flex flex-col sm:flex-row gap-4">
          <div className="flex-1 min-w-[200px]">
            <Input
              icon={MagnifyingGlassIcon}
              placeholder="Rechercher par client ou numéro…"
              value={search}
              onChange={e => { setSearch(e.target.value); setPage(1); }}
            />
          </div>

          <div className="w-full sm:w-64">
            <Select
              value={statusFilter}
              onChange={e => { setStatusFilter(e.target.value); setPage(1); }}
              options={[
                { value: 'all', label: 'Tous les statuts' },
                { value: 'paid', label: 'Payées' },
                { value: 'pending', label: 'En attente' },
                { value: 'overdue', label: 'En retard' },
                { value: 'draft', label: 'Brouillons' },
              ]}
            />
          </div>
        </div>

        {/* ── Table ─────────────────────────────────────────────────────────── */}
        <div className="overflow-x-auto">
          <table className="w-full min-w-[800px]" aria-label="Liste des factures">
            <thead>
              <tr className="border-b border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/50">
                {COLS.map(col => (
                  <th
                    key={col.key}
                    scope="col"
                    onClick={() => handleSort(col.key)}
                    className="px-4 py-3 text-left text-xs font-bold text-gray-500 dark:text-gray-400 uppercase
                      tracking-wider cursor-pointer select-none hover:text-gray-700 dark:hover:text-gray-200 transition-colors group"
                    aria-sort={sortKey === col.key ? (sortDir === 'asc' ? 'ascending' : 'descending') : 'none'}
                  >
                    <span className="inline-flex items-center gap-1.5">
                      {col.label}
                      <SortIcon column={col.key} sortKey={sortKey} sortDir={sortDir} />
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
                  <td colSpan={7} className="px-4 py-16 text-center text-gray-500 dark:text-gray-400">
                    <DocumentTextIcon className="w-12 h-12 mx-auto mb-3 opacity-40" />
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
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
                </svg>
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
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                </svg>
              </button>
            </div>
          </div>
        )}
      </Card>
    </div>
  );
}
