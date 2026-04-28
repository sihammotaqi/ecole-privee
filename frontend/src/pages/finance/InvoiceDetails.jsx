import React, { useState, useCallback } from 'react';

// ─── Mock invoice data (replace with real prop/fetch in production) ───────────
const MOCK_INVOICE = {
  id: 'INV-2024-007',
  status: 'paid',
  client: {
    name:    'Vertex Systems',
    email:   'billing@vertex-systems.io',
    phone:   '+33 1 23 45 67 89',
    address: '14 Avenue de la République\n75011 Paris, France',
    siret:   '321 654 987 00041',
  },
  issuer: {
    name:    'Mon Entreprise SAS',
    email:   'facturation@monentreprise.fr',
    address: '8 Rue de la Paix\n75002 Paris, France',
    siret:   '123 456 789 00012',
  },
  date:    '2024-03-01',
  dueDate: '2024-04-01',
  items: [
    { id: 1, description: 'Développement interface React – Sprint 1',     qty: 10, unit: 'jours', unitPrice: 750 },
    { id: 2, description: 'Développement interface React – Sprint 2',     qty: 8,  unit: 'jours', unitPrice: 750 },
    { id: 3, description: 'Intégration API REST & tests Cypress',         qty: 3,  unit: 'jours', unitPrice: 800 },
    { id: 4, description: 'Licence outil de monitoring annuelle',         qty: 1,  unit: 'unité', unitPrice: 450 },
    { id: 5, description: 'Formation équipe (demi-journée)',              qty: 1,  unit: 'unité', unitPrice: 600 },
  ],
  taxRate:    20,
  notes:      'Paiement sous 30 jours. Pénalités de retard : 3x taux légal. Escompte : néant.',
  paymentRef: 'VIREMENT-2024-03-15',
  paymentDate: '2024-03-15',
};

// ─── Status config ─────────────────────────────────────────────────────────────
const STATUS_CONFIG = {
  paid:    { label: 'Payée',      bg: 'bg-emerald-500/15', text: 'text-emerald-400', dot: 'bg-emerald-400', border: 'border-emerald-500/30' },
  pending: { label: 'En attente', bg: 'bg-amber-500/15',   text: 'text-amber-400',   dot: 'bg-amber-400',   border: 'border-amber-500/30'   },
  overdue: { label: 'En retard',  bg: 'bg-red-500/15',     text: 'text-red-400',     dot: 'bg-red-400',     border: 'border-red-500/30'     },
  draft:   { label: 'Brouillon',  bg: 'bg-slate-500/15',   text: 'text-slate-400',   dot: 'bg-slate-400',   border: 'border-slate-500/30'   },
};

// ─── Utilities ─────────────────────────────────────────────────────────────────
const fmt = (n) => n.toLocaleString('fr-FR', { style: 'currency', currency: 'EUR' });
const fmtDate = (d) => new Date(d).toLocaleDateString('fr-FR', { day: '2-digit', month: 'long', year: 'numeric' });

// ─── Sub-components ─────────────────────────────────────────────────────────────

const StatusBadge = React.memo(({ status }) => {
  const cfg = STATUS_CONFIG[status] ?? STATUS_CONFIG.draft;
  return (
    <span className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-sm font-semibold ${cfg.bg} ${cfg.text} border ${cfg.border}`}>
      <span className={`w-2 h-2 rounded-full ${cfg.dot} animate-pulse`} />
      {cfg.label}
    </span>
  );
});

/** Info block with label + value */
const Field = ({ label, value, mono = false }) => (
  <div>
    <dt className="text-xs text-slate-500 uppercase tracking-wider font-medium">{label}</dt>
    <dd className={`mt-0.5 text-slate-200 text-sm ${mono ? 'font-mono' : 'font-medium'}`}>{value}</dd>
  </div>
);

/** Address block with line breaks */
const AddressField = ({ label, name, email, address, siret }) => (
  <div>
    <p className="text-xs text-slate-500 uppercase tracking-wider font-medium mb-2">{label}</p>
    <p className="text-slate-200 font-semibold text-sm">{name}</p>
    <p className="text-slate-400 text-sm mt-0.5">{email}</p>
    {address.split('\n').map((line, i) => (
      <p key={i} className="text-slate-400 text-sm">{line}</p>
    ))}
    <p className="text-slate-500 text-xs mt-1 font-mono">SIRET : {siret}</p>
  </div>
);

// ─── Main Component ─────────────────────────────────────────────────────────────

/**
 * InvoiceDetails – Vue détaillée d'une facture.
 *
 * Props :
 *   invoice    object   Objet facture (défaut : MOCK_INVOICE)
 *   onBack     () => void
 *   onEdit     (invoice) => void
 *   onDownload (invoice) => void
 */
const InvoiceDetails = ({ invoice = MOCK_INVOICE, onBack, onEdit, onDownload }) => {
  const [copiedRef, setCopiedRef] = useState(false);

  // ── Computed totals ────────────────────────────────────────────────────
  const subtotal = invoice.items.reduce((sum, item) => sum + item.qty * item.unitPrice, 0);
  const taxAmount = subtotal * (invoice.taxRate / 100);
  const total = subtotal + taxAmount;

  // ── Copy reference to clipboard ────────────────────────────────────────
  const handleCopyRef = useCallback(() => {
    navigator.clipboard.writeText(invoice.id).then(() => {
      setCopiedRef(true);
      setTimeout(() => setCopiedRef(false), 2000);
    });
  }, [invoice.id]);

  const cfg = STATUS_CONFIG[invoice.status] ?? STATUS_CONFIG.draft;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-indigo-950 p-4 sm:p-6 lg:p-8 font-sans">

      {/* ── Back + actions bar ─────────────────────────────────────────── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">

        {/* Back */}
        <button
          onClick={onBack}
          className="inline-flex items-center gap-2 text-slate-400 hover:text-white text-sm
            transition-colors group focus-visible:outline-none"
          aria-label="Retour à la liste des factures"
        >
          <svg className="w-4 h-4 group-hover:-translate-x-0.5 transition-transform"
            fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
          </svg>
          Retour aux factures
        </button>

        {/* Action buttons */}
        <div className="flex items-center gap-2 flex-wrap">
          {invoice.status !== 'paid' && (
            <button
              onClick={() => onEdit?.(invoice)}
              className="inline-flex items-center gap-2 px-4 py-2 bg-slate-700 hover:bg-slate-600
                text-slate-200 text-sm font-medium rounded-xl transition-colors border border-slate-600"
              aria-label="Modifier la facture"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round"
                  d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
              </svg>
              Modifier
            </button>
          )}
          <button
            onClick={() => onDownload?.(invoice)}
            className="inline-flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-500
              text-white text-sm font-semibold rounded-xl transition-all shadow-lg shadow-indigo-500/20
              hover:shadow-indigo-500/40 hover:scale-[1.02] active:scale-95 focus-visible:outline-none
              focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-900"
            aria-label="Télécharger la facture en PDF"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
            </svg>
            Télécharger PDF
          </button>
        </div>
      </div>

      {/* ── Main card ──────────────────────────────────────────────────── */}
      <div className="max-w-4xl mx-auto space-y-6">

        {/* Header card */}
        <div className={`bg-slate-800/50 border border-slate-700/50 rounded-2xl p-6 backdrop-blur-sm`}>
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
            <div>
              {/* Invoice number with copy */}
              <div className="flex items-center gap-3 mb-2">
                <h1 className="text-2xl font-bold text-white font-mono tracking-tight">{invoice.id}</h1>
                <button
                  onClick={handleCopyRef}
                  title="Copier la référence"
                  aria-label="Copier la référence de la facture"
                  className="p-1.5 rounded-lg text-slate-500 hover:text-slate-200 hover:bg-slate-700 transition-colors"
                >
                  {copiedRef
                    ? <svg className="w-4 h-4 text-emerald-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}><path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" /></svg>
                    : <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" /></svg>
                  }
                </button>
              </div>
              <StatusBadge status={invoice.status} />
            </div>
            {/* Total amount */}
            <div className="text-right">
              <p className="text-slate-400 text-sm">Total TTC</p>
              <p className="text-3xl font-bold text-white mt-0.5">{fmt(total)}</p>
              {invoice.status === 'paid' && invoice.paymentDate && (
                <p className="text-emerald-400 text-xs mt-1">Payé le {fmtDate(invoice.paymentDate)}</p>
              )}
            </div>
          </div>

          {/* Dates row */}
          <dl className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-6 pt-6 border-t border-slate-700/50">
            <Field label="Date d'émission" value={fmtDate(invoice.date)} />
            <Field label="Date d'échéance" value={fmtDate(invoice.dueDate)} />
            {invoice.paymentRef && <Field label="Réf. paiement" value={invoice.paymentRef} mono />}
            <Field label="TVA" value={`${invoice.taxRate} %`} />
          </dl>
        </div>

        {/* Parties */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          <div className="bg-slate-800/50 border border-slate-700/50 rounded-2xl p-5 backdrop-blur-sm">
            <AddressField label="Émetteur" {...invoice.issuer} />
          </div>
          <div className="bg-slate-800/50 border border-slate-700/50 rounded-2xl p-5 backdrop-blur-sm">
            <AddressField label="Client" {...invoice.client} />
          </div>
        </div>

        {/* Line items */}
        <div className="bg-slate-800/50 border border-slate-700/50 rounded-2xl overflow-hidden backdrop-blur-sm">
          <div className="px-5 py-4 border-b border-slate-700/50">
            <h2 className="text-slate-300 font-semibold text-sm uppercase tracking-wider">Détail des prestations</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full" aria-label="Lignes de facture">
              <thead>
                <tr className="border-b border-slate-700/50 bg-slate-800/60">
                  {['Description', 'Qté', 'Unité', 'P.U. HT', 'Total HT'].map(col => (
                    <th key={col} scope="col"
                      className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider last:text-right">
                      {col}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {invoice.items.map((item, idx) => (
                  <tr key={item.id}
                    className={`border-b border-slate-700/30 ${idx % 2 === 0 ? '' : 'bg-slate-700/10'}`}>
                    <td className="px-4 py-3 text-slate-300 text-sm">{item.description}</td>
                    <td className="px-4 py-3 text-slate-400 text-sm">{item.qty}</td>
                    <td className="px-4 py-3 text-slate-400 text-sm">{item.unit}</td>
                    <td className="px-4 py-3 text-slate-400 text-sm font-mono">{fmt(item.unitPrice)}</td>
                    <td className="px-4 py-3 text-slate-200 text-sm font-semibold text-right font-mono">
                      {fmt(item.qty * item.unitPrice)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Totals */}
          <div className="px-5 py-4 border-t border-slate-700/50 flex justify-end">
            <div className="w-64 space-y-2">
              <div className="flex justify-between text-slate-400 text-sm">
                <span>Sous-total HT</span>
                <span className="font-mono">{fmt(subtotal)}</span>
              </div>
              <div className="flex justify-between text-slate-400 text-sm">
                <span>TVA {invoice.taxRate} %</span>
                <span className="font-mono">{fmt(taxAmount)}</span>
              </div>
              <div className="flex justify-between text-white font-bold text-base pt-2 border-t border-slate-700">
                <span>Total TTC</span>
                <span className="font-mono">{fmt(total)}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Notes */}
        {invoice.notes && (
          <div className="bg-slate-800/50 border border-slate-700/50 rounded-2xl p-5 backdrop-blur-sm">
            <h2 className="text-slate-500 text-xs font-semibold uppercase tracking-wider mb-2">Notes & conditions</h2>
            <p className="text-slate-400 text-sm leading-relaxed">{invoice.notes}</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default InvoiceDetails;
