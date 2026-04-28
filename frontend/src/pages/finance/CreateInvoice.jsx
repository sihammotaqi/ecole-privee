import React, { useState, useCallback, useReducer } from 'react';

// ─── Constants ──────────────────────────────────────────────────────────────────
const TAX_RATE = 20; // %
const CURRENCIES = ['EUR', 'USD', 'GBP', 'CHF', 'MAD'];
const UNITS = ['jours', 'heures', 'unité', 'mois', 'forfait'];

const emptyItem = () => ({
  id:        crypto.randomUUID?.() ?? Math.random().toString(36).slice(2),
  description: '',
  qty:       1,
  unit:      'jours',
  unitPrice: 0,
});

const initialState = {
  invoiceNumber: `INV-${new Date().getFullYear()}-${String(Date.now()).slice(-4)}`,
  currency:      'EUR',
  date:          new Date().toISOString().slice(0, 10),
  dueDate:       '',
  client: { name: '', email: '', phone: '', address: '', siret: '' },
  items:  [emptyItem()],
  notes:  '',
  taxRate: TAX_RATE,
};

// ─── Reducer ────────────────────────────────────────────────────────────────────
function reducer(state, action) {
  switch (action.type) {
    case 'SET_FIELD':
      return { ...state, [action.field]: action.value };
    case 'SET_CLIENT':
      return { ...state, client: { ...state.client, [action.field]: action.value } };
    case 'ADD_ITEM':
      return { ...state, items: [...state.items, emptyItem()] };
    case 'REMOVE_ITEM':
      return { ...state, items: state.items.filter(i => i.id !== action.id) };
    case 'UPDATE_ITEM':
      return {
        ...state,
        items: state.items.map(i => i.id === action.id ? { ...i, [action.field]: action.value } : i),
      };
    case 'RESET':
      return { ...initialState, items: [emptyItem()] };
    default:
      return state;
  }
}

// ─── Utilities ──────────────────────────────────────────────────────────────────
const fmt = (n, currency = 'EUR') =>
  Number(n).toLocaleString('fr-FR', { style: 'currency', currency });

// ─── Sub-components ─────────────────────────────────────────────────────────────

/** Labelled text input */
const Field = ({ id, label, type = 'text', value, onChange, placeholder = '', required = false, className = '', rows }) => (
  <div className={className}>
    <label htmlFor={id} className="block text-xs font-medium text-slate-400 mb-1.5 uppercase tracking-wider">
      {label}{required && <span className="text-red-400 ml-0.5" aria-hidden="true">*</span>}
    </label>
    {rows ? (
      <textarea
        id={id} rows={rows} value={value} onChange={onChange} placeholder={placeholder}
        className="w-full bg-slate-800/60 border border-slate-700/60 rounded-xl px-3.5 py-2.5 text-slate-200
          placeholder-slate-600 text-sm focus:outline-none focus:border-indigo-500 focus:ring-1
          focus:ring-indigo-500 transition-colors resize-none"
      />
    ) : (
      <input
        id={id} type={type} value={value} onChange={onChange} placeholder={placeholder} required={required}
        className="w-full bg-slate-800/60 border border-slate-700/60 rounded-xl px-3.5 py-2.5 text-slate-200
          placeholder-slate-600 text-sm focus:outline-none focus:border-indigo-500 focus:ring-1
          focus:ring-indigo-500 transition-colors"
      />
    )}
  </div>
);

/** A single invoice line item row */
const ItemRow = React.memo(({ item, index, onUpdate, onRemove, canRemove }) => (
  <div className="grid grid-cols-12 gap-2 items-end py-3 border-b border-slate-700/30 last:border-b-0 group">
    {/* Description */}
    <div className="col-span-12 sm:col-span-5">
      {index === 0 && (
        <p className="text-xs text-slate-500 uppercase tracking-wider mb-1.5">Description</p>
      )}
      <input
        type="text"
        value={item.description}
        onChange={e => onUpdate(item.id, 'description', e.target.value)}
        placeholder="Prestation ou produit…"
        aria-label={`Description ligne ${index + 1}`}
        className="w-full bg-slate-800/60 border border-slate-700/60 rounded-xl px-3 py-2 text-slate-200
          placeholder-slate-600 text-sm focus:outline-none focus:border-indigo-500 focus:ring-1
          focus:ring-indigo-500 transition-colors"
      />
    </div>
    {/* Qty */}
    <div className="col-span-3 sm:col-span-1">
      {index === 0 && <p className="text-xs text-slate-500 uppercase tracking-wider mb-1.5">Qté</p>}
      <input
        type="number" min="0" step="0.5"
        value={item.qty}
        onChange={e => onUpdate(item.id, 'qty', parseFloat(e.target.value) || 0)}
        aria-label={`Quantité ligne ${index + 1}`}
        className="w-full bg-slate-800/60 border border-slate-700/60 rounded-xl px-2 py-2 text-slate-200
          text-sm text-center focus:outline-none focus:border-indigo-500 focus:ring-1
          focus:ring-indigo-500 transition-colors"
      />
    </div>
    {/* Unit */}
    <div className="col-span-4 sm:col-span-2">
      {index === 0 && <p className="text-xs text-slate-500 uppercase tracking-wider mb-1.5">Unité</p>}
      <select
        value={item.unit}
        onChange={e => onUpdate(item.id, 'unit', e.target.value)}
        aria-label={`Unité ligne ${index + 1}`}
        className="w-full bg-slate-800/60 border border-slate-700/60 rounded-xl px-2 py-2 text-slate-300
          text-sm focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500
          transition-colors cursor-pointer"
      >
        {UNITS.map(u => <option key={u} value={u}>{u}</option>)}
      </select>
    </div>
    {/* Unit price */}
    <div className="col-span-5 sm:col-span-2">
      {index === 0 && <p className="text-xs text-slate-500 uppercase tracking-wider mb-1.5">P.U. HT</p>}
      <input
        type="number" min="0" step="0.01"
        value={item.unitPrice}
        onChange={e => onUpdate(item.id, 'unitPrice', parseFloat(e.target.value) || 0)}
        aria-label={`Prix unitaire ligne ${index + 1}`}
        className="w-full bg-slate-800/60 border border-slate-700/60 rounded-xl px-3 py-2 text-slate-200
          text-sm font-mono focus:outline-none focus:border-indigo-500 focus:ring-1
          focus:ring-indigo-500 transition-colors"
      />
    </div>
    {/* Total */}
    <div className="col-span-8 sm:col-span-1 flex flex-col justify-end">
      {index === 0 && <p className="text-xs text-slate-500 uppercase tracking-wider mb-1.5">Total</p>}
      <p className="text-slate-200 text-sm font-semibold font-mono py-2 text-right">
        {fmt(item.qty * item.unitPrice)}
      </p>
    </div>
    {/* Remove button */}
    <div className="col-span-4 sm:col-span-1 flex items-end justify-end pb-0.5">
      {index === 0 && <div className="sm:h-[21px]" aria-hidden="true" />}
      <button
        type="button"
        onClick={() => onRemove(item.id)}
        disabled={!canRemove}
        aria-label={`Supprimer la ligne ${index + 1}`}
        className="p-1.5 rounded-lg text-slate-600 hover:text-red-400 hover:bg-red-500/10
          disabled:opacity-20 disabled:cursor-not-allowed transition-colors"
      >
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
        </svg>
      </button>
    </div>
  </div>
));

// ─── Main Component ─────────────────────────────────────────────────────────────

/**
 * CreateInvoice – Formulaire complet de création de facture.
 *
 * Props :
 *   onCancel  () => void
 *   onSubmit  (invoiceData) => void
 */
const CreateInvoice = ({ onCancel, onSubmit }) => {
  const [form, dispatch] = useReducer(reducer, { ...initialState, items: [emptyItem()] });
  const [errors, setErrors]     = useState({});
  const [submitted, setSubmitted] = useState(false);

  // ── Computed totals ──────────────────────────────────────────────────
  const subtotal  = form.items.reduce((s, i) => s + i.qty * i.unitPrice, 0);
  const taxAmount = subtotal * (form.taxRate / 100);
  const total     = subtotal + taxAmount;

  // ── Validation ────────────────────────────────────────────────────────
  const validate = useCallback(() => {
    const errs = {};
    if (!form.client.name.trim())  errs.clientName  = 'Nom du client requis';
    if (!form.client.email.trim()) errs.clientEmail = 'Email du client requis';
    if (!form.date)                errs.date        = 'Date d\'émission requise';
    if (!form.dueDate)             errs.dueDate     = 'Date d\'échéance requise';
    if (form.items.some(i => !i.description.trim())) errs.items = 'Toutes les descriptions sont requises';
    return errs;
  }, [form]);

  // ── Submit ────────────────────────────────────────────────────────────
  const handleSubmit = useCallback((e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }
    setErrors({});
    setSubmitted(true);
    onSubmit?.({ ...form, subtotal, taxAmount, total });
  }, [form, validate, onSubmit, subtotal, taxAmount, total]);

  const set = (field, value) => dispatch({ type: 'SET_FIELD', field, value });

  if (submitted) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-indigo-950
        flex items-center justify-center p-8 font-sans">
        <div className="text-center max-w-sm">
          <div className="w-20 h-20 bg-emerald-500/15 rounded-full flex items-center justify-center mx-auto mb-5">
            <svg className="w-10 h-10 text-emerald-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
            </svg>
          </div>
          <h2 className="text-white text-2xl font-bold mb-2">Facture créée !</h2>
          <p className="text-slate-400 mb-6 text-sm">La facture {form.invoiceNumber} a été créée avec succès.</p>
          <button
            onClick={() => { setSubmitted(false); dispatch({ type: 'RESET' }); }}
            className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold
              rounded-xl transition-all text-sm shadow-lg shadow-indigo-500/20"
          >
            Créer une autre facture
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-indigo-950 p-4 sm:p-6 lg:p-8 font-sans">

      {/* ── Header ──────────────────────────────────────────────────────── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">Nouvelle facture</h1>
          <p className="text-slate-400 mt-1 text-sm font-mono">{form.invoiceNumber}</p>
        </div>
        <div className="flex items-center gap-3">
          <button
            type="button" onClick={onCancel}
            className="px-4 py-2.5 text-slate-400 hover:text-white border border-slate-700 hover:border-slate-500
              rounded-xl text-sm font-medium transition-colors"
            aria-label="Annuler la création"
          >
            Annuler
          </button>
          <button
            type="submit" form="create-invoice-form"
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500
              text-white text-sm font-semibold rounded-xl transition-all shadow-lg shadow-indigo-500/20
              hover:shadow-indigo-500/40 hover:scale-[1.02] active:scale-95"
            aria-label="Enregistrer la facture"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
            </svg>
            Enregistrer
          </button>
        </div>
      </div>

      <form id="create-invoice-form" onSubmit={handleSubmit} noValidate>
        <div className="max-w-4xl mx-auto space-y-6">

          {/* ── Invoice meta ─────────────────────────────────────────────── */}
          <section aria-labelledby="meta-section"
            className="bg-slate-800/50 border border-slate-700/50 rounded-2xl p-5 backdrop-blur-sm">
            <h2 id="meta-section" className="text-slate-300 font-semibold text-sm uppercase tracking-wider mb-4">
              Informations générales
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <Field
                id="invoice-number" label="N° Facture"
                value={form.invoiceNumber}
                onChange={e => set('invoiceNumber', e.target.value)}
                placeholder="INV-2024-001"
              />
              <div>
                <label htmlFor="invoice-currency" className="block text-xs font-medium text-slate-400 mb-1.5 uppercase tracking-wider">
                  Devise
                </label>
                <select
                  id="invoice-currency"
                  value={form.currency}
                  onChange={e => set('currency', e.target.value)}
                  className="w-full bg-slate-800/60 border border-slate-700/60 rounded-xl px-3.5 py-2.5 text-slate-200
                    text-sm focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500
                    transition-colors cursor-pointer"
                >
                  {CURRENCIES.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              <div>
                <Field
                  id="invoice-date" label="Date d'émission" type="date"
                  value={form.date}
                  onChange={e => set('date', e.target.value)}
                  required
                />
                {errors.date && <p className="text-red-400 text-xs mt-1">{errors.date}</p>}
              </div>
              <div>
                <Field
                  id="invoice-due-date" label="Date d'échéance" type="date"
                  value={form.dueDate}
                  onChange={e => set('dueDate', e.target.value)}
                  required
                />
                {errors.dueDate && <p className="text-red-400 text-xs mt-1">{errors.dueDate}</p>}
              </div>
            </div>
          </section>

          {/* ── Client info ──────────────────────────────────────────────── */}
          <section aria-labelledby="client-section"
            className="bg-slate-800/50 border border-slate-700/50 rounded-2xl p-5 backdrop-blur-sm">
            <h2 id="client-section" className="text-slate-300 font-semibold text-sm uppercase tracking-wider mb-4">
              Informations client
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <Field
                  id="client-name" label="Nom / Société"
                  value={form.client.name}
                  onChange={e => dispatch({ type: 'SET_CLIENT', field: 'name', value: e.target.value })}
                  placeholder="Vertex Systems"
                  required
                />
                {errors.clientName && <p className="text-red-400 text-xs mt-1">{errors.clientName}</p>}
              </div>
              <div>
                <Field
                  id="client-email" label="Email" type="email"
                  value={form.client.email}
                  onChange={e => dispatch({ type: 'SET_CLIENT', field: 'email', value: e.target.value })}
                  placeholder="billing@client.fr"
                  required
                />
                {errors.clientEmail && <p className="text-red-400 text-xs mt-1">{errors.clientEmail}</p>}
              </div>
              <Field
                id="client-phone" label="Téléphone" type="tel"
                value={form.client.phone}
                onChange={e => dispatch({ type: 'SET_CLIENT', field: 'phone', value: e.target.value })}
                placeholder="+33 1 00 00 00 00"
              />
              <Field
                id="client-siret" label="SIRET"
                value={form.client.siret}
                onChange={e => dispatch({ type: 'SET_CLIENT', field: 'siret', value: e.target.value })}
                placeholder="000 000 000 00000"
              />
              <Field
                id="client-address" label="Adresse"
                value={form.client.address}
                onChange={e => dispatch({ type: 'SET_CLIENT', field: 'address', value: e.target.value })}
                placeholder="14 Avenue de la République&#10;75011 Paris"
                rows={2}
                className="sm:col-span-2"
              />
            </div>
          </section>

          {/* ── Line items ───────────────────────────────────────────────── */}
          <section aria-labelledby="items-section"
            className="bg-slate-800/50 border border-slate-700/50 rounded-2xl p-5 backdrop-blur-sm">
            <h2 id="items-section" className="text-slate-300 font-semibold text-sm uppercase tracking-wider mb-4">
              Prestations
            </h2>
            {errors.items && (
              <p className="text-red-400 text-xs mb-3 flex items-center gap-1">
                <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                {errors.items}
              </p>
            )}
            <div>
              {form.items.map((item, idx) => (
                <ItemRow
                  key={item.id}
                  item={item}
                  index={idx}
                  canRemove={form.items.length > 1}
                  onUpdate={(id, field, value) => dispatch({ type: 'UPDATE_ITEM', id, field, value })}
                  onRemove={(id) => dispatch({ type: 'REMOVE_ITEM', id })}
                />
              ))}
            </div>
            <button
              type="button"
              onClick={() => dispatch({ type: 'ADD_ITEM' })}
              className="mt-4 inline-flex items-center gap-2 px-4 py-2 text-indigo-400 hover:text-indigo-300
                hover:bg-indigo-500/10 rounded-xl text-sm font-medium transition-colors border border-indigo-500/30
                hover:border-indigo-500/50"
              aria-label="Ajouter une ligne de prestation"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
              </svg>
              Ajouter une ligne
            </button>

            {/* Totals */}
            <div className="mt-6 pt-5 border-t border-slate-700/50 flex justify-end">
              <div className="w-72 space-y-2.5">
                <div className="flex justify-between text-slate-400 text-sm">
                  <span>Sous-total HT</span>
                  <span className="font-mono font-medium text-slate-200">{fmt(subtotal, form.currency)}</span>
                </div>
                <div className="flex items-center justify-between text-slate-400 text-sm gap-2">
                  <div className="flex items-center gap-2">
                    <span>TVA</span>
                    <input
                      type="number" min="0" max="100" step="0.5"
                      value={form.taxRate}
                      onChange={e => set('taxRate', parseFloat(e.target.value) || 0)}
                      aria-label="Taux de TVA en pourcentage"
                      className="w-14 bg-slate-700 border border-slate-600 rounded-lg px-2 py-0.5 text-center text-sm
                        text-slate-200 font-mono focus:outline-none focus:border-indigo-500 focus:ring-1
                        focus:ring-indigo-500 transition-colors"
                    />
                    <span>%</span>
                  </div>
                  <span className="font-mono font-medium text-slate-200">{fmt(taxAmount, form.currency)}</span>
                </div>
                <div className="flex justify-between text-white font-bold text-lg pt-2 border-t border-slate-600">
                  <span>Total TTC</span>
                  <span className="font-mono text-indigo-400">{fmt(total, form.currency)}</span>
                </div>
              </div>
            </div>
          </section>

          {/* ── Notes ────────────────────────────────────────────────────── */}
          <section className="bg-slate-800/50 border border-slate-700/50 rounded-2xl p-5 backdrop-blur-sm">
            <Field
              id="invoice-notes" label="Notes & conditions de paiement"
              value={form.notes}
              onChange={e => set('notes', e.target.value)}
              placeholder="Paiement sous 30 jours. Pénalités de retard…"
              rows={3}
            />
          </section>

          {/* ── Submit (sticky mobile) ────────────────────────────────────── */}
          <div className="flex justify-end gap-3 pb-4">
            <button
              type="button" onClick={onCancel}
              className="px-5 py-2.5 text-slate-400 hover:text-white border border-slate-700 hover:border-slate-500
                rounded-xl text-sm font-medium transition-colors"
            >
              Annuler
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-2 px-6 py-2.5 bg-indigo-600 hover:bg-indigo-500
                text-white text-sm font-semibold rounded-xl transition-all shadow-lg shadow-indigo-500/20
                hover:shadow-indigo-500/40 hover:scale-[1.02] active:scale-95"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
              </svg>
              Enregistrer la facture
            </button>
          </div>
        </div>
      </form>
    </div>
  );
};

export default CreateInvoice;
