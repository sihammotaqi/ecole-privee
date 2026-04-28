import React, { useState, useCallback } from 'react';

/**
 * CreateStudent — Formulaire de création d'un étudiant
 * Fonctionnalités : validation en temps réel, étapes multi-sections, feedback visuel
 */

// ── Constants ──────────────────────────────────────────────────────
const LEVELS  = ['L1', 'L2', 'L3', 'M1', 'M2'];
const GROUPS  = ['A', 'B', 'C', 'D'];
const STATUSES = [
  { value: 'active',   label: 'Actif' },
  { value: 'inactive', label: 'Inactif' },
  { value: 'warning',  label: 'Attention' },
];

const INITIAL_FORM = {
  firstName:    '',
  lastName:     '',
  email:        '',
  phone:        '',
  birthDate:    '',
  address:      '',
  level:        '',
  group:        '',
  status:       'active',
  notes:        '',
};

// ── Validation ────────────────────────────────────────────────────
const validators = {
  firstName: v => v.trim().length >= 2   ? null : 'Minimum 2 caractères.',
  lastName:  v => v.trim().length >= 2   ? null : 'Minimum 2 caractères.',
  email:     v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) ? null : 'Email invalide.',
  phone:     v => !v || /^[\d\s+\-().]{7,20}$/.test(v) ? null : 'Numéro invalide.',
  birthDate: v => !v || new Date(v) < new Date()        ? null : 'Date invalide.',
  level:     v => v ? null : 'Veuillez choisir un niveau.',
  group:     v => v ? null : 'Veuillez choisir un groupe.',
};

const validate = (form) => {
  const errs = {};
  Object.entries(validators).forEach(([k, fn]) => {
    const msg = fn(form[k]);
    if (msg) errs[k] = msg;
  });
  return errs;
};

// ── Sub-components ────────────────────────────────────────────────

const Field = ({ label, error, touched, required, children }) => (
  <div>
    <label className="block text-sm font-medium text-slate-700 mb-1.5">
      {label}{required && <span className="text-rose-500 ml-0.5" aria-hidden="true">*</span>}
    </label>
    {children}
    {touched && error && (
      <p role="alert" className="mt-1 text-xs text-rose-500 flex items-center gap-1">
        <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" /></svg>
        {error}
      </p>
    )}
  </div>
);

const inputClass = (error, touched) =>
  `w-full px-3.5 py-2.5 text-sm border rounded-xl bg-white focus:outline-none focus:ring-2 transition placeholder:text-slate-300 ${
    error && touched
      ? 'border-rose-300 focus:ring-rose-300 text-rose-700'
      : 'border-slate-200 focus:ring-violet-400 focus:border-transparent text-slate-800'
  }`;

const SectionTitle = ({ icon, children }) => (
  <div className="flex items-center gap-2 mb-5">
    <div className="w-7 h-7 bg-violet-100 rounded-lg flex items-center justify-center" aria-hidden="true">
      <svg className="w-4 h-4 text-violet-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={icon} />
      </svg>
    </div>
    <h2 className="text-sm font-semibold text-slate-700 uppercase tracking-wide">{children}</h2>
  </div>
);

// ── Main Component ────────────────────────────────────────────────

export default function CreateStudent({ onBack, onSubmit }) {
  const [form, setForm]       = useState(INITIAL_FORM);
  const [touched, setTouched] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [success, setSuccess]     = useState(false);

  const errors = validate(form);
  const isValid = Object.keys(errors).length === 0;

  const handleChange = useCallback((e) => {
    const { name, value } = e.target;
    setForm(prev => ({ ...prev, [name]: value }));
  }, []);

  const handleBlur = useCallback((e) => {
    setTouched(prev => ({ ...prev, [e.target.name]: true }));
  }, []);

  const handleSubmit = (e) => {
    e.preventDefault();
    setSubmitted(true);
    // Touch all fields to show errors
    const allTouched = Object.keys(INITIAL_FORM).reduce((a, k) => ({ ...a, [k]: true }), {});
    setTouched(allTouched);
    if (!isValid) return;
    setSuccess(true);
    onSubmit?.(form);
  };

  const handleReset = () => {
    setForm(INITIAL_FORM);
    setTouched({});
    setSubmitted(false);
    setSuccess(false);
  };

  if (success) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6 font-sans">
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-10 text-center max-w-sm w-full">
          <div className="w-14 h-14 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-4" aria-hidden="true">
            <svg className="w-7 h-7 text-emerald-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
            </svg>
          </div>
          <h2 className="text-xl font-bold text-slate-900 mb-2">Étudiant créé !</h2>
          <p className="text-sm text-slate-500 mb-6">{form.firstName} {form.lastName} a bien été ajouté.</p>
          <div className="flex gap-3 justify-center">
            <button onClick={onBack}      className="px-4 py-2 text-sm font-semibold bg-violet-600 hover:bg-violet-700 text-white rounded-xl transition-all active:scale-95">Retour à la liste</button>
            <button onClick={handleReset} className="px-4 py-2 text-sm font-semibold bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl transition-all">Ajouter un autre</button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 p-4 md:p-8 font-sans">
      {/* ── Header ── */}
      <div className="flex items-center gap-3 mb-8">
        <button
          onClick={onBack}
          className="inline-flex items-center gap-2 text-sm text-slate-500 hover:text-slate-900 transition-colors"
          aria-label="Retour"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
          Retour
        </button>
        <span className="text-slate-300 select-none">/</span>
        <h1 className="text-xl font-bold text-slate-900">Ajouter un étudiant</h1>
      </div>

      {/* ── Progress bar ── */}
      {submitted && !isValid && (
        <div role="alert" className="flex items-center gap-3 bg-rose-50 border border-rose-200 rounded-xl px-4 py-3 mb-6 text-sm text-rose-700">
          <svg className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
          </svg>
          Veuillez corriger les erreurs avant de soumettre.
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate aria-label="Formulaire de création d'étudiant">
        <div className="space-y-6">

          {/* ── Personal info ── */}
          <Section>
            <SectionTitle icon="M16 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0zM12 14a7 7 0 0 0-7 7h14a7 7 0 0 0-7-7z">
              Informations personnelles
            </SectionTitle>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Field label="Prénom" error={errors.firstName} touched={touched.firstName} required>
                <input name="firstName" type="text" value={form.firstName} onChange={handleChange} onBlur={handleBlur}
                  placeholder="Camille" className={inputClass(errors.firstName, touched.firstName)} autoComplete="given-name" />
              </Field>
              <Field label="Nom" error={errors.lastName} touched={touched.lastName} required>
                <input name="lastName" type="text" value={form.lastName} onChange={handleChange} onBlur={handleBlur}
                  placeholder="Fontaine" className={inputClass(errors.lastName, touched.lastName)} autoComplete="family-name" />
              </Field>
              <Field label="Email" error={errors.email} touched={touched.email} required>
                <input name="email" type="email" value={form.email} onChange={handleChange} onBlur={handleBlur}
                  placeholder="prenom.nom@univ.fr" className={inputClass(errors.email, touched.email)} autoComplete="email" />
              </Field>
              <Field label="Téléphone" error={errors.phone} touched={touched.phone}>
                <input name="phone" type="tel" value={form.phone} onChange={handleChange} onBlur={handleBlur}
                  placeholder="+33 6 12 34 56 78" className={inputClass(errors.phone, touched.phone)} autoComplete="tel" />
              </Field>
              <Field label="Date de naissance" error={errors.birthDate} touched={touched.birthDate}>
                <input name="birthDate" type="date" value={form.birthDate} onChange={handleChange} onBlur={handleBlur}
                  className={inputClass(errors.birthDate, touched.birthDate)} />
              </Field>
              <Field label="Adresse" error={errors.address} touched={touched.address}>
                <input name="address" type="text" value={form.address} onChange={handleChange} onBlur={handleBlur}
                  placeholder="12 rue des Lilas, Paris" className={inputClass(errors.address, touched.address)} autoComplete="street-address" />
              </Field>
            </div>
          </Section>

          {/* ── Academic info ── */}
          <Section>
            <SectionTitle icon="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.746 0 3.332.477 4.5 1.253v13C19.832 18.477 18.246 18 16.5 18c-1.746 0-3.332.477-4.5 1.253">
              Informations académiques
            </SectionTitle>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <Field label="Niveau" error={errors.level} touched={touched.level} required>
                <select name="level" value={form.level} onChange={handleChange} onBlur={handleBlur}
                  className={`${inputClass(errors.level, touched.level)} cursor-pointer`}>
                  <option value="">— Choisir —</option>
                  {LEVELS.map(l => <option key={l} value={l}>{l}</option>)}
                </select>
              </Field>
              <Field label="Groupe" error={errors.group} touched={touched.group} required>
                <select name="group" value={form.group} onChange={handleChange} onBlur={handleBlur}
                  className={`${inputClass(errors.group, touched.group)} cursor-pointer`}>
                  <option value="">— Choisir —</option>
                  {GROUPS.map(g => <option key={g} value={g}>{g}</option>)}
                </select>
              </Field>
              <Field label="Statut" error={errors.status} touched={touched.status} required>
                <select name="status" value={form.status} onChange={handleChange} onBlur={handleBlur}
                  className={`${inputClass(errors.status, touched.status)} cursor-pointer`}>
                  {STATUSES.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
                </select>
              </Field>
            </div>
          </Section>

          {/* ── Notes ── */}
          <Section>
            <SectionTitle icon="M7 8h10M7 12h4m1 8l-4-4H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-3l-4 4z">
              Remarques
            </SectionTitle>
            <textarea
              name="notes"
              value={form.notes}
              onChange={handleChange}
              onBlur={handleBlur}
              rows={3}
              placeholder="Informations complémentaires, observations…"
              className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-violet-400 focus:border-transparent transition placeholder:text-slate-300 text-slate-800 resize-none"
            />
          </Section>

          {/* ── Actions ── */}
          <div className="flex flex-col-reverse sm:flex-row gap-3 justify-end pt-2">
            <button
              type="button"
              onClick={onBack}
              className="px-6 py-2.5 text-sm font-semibold text-slate-600 bg-white border border-slate-200 rounded-xl hover:bg-slate-50 transition-all active:scale-95"
            >
              Annuler
            </button>
            <button
              type="submit"
              className="inline-flex items-center justify-center gap-2 px-6 py-2.5 text-sm font-semibold text-white bg-violet-600 hover:bg-violet-700 rounded-xl shadow-sm transition-all active:scale-95 disabled:opacity-50"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
              Créer l'étudiant
            </button>
          </div>

        </div>
      </form>
    </div>
  );
}

const Section = ({ children }) => (
  <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">{children}</div>
);