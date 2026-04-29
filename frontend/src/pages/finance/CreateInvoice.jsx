import React, { useState, useCallback, useReducer } from 'react';
import { PageHeader, Card, Button, Input, Select } from '../../components/ui';
import { CheckIcon, PlusIcon, TrashIcon, ExclamationCircleIcon } from '@heroicons/react/24/outline';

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

/** A single invoice line item row */
const ItemRow = React.memo(({ item, index, onUpdate, onRemove, canRemove }) => (
  <div className="grid grid-cols-12 gap-2 items-end py-3 border-b border-gray-100 dark:border-gray-800 last:border-b-0 group">
    {/* Description */}
    <div className="col-span-12 sm:col-span-5">
      {index === 0 && (
        <p className="text-xs text-gray-500 dark:text-gray-400 font-bold uppercase tracking-wider mb-1.5">Description</p>
      )}
      <Input
        value={item.description}
        onChange={e => onUpdate(item.id, 'description', e.target.value)}
        placeholder="Prestation ou produit…"
        aria-label={`Description ligne ${index + 1}`}
      />
    </div>
    {/* Qty */}
    <div className="col-span-3 sm:col-span-1">
      {index === 0 && <p className="text-xs text-gray-500 dark:text-gray-400 font-bold uppercase tracking-wider mb-1.5">Qté</p>}
      <Input
        type="number" min="0" step="0.5"
        value={item.qty}
        onChange={e => onUpdate(item.id, 'qty', parseFloat(e.target.value) || 0)}
        aria-label={`Quantité ligne ${index + 1}`}
      />
    </div>
    {/* Unit */}
    <div className="col-span-4 sm:col-span-2">
      {index === 0 && <p className="text-xs text-gray-500 dark:text-gray-400 font-bold uppercase tracking-wider mb-1.5">Unité</p>}
      <Select
        value={item.unit}
        onChange={e => onUpdate(item.id, 'unit', e.target.value)}
        options={UNITS.map(u => ({ value: u, label: u }))}
        aria-label={`Unité ligne ${index + 1}`}
      />
    </div>
    {/* Unit price */}
    <div className="col-span-5 sm:col-span-2">
      {index === 0 && <p className="text-xs text-gray-500 dark:text-gray-400 font-bold uppercase tracking-wider mb-1.5">P.U. HT</p>}
      <Input
        type="number" min="0" step="0.01"
        value={item.unitPrice}
        onChange={e => onUpdate(item.id, 'unitPrice', parseFloat(e.target.value) || 0)}
        aria-label={`Prix unitaire ligne ${index + 1}`}
      />
    </div>
    {/* Total */}
    <div className="col-span-8 sm:col-span-1 flex flex-col justify-end">
      {index === 0 && <p className="text-xs text-gray-500 dark:text-gray-400 font-bold uppercase tracking-wider mb-1.5">Total</p>}
      <p className="text-gray-900 dark:text-white text-sm font-bold font-mono py-2 text-right">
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
        className="p-1.5 rounded-lg text-gray-400 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/30
          disabled:opacity-20 disabled:cursor-not-allowed transition-colors"
      >
        <TrashIcon className="w-5 h-5" />
      </button>
    </div>
  </div>
));

// ─── Main Component ─────────────────────────────────────────────────────────────

export default function CreateInvoice({ onCancel, onSubmit }) {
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
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center p-8 font-sans">
        <div className="text-center max-w-sm">
          <div className="w-20 h-20 bg-emerald-100 dark:bg-emerald-900/30 rounded-full flex items-center justify-center mx-auto mb-5">
            <CheckIcon className="w-10 h-10 text-emerald-600 dark:text-emerald-400" />
          </div>
          <h2 className="text-gray-900 dark:text-white text-2xl font-bold mb-2">Facture créée !</h2>
          <p className="text-gray-500 dark:text-gray-400 mb-6 text-sm font-medium">La facture {form.invoiceNumber} a été créée avec succès.</p>
          <Button
            onClick={() => { setSubmitted(false); dispatch({ type: 'RESET' }); }}
            className="w-full justify-center"
          >
            Créer une autre facture
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">

      {/* ── Header ──────────────────────────────────────────────────────── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <PageHeader 
          title="Nouvelle facture" 
          subtitle={form.invoiceNumber}
        />
        <div className="flex items-center gap-3">
          <Button
            type="button" 
            onClick={onCancel}
            variant="secondary"
          >
            Annuler
          </Button>
          <Button
            type="submit" 
            form="create-invoice-form"
            icon={CheckIcon}
          >
            Enregistrer
          </Button>
        </div>
      </div>

      <form id="create-invoice-form" onSubmit={handleSubmit} noValidate className="space-y-6">

        {/* ── Invoice meta ─────────────────────────────────────────────── */}
        <Card>
          <h2 className="text-gray-500 dark:text-gray-400 font-bold text-sm uppercase tracking-wider mb-4">
            Informations générales
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <Input
              id="invoice-number" label="N° Facture"
              value={form.invoiceNumber}
              onChange={e => set('invoiceNumber', e.target.value)}
              placeholder="INV-2024-001"
            />
            <Select
              id="invoice-currency" label="Devise"
              value={form.currency}
              onChange={e => set('currency', e.target.value)}
              options={CURRENCIES.map(c => ({ value: c, label: c }))}
            />
            <Input
              id="invoice-date" label="Date d'émission" type="date"
              value={form.date}
              onChange={e => set('date', e.target.value)}
              error={errors.date}
              required
            />
            <Input
              id="invoice-due-date" label="Date d'échéance" type="date"
              value={form.dueDate}
              onChange={e => set('dueDate', e.target.value)}
              error={errors.dueDate}
              required
            />
          </div>
        </Card>

        {/* ── Client info ──────────────────────────────────────────────── */}
        <Card>
          <h2 className="text-gray-500 dark:text-gray-400 font-bold text-sm uppercase tracking-wider mb-4">
            Informations client
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              id="client-name" label="Nom / Société"
              value={form.client.name}
              onChange={e => dispatch({ type: 'SET_CLIENT', field: 'name', value: e.target.value })}
              placeholder="Vertex Systems"
              error={errors.clientName}
              required
            />
            <Input
              id="client-email" label="Email" type="email"
              value={form.client.email}
              onChange={e => dispatch({ type: 'SET_CLIENT', field: 'email', value: e.target.value })}
              placeholder="billing@client.fr"
              error={errors.clientEmail}
              required
            />
            <Input
              id="client-phone" label="Téléphone" type="tel"
              value={form.client.phone}
              onChange={e => dispatch({ type: 'SET_CLIENT', field: 'phone', value: e.target.value })}
              placeholder="+33 1 00 00 00 00"
            />
            <Input
              id="client-siret" label="SIRET"
              value={form.client.siret}
              onChange={e => dispatch({ type: 'SET_CLIENT', field: 'siret', value: e.target.value })}
              placeholder="000 000 000 00000"
            />
            <div className="sm:col-span-2">
              <label htmlFor="client-address" className="block text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-1.5">
                Adresse
              </label>
              <textarea
                id="client-address"
                value={form.client.address}
                onChange={e => dispatch({ type: 'SET_CLIENT', field: 'address', value: e.target.value })}
                placeholder="14 Avenue de la République&#10;75011 Paris"
                rows={2}
                className="w-full bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-700 rounded-xl px-3.5 py-2.5 text-gray-900 dark:text-white
                  placeholder-gray-400 dark:placeholder-gray-500 text-sm focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-colors resize-none"
              />
            </div>
          </div>
        </Card>

        {/* ── Line items ───────────────────────────────────────────────── */}
        <Card>
          <h2 className="text-gray-500 dark:text-gray-400 font-bold text-sm uppercase tracking-wider mb-4">
            Prestations
          </h2>
          {errors.items && (
            <p className="text-red-500 dark:text-red-400 text-xs mb-3 flex items-center gap-1 font-medium">
              <ExclamationCircleIcon className="w-4 h-4" />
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
            className="mt-4 inline-flex items-center gap-2 px-4 py-2 text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 dark:hover:text-indigo-300
              hover:bg-indigo-50 dark:hover:bg-indigo-900/30 rounded-xl text-sm font-bold transition-colors border border-indigo-200 dark:border-indigo-800/50"
            aria-label="Ajouter une ligne de prestation"
          >
            <PlusIcon className="w-4 h-4" />
            Ajouter une ligne
          </button>

          {/* Totals */}
          <div className="mt-6 pt-5 border-t border-gray-200 dark:border-gray-700 flex justify-end">
            <div className="w-72 space-y-2.5">
              <div className="flex justify-between text-gray-500 dark:text-gray-400 text-sm font-bold">
                <span>Sous-total HT</span>
                <span className="font-mono text-gray-900 dark:text-white">{fmt(subtotal, form.currency)}</span>
              </div>
              <div className="flex items-center justify-between text-gray-500 dark:text-gray-400 text-sm gap-2 font-bold">
                <div className="flex items-center gap-2">
                  <span>TVA</span>
                  <input
                    type="number" min="0" max="100" step="0.5"
                    value={form.taxRate}
                    onChange={e => set('taxRate', parseFloat(e.target.value) || 0)}
                    aria-label="Taux de TVA en pourcentage"
                    className="w-14 bg-gray-50 dark:bg-gray-900 border border-gray-300 dark:border-gray-700 rounded-lg px-2 py-0.5 text-center text-sm
                      text-gray-900 dark:text-white font-mono focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-colors"
                  />
                  <span>%</span>
                </div>
                <span className="font-mono text-gray-900 dark:text-white">{fmt(taxAmount, form.currency)}</span>
              </div>
              <div className="flex justify-between text-gray-900 dark:text-white font-black text-lg pt-2 border-t border-gray-200 dark:border-gray-700">
                <span>Total TTC</span>
                <span className="font-mono text-indigo-600 dark:text-indigo-400">{fmt(total, form.currency)}</span>
              </div>
            </div>
          </div>
        </Card>

        {/* ── Notes ────────────────────────────────────────────────────── */}
        <Card>
          <label htmlFor="invoice-notes" className="block text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-1.5">
            Notes & conditions de paiement
          </label>
          <textarea
            id="invoice-notes"
            value={form.notes}
            onChange={e => set('notes', e.target.value)}
            placeholder="Paiement sous 30 jours. Pénalités de retard…"
            rows={3}
            className="w-full bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-700 rounded-xl px-3.5 py-2.5 text-gray-900 dark:text-white
              placeholder-gray-400 dark:placeholder-gray-500 text-sm focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-colors resize-none"
          />
        </Card>

        {/* ── Submit (sticky mobile) ────────────────────────────────────── */}
        <div className="flex justify-end gap-3 pb-4">
          <Button
            type="button" 
            onClick={onCancel}
            variant="secondary"
          >
            Annuler
          </Button>
          <Button
            type="submit"
            icon={CheckIcon}
          >
            Enregistrer la facture
          </Button>
        </div>
      </form>
    </div>
  );
};
