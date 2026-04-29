import React, { useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSubjects } from '../../contexts/SubjectsContext';
import { PageHeader, Card, Input, Select, Button } from '../../components/ui';
import { 
  ArrowLeftIcon, 
  ArrowRightIcon,
  CheckCircleIcon,
  UserIcon,
  PhoneIcon,
  AcademicCapIcon,
  CheckIcon
} from '@heroicons/react/24/outline';

const INITIAL_FORM = {
  firstName: '', lastName: '', email: '', phone: '',
  subject: '', gender: '', address: '', hireDate: '', status: 'active', bio: '',
};

const INITIAL_ERRORS = Object.fromEntries(Object.keys(INITIAL_FORM).map(k => [k, '']));

const STEPS = [
  { label: 'Identité', Icon: UserIcon },
  { label: 'Contact', Icon: PhoneIcon },
  { label: 'Profil pro', Icon: AcademicCapIcon },
  { label: 'Confirmation', Icon: CheckCircleIcon },
];

export default function CreateTeacher() {
  const navigate = useNavigate();
  const { subjectNames } = useSubjects();
  const [step, setStep] = useState(0);
  const [form, setForm] = useState(INITIAL_FORM);
  const [errors, setErrors] = useState(INITIAL_ERRORS);
  const [submitted, setSubmitted] = useState(false);

  const go = (path) => navigate(path);

  const update = useCallback((field, value) => {
    setForm(f => ({ ...f, [field]: value }));
    setErrors(e => ({ ...e, [field]: '' }));
  }, []);

  const validate = (currentStep) => {
    const newErrors = { ...INITIAL_ERRORS };
    let valid = true;

    if (currentStep === 0) {
      if (!form.firstName.trim()) { newErrors.firstName = 'Le prénom est requis'; valid = false; }
      if (!form.lastName.trim()) { newErrors.lastName = 'Le nom est requis'; valid = false; }
      if (!form.gender) { newErrors.gender = 'Le genre est requis'; valid = false; }
    }
    if (currentStep === 1) {
      if (!form.email.trim()) { newErrors.email = "L'email est requis"; valid = false; }
      else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) { newErrors.email = 'Email invalide'; valid = false; }
      if (!form.phone.trim()) { newErrors.phone = 'Le téléphone est requis'; valid = false; }
    }
    if (currentStep === 2) {
      if (!form.subject) { newErrors.subject = 'La matière est requise'; valid = false; }
      if (!form.hireDate) { newErrors.hireDate = "La date d'embauche est requise"; valid = false; }
    }

    setErrors(newErrors);
    return valid;
  };

  const next = () => { if (validate(step)) setStep(s => s + 1); };
  const prev = () => setStep(s => s - 1);
  const handleSubmit = () => {
    if (validate(step)) {
      console.log('New Teacher:', form);
      setSubmitted(true);
    }
  };

  const initials = `${form.firstName.charAt(0)}${form.lastName.charAt(0)}`.toUpperCase() || '?';

  if (submitted) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Card className="max-w-md w-full text-center p-8">
          <div className="w-16 h-16 bg-green-100 dark:bg-green-500/20 rounded-full flex items-center justify-center mx-auto mb-6">
            <CheckCircleIcon className="w-8 h-8 text-green-600 dark:text-green-400" />
          </div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">Enseignant créé !</h2>
          <p className="text-gray-500 dark:text-gray-400 mb-8">{form.firstName} {form.lastName} a été ajouté à la liste des enseignants.</p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Button onClick={() => go('/teachers')} variant="primary">Voir la liste</Button>
            <Button onClick={() => { setForm(INITIAL_FORM); setErrors(INITIAL_ERRORS); setStep(0); setSubmitted(false); }} variant="secondary">Ajouter un autre</Button>
          </div>
        </Card>
      </div>
    );
  }

  const StepIcon = STEPS[step].Icon;

  return (
    <div className="max-w-3xl mx-auto">
      <div className="mb-8 flex items-center gap-4">
        <button
          onClick={() => go('/teachers')}
          className="p-2 -ml-2 rounded-xl text-gray-500 hover:text-gray-900 hover:bg-gray-100 dark:text-gray-400 dark:hover:text-white dark:hover:bg-gray-800 transition-colors"
        >
          <ArrowLeftIcon className="w-5 h-5" />
        </button>
        <PageHeader 
          title="Ajouter un Enseignant" 
          subtitle={`Remplissez le formulaire en ${STEPS.length} étapes`} 
        />
      </div>

      {/* Progress Stepper */}
      <div className="flex items-center mb-8 relative">
        <div className="absolute left-0 right-0 top-1/2 h-0.5 bg-gray-200 dark:bg-gray-800 -z-10 -translate-y-1/2"></div>
        {STEPS.map((s, i) => (
          <React.Fragment key={i}>
            <div className={`flex flex-col items-center flex-1 relative ${i === 0 ? 'items-start' : i === STEPS.length - 1 ? 'items-end' : ''}`}>
              <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm transition-all border-2
                ${i < step ? 'bg-blue-600 border-blue-600 text-white' : 
                  i === step ? 'bg-white dark:bg-gray-900 border-blue-600 text-blue-600 dark:text-blue-400' : 
                  'bg-white dark:bg-gray-900 border-gray-300 dark:border-gray-700 text-gray-400 dark:text-gray-600'}`}>
                {i < step ? <CheckIcon className="w-4 h-4" /> : i + 1}
              </div>
              <span className={`text-xs font-semibold mt-2 absolute -bottom-6 whitespace-nowrap
                ${i === step ? 'text-blue-600 dark:text-blue-400' : 
                  i < step ? 'text-gray-900 dark:text-white' : 
                  'text-gray-400 dark:text-gray-500'}`}>
                {s.label}
              </span>
            </div>
          </React.Fragment>
        ))}
      </div>

      <Card padding="p-0" className="mt-12 overflow-hidden border border-gray-200 dark:border-gray-800 shadow-sm">
        {/* Card Header */}
        <div className="bg-gradient-to-r from-blue-600 to-indigo-600 p-6 text-white flex items-center gap-4">
          <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center backdrop-blur-sm">
            <StepIcon className="w-6 h-6 text-white" />
          </div>
          <div>
            <h3 className="text-lg font-bold">Étape {step + 1} : {STEPS[step].label}</h3>
            <p className="text-blue-100 text-sm opacity-90">Étape {step + 1} sur {STEPS.length}</p>
          </div>
        </div>

        <div className="p-6 sm:p-8">
          {/* Avatar Preview */}
          {(form.firstName || form.lastName) && (
            <div className="flex items-center gap-4 mb-6 pb-6 border-b border-gray-100 dark:border-gray-800">
              <div className="w-16 h-16 rounded-full bg-gradient-to-br from-blue-500 to-indigo-500 flex items-center justify-center text-white text-xl font-bold shadow-inner">
                {initials}
              </div>
              <div>
                <strong className="text-lg text-gray-900 dark:text-white">{form.firstName} {form.lastName}</strong>
                {form.subject && <p className="text-gray-500 dark:text-gray-400 text-sm">{form.subject}</p>}
              </div>
            </div>
          )}

          {/* ── STEP 0 : Identité ── */}
          {step === 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <Input label="Prénom" value={form.firstName} onChange={e => update('firstName', e.target.value)} error={errors.firstName} required placeholder="Ex: Sophie" />
              <Input label="Nom" value={form.lastName} onChange={e => update('lastName', e.target.value)} error={errors.lastName} required placeholder="Ex: Martin" />
              
              <div className="sm:col-span-2">
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Genre <span className="text-red-500">*</span>
                </label>
                <div className="flex gap-4">
                  {['Homme', 'Femme', 'Autre'].map(g => (
                    <label key={g} className="flex items-center gap-2 cursor-pointer group">
                      <input type="radio" name="gender" value={g} checked={form.gender === g} onChange={() => update('gender', g)} className="w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 focus:ring-blue-500 dark:focus:ring-blue-600 dark:ring-offset-gray-800 focus:ring-2 dark:bg-gray-700 dark:border-gray-600" />
                      <span className="text-sm text-gray-700 dark:text-gray-300 group-hover:text-gray-900 dark:group-hover:text-white transition-colors">{g}</span>
                    </label>
                  ))}
                </div>
                {errors.gender && <p className="mt-1 text-xs text-red-500 flex items-center gap-1"><span className="w-3 h-3 block" aria-hidden="true" />{errors.gender}</p>}
              </div>
            </div>
          )}

          {/* ── STEP 1 : Contact ── */}
          {step === 1 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <Input label="Email" type="email" value={form.email} onChange={e => update('email', e.target.value)} error={errors.email} required placeholder="email@school.fr" />
              <Input label="Téléphone" type="tel" value={form.phone} onChange={e => update('phone', e.target.value)} error={errors.phone} required placeholder="06 XX XX XX XX" />
              <div className="sm:col-span-2">
                <Input label="Adresse" value={form.address} onChange={e => update('address', e.target.value)} placeholder="Adresse complète" />
              </div>
            </div>
          )}

          {/* ── STEP 2 : Profil pro ── */}
          {step === 2 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <Select label="Matière" value={form.subject} onChange={e => update('subject', e.target.value)} error={errors.subject} required>
                <option value="">Sélectionner une matière</option>
                {subjectNames.length === 0 ? (
                  <option disabled>Aucune matière disponible — ajoutez-en dans "Matières"</option>
                ) : (
                  subjectNames.map(s => <option key={s} value={s}>{s}</option>)
                )}
              </Select>
              <Input label="Date d'embauche" type="date" value={form.hireDate} onChange={e => update('hireDate', e.target.value)} error={errors.hireDate} required />
              
              <div className="sm:col-span-2">
                <Select label="Statut" value={form.status} onChange={e => update('status', e.target.value)}>
                  <option value="active">Actif</option>
                  <option value="inactive">Inactif</option>
                </Select>
              </div>
              <div className="sm:col-span-2">
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Biographie</label>
                <textarea 
                  className="block w-full rounded-xl border-0 py-2.5 px-3 text-gray-900 dark:text-white shadow-sm ring-1 ring-inset ring-gray-300 dark:ring-gray-700 focus:ring-2 focus:ring-inset focus:ring-blue-600 dark:focus:ring-blue-500 sm:text-sm sm:leading-6 transition-all bg-white dark:bg-gray-900 min-h-[90px] resize-y"
                  placeholder="Décrivez l'expérience et les qualifications de l'enseignant..."
                  value={form.bio} 
                  onChange={e => update('bio', e.target.value)} 
                />
              </div>
            </div>
          )}

          {/* ── STEP 3 : Confirmation ── */}
          {step === 3 && (
            <div className="animate-in fade-in slide-in-from-bottom-4 duration-300">
              <p className="text-gray-500 dark:text-gray-400 mb-6 text-sm">
                Vérifiez les informations avant de créer l'enseignant.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {[
                  ['Prénom', form.firstName], ['Nom', form.lastName],
                  ['Genre', form.gender], ['Email', form.email],
                  ['Téléphone', form.phone], ['Adresse', form.address || '—'],
                  ['Matière', form.subject], ['Date d\'embauche', form.hireDate ? new Date(form.hireDate).toLocaleDateString('fr-FR') : '—'],
                  ['Statut', form.status === 'active' ? 'Actif' : 'Inactif'],
                ].map(([l, v]) => (
                  <div key={l} className="bg-gray-50 dark:bg-gray-800/50 rounded-xl p-4 border border-gray-100 dark:border-gray-800">
                    <div className="text-xs font-semibold text-gray-400 dark:text-gray-500 uppercase tracking-wider mb-1">{l}</div>
                    <div className="text-sm font-medium text-gray-900 dark:text-white break-words">{v || '—'}</div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-6 bg-gray-50 dark:bg-gray-800/50 border-t border-gray-100 dark:border-gray-800 flex justify-between items-center flex-col-reverse sm:flex-row gap-3">
          <Button variant="secondary" onClick={step === 0 ? () => go('/teachers') : prev} className="w-full sm:w-auto">
            <ArrowLeftIcon className="w-4 h-4 mr-2" />
            {step === 0 ? 'Annuler' : 'Précédent'}
          </Button>
          {step < STEPS.length - 1 ? (
            <Button variant="primary" onClick={next} className="w-full sm:w-auto">
              Suivant
              <ArrowRightIcon className="w-4 h-4 ml-2" />
            </Button>
          ) : (
            <Button variant="primary" onClick={handleSubmit} className="w-full sm:w-auto bg-green-600 hover:bg-green-700 border-green-600 dark:border-green-600 text-white">
              <CheckCircleIcon className="w-4 h-4 mr-2" />
              Créer l'enseignant
            </Button>
          )}
        </div>
      </Card>
    </div>
  );
}