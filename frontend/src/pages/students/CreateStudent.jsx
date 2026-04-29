import React, { useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { PageHeader, Card, Input, Select, Button } from '../../components/ui';
import { ArrowLeftIcon, PlusIcon, CheckCircleIcon, UserIcon, AcademicCapIcon, DocumentTextIcon } from '@heroicons/react/24/outline';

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

const SectionTitle = ({ icon: Icon, children }) => (
  <div className="flex items-center gap-2 mb-5">
    <div className="w-8 h-8 bg-blue-100 dark:bg-blue-900/40 rounded-lg flex items-center justify-center">
      <Icon className="w-4 h-4 text-blue-600 dark:text-blue-400" />
    </div>
    <h2 className="text-sm font-semibold text-gray-900 dark:text-white uppercase tracking-wide">{children}</h2>
  </div>
);

export default function CreateStudent({ onBack, onSubmit }) {
  const navigate = useNavigate();
  const [form, setForm]       = useState(INITIAL_FORM);
  const [touched, setTouched] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [success, setSuccess]     = useState(false);

  const handleBack = onBack || (() => navigate('/students'));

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
      <div className="flex items-center justify-center min-h-[60vh]">
        <Card className="max-w-md w-full text-center p-8">
          <div className="w-16 h-16 bg-green-100 dark:bg-green-500/20 rounded-full flex items-center justify-center mx-auto mb-6">
            <CheckCircleIcon className="w-8 h-8 text-green-600 dark:text-green-400" />
          </div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">Étudiant créé !</h2>
          <p className="text-gray-500 dark:text-gray-400 mb-8">{form.firstName} {form.lastName} a bien été ajouté.</p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Button onClick={handleBack} variant="primary">Retour à la liste</Button>
            <Button onClick={handleReset} variant="secondary">Ajouter un autre</Button>
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-8 flex items-center gap-4">
        <button
          onClick={handleBack}
          className="p-2 -ml-2 rounded-xl text-gray-500 hover:text-gray-900 hover:bg-gray-100 dark:text-gray-400 dark:hover:text-white dark:hover:bg-gray-800 transition-colors"
        >
          <ArrowLeftIcon className="w-5 h-5" />
        </button>
        <PageHeader title="Ajouter un étudiant" />
      </div>

      {submitted && !isValid && (
        <div className="flex items-center gap-3 bg-rose-50 dark:bg-rose-500/10 border border-rose-200 dark:border-rose-500/20 rounded-xl px-4 py-3 mb-6 text-sm text-rose-700 dark:text-rose-400">
          Veuillez corriger les erreurs avant de soumettre.
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate>
        <div className="space-y-6">
          <Card>
            <SectionTitle icon={UserIcon}>Informations personnelles</SectionTitle>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <Input label="Prénom" name="firstName" value={form.firstName} onChange={handleChange} onBlur={handleBlur} error={touched.firstName && errors.firstName} required />
              <Input label="Nom" name="lastName" value={form.lastName} onChange={handleChange} onBlur={handleBlur} error={touched.lastName && errors.lastName} required />
              <Input label="Email" type="email" name="email" value={form.email} onChange={handleChange} onBlur={handleBlur} error={touched.email && errors.email} required />
              <Input label="Téléphone" type="tel" name="phone" value={form.phone} onChange={handleChange} onBlur={handleBlur} error={touched.phone && errors.phone} />
              <Input label="Date de naissance" type="date" name="birthDate" value={form.birthDate} onChange={handleChange} onBlur={handleBlur} error={touched.birthDate && errors.birthDate} />
              <Input label="Adresse" name="address" value={form.address} onChange={handleChange} onBlur={handleBlur} error={touched.address && errors.address} />
            </div>
          </Card>

          <Card>
            <SectionTitle icon={AcademicCapIcon}>Informations académiques</SectionTitle>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
              <Select label="Niveau" name="level" value={form.level} onChange={handleChange} onBlur={handleBlur} error={touched.level && errors.level} required>
                <option value="">— Choisir —</option>
                {LEVELS.map(l => <option key={l} value={l}>{l}</option>)}
              </Select>
              <Select label="Groupe" name="group" value={form.group} onChange={handleChange} onBlur={handleBlur} error={touched.group && errors.group} required>
                <option value="">— Choisir —</option>
                {GROUPS.map(g => <option key={g} value={g}>{g}</option>)}
              </Select>
              <Select label="Statut" name="status" value={form.status} onChange={handleChange} onBlur={handleBlur} error={touched.status && errors.status} required>
                {STATUSES.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
              </Select>
            </div>
          </Card>

          <Card>
            <SectionTitle icon={DocumentTextIcon}>Remarques</SectionTitle>
            <textarea
              name="notes"
              value={form.notes}
              onChange={handleChange}
              onBlur={handleBlur}
              rows={3}
              placeholder="Informations complémentaires, observations…"
              className="w-full px-3.5 py-2.5 text-sm border-0 rounded-xl bg-white dark:bg-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 dark:ring-gray-700 focus:ring-2 focus:ring-blue-500 transition-all text-gray-900 dark:text-white resize-none"
            />
          </Card>

          <div className="flex flex-col-reverse sm:flex-row gap-3 justify-end pt-4">
            <Button type="button" onClick={handleBack} variant="secondary">Annuler</Button>
            <Button type="submit" variant="primary">
              <PlusIcon className="w-4 h-4 mr-2" />
              Créer l'étudiant
            </Button>
          </div>
        </div>
      </form>
    </div>
  );
}