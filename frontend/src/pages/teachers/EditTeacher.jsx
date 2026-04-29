import React, { useState, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useSubjects } from '../../contexts/SubjectsContext';
import { PageHeader, Card, Input, Select, Button } from '../../components/ui';
import { 
  ArrowLeftIcon, 
  ArrowPathIcon,
  CheckIcon,
  UserIcon,
  PhoneIcon,
  AcademicCapIcon,
  CameraIcon
} from '@heroicons/react/24/outline';

const MOCK_TEACHERS = {
  1: {
    id: 1, firstName: 'Sophie', lastName: 'Martin', email: 'sophie.martin@school.fr',
    subject: 'Mathématiques', status: 'active', phone: '06 12 34 56 78',
    hireDate: '2018-09-01', gender: 'Femme', address: '12 rue des Lilas, 75001 Paris',
    bio: 'Enseignante passionnée avec 10 ans d\'expérience.',
  },
};

const SECTIONS = [
  { key: 'identity', label: 'Identité', Icon: UserIcon },
  { key: 'contact', label: 'Contact', Icon: PhoneIcon },
  { key: 'professional', label: 'Professionnel', Icon: AcademicCapIcon },
];

export default function EditTeacher() {
  const params = useParams();
  const navigate = useNavigate();
  const { subjectNames } = useSubjects();
  const [activeSection, setActiveSection] = useState('identity');
  const [toast, setToast] = useState(null);

  const original = MOCK_TEACHERS[params.id] || MOCK_TEACHERS[1];
  const [form, setForm] = useState({ ...original });
  const [errors, setErrors] = useState({});

  const go = (path) => navigate(path);

  const hasChanged = JSON.stringify(form) !== JSON.stringify(original);

  const update = useCallback((field, value) => {
    setForm(f => ({ ...f, [field]: value }));
    setErrors(e => ({ ...e, [field]: '' }));
  }, []);

  const showToast = (msg, icon = <CheckIcon className="w-5 h-5 text-green-500" />) => {
    setToast({ msg, icon });
    setTimeout(() => setToast(null), 3000);
  };

  const validate = () => {
    const e = {};
    if (!form.firstName.trim()) e.firstName = 'Requis';
    if (!form.lastName.trim()) e.lastName = 'Requis';
    if (!form.email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) e.email = 'Email invalide';
    if (!form.phone.trim()) e.phone = 'Requis';
    if (!form.subject) e.subject = 'Requis';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSave = () => {
    if (!validate()) { showToast('Veuillez corriger les erreurs', <span className="text-xl">⚠️</span>); return; }
    console.log('Updated teacher:', form);
    showToast(`${form.firstName} ${form.lastName} mis à jour avec succès`);
    setTimeout(() => go('/teachers'), 1500);
  };

  const handleReset = () => { setForm({ ...original }); setErrors({}); };

  const initials = `${form.firstName.charAt(0)}${form.lastName.charAt(0)}`.toUpperCase();

  const ActiveSectionIcon = SECTIONS.find(s => s.key === activeSection)?.Icon;

  return (
    <div className="max-w-5xl mx-auto">
      {/* Toast Notification */}
      {toast && (
        <div className="fixed top-6 right-6 bg-white dark:bg-gray-800 text-gray-900 dark:text-white px-6 py-4 rounded-xl shadow-xl flex items-center gap-3 z-50 animate-in fade-in slide-in-from-right-8 duration-300 border border-gray-200 dark:border-gray-700">
          {toast.icon}
          <span className="font-medium">{toast.msg}</span>
        </div>
      )}

      <div className="mb-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <button
            onClick={() => go(`/teachers/${original.id}`)}
            className="p-2 -ml-2 rounded-xl text-gray-500 hover:text-gray-900 hover:bg-gray-100 dark:text-gray-400 dark:hover:text-white dark:hover:bg-gray-800 transition-colors"
          >
            <ArrowLeftIcon className="w-5 h-5" />
          </button>
          <PageHeader 
            title="Modifier l'Enseignant" 
            subtitle={`Modifiez les informations de ${original.firstName} ${original.lastName}`} 
          />
        </div>

        {/* Status Toggle */}
        <div className="flex items-center gap-3 bg-white dark:bg-gray-800 px-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm">
          <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Statut :</span>
          <button
            onClick={() => update('status', form.status === 'active' ? 'inactive' : 'active')}
            className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 dark:focus:ring-offset-gray-800 ${
              form.status === 'active' ? 'bg-green-500' : 'bg-gray-200 dark:bg-gray-700'
            }`}
          >
            <span
              className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                form.status === 'active' ? 'translate-x-6' : 'translate-x-1'
              }`}
            />
          </button>
          <span className={`text-sm font-bold ${form.status === 'active' ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'}`}>
            {form.status === 'active' ? 'Actif' : 'Inactif'}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Sidebar */}
        <div className="lg:col-span-1 flex flex-col gap-6">
          <Card padding="p-6" className="text-center">
            <div className="relative inline-block mb-4 group cursor-pointer">
              <div className="w-24 h-24 rounded-full bg-gradient-to-br from-blue-500 to-indigo-500 flex items-center justify-center text-white text-3xl font-bold shadow-inner mx-auto border-4 border-white dark:border-gray-800">
                {initials}
              </div>
              <div className="absolute bottom-0 right-0 w-8 h-8 bg-blue-600 rounded-full border-2 border-white dark:border-gray-800 flex items-center justify-center text-white shadow-sm group-hover:bg-blue-700 transition-colors">
                <CameraIcon className="w-4 h-4" />
              </div>
            </div>
            <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-1">{form.firstName} {form.lastName}</h2>
            <p className="text-sm text-gray-500 dark:text-gray-400">{form.subject || 'Matière non définie'}</p>
          </Card>

          <Card padding="p-2">
            <nav className="flex flex-col gap-1">
              {SECTIONS.map((s) => {
                const Icon = s.Icon;
                return (
                  <button
                    key={s.key}
                    onClick={() => setActiveSection(s.key)}
                    className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-colors ${
                      activeSection === s.key
                        ? 'bg-blue-50 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400'
                        : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900 dark:text-gray-400 dark:hover:bg-gray-800/50 dark:hover:text-white'
                    }`}
                  >
                    <Icon className="w-5 h-5" />
                    {s.label}
                    {errors[s.key] && <span className="w-2 h-2 rounded-full bg-red-500 ml-auto" />}
                  </button>
                );
              })}
            </nav>
          </Card>
        </div>

        {/* Main Form Area */}
        <div className="lg:col-span-3">
          <Card padding="p-0" className="overflow-hidden border border-gray-200 dark:border-gray-800 shadow-sm h-full flex flex-col">
            <div className="px-6 py-5 border-b border-gray-100 dark:border-gray-800 flex items-center justify-between bg-gray-50/50 dark:bg-gray-800/20">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-blue-100 dark:bg-blue-900/40 text-blue-600 dark:text-blue-400 rounded-lg">
                  {ActiveSectionIcon && <ActiveSectionIcon className="w-5 h-5" />}
                </div>
                <h2 className="text-lg font-bold text-gray-900 dark:text-white">
                  {SECTIONS.find(s => s.key === activeSection)?.label}
                </h2>
              </div>
              {hasChanged && (
                <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400 border border-amber-200 dark:border-amber-800/50">
                  <span className="w-1.5 h-1.5 rounded-full bg-amber-500 mr-1.5 animate-pulse"></span>
                  Modifications non sauvegardées
                </span>
              )}
            </div>

            <div className="p-6 sm:p-8 flex-1">
              {/* IDENTITY */}
              {activeSection === 'identity' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <Input label="Prénom" value={form.firstName} onChange={e => update('firstName', e.target.value)} error={errors.firstName} required />
                  <Input label="Nom" value={form.lastName} onChange={e => update('lastName', e.target.value)} error={errors.lastName} required />
                  
                  <div className="sm:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Genre
                    </label>
                    <div className="flex gap-4">
                      {['Homme', 'Femme', 'Autre'].map(g => (
                        <label key={g} className="flex items-center gap-2 cursor-pointer group">
                          <input type="radio" name="gender" value={g} checked={form.gender === g} onChange={() => update('gender', g)} className="w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 focus:ring-blue-500 dark:focus:ring-blue-600 dark:ring-offset-gray-800 focus:ring-2 dark:bg-gray-700 dark:border-gray-600" />
                          <span className="text-sm text-gray-700 dark:text-gray-300 group-hover:text-gray-900 dark:group-hover:text-white transition-colors">{g}</span>
                        </label>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* CONTACT */}
              {activeSection === 'contact' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <Input label="Email" type="email" value={form.email} onChange={e => update('email', e.target.value)} error={errors.email} required />
                  <Input label="Téléphone" type="tel" value={form.phone} onChange={e => update('phone', e.target.value)} error={errors.phone} required />
                  <div className="sm:col-span-2">
                    <Input label="Adresse" value={form.address || ''} onChange={e => update('address', e.target.value)} />
                  </div>
                </div>
              )}

              {/* PROFESSIONAL */}
              {activeSection === 'professional' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <Select label="Matière" value={form.subject} onChange={e => update('subject', e.target.value)} error={errors.subject} required>
                    <option value="">Sélectionner</option>
                    {subjectNames.length === 0 ? (
                      <option disabled>Aucune matière disponible — ajoutez-en dans "Matières"</option>
                    ) : (
                      subjectNames.map(s => <option key={s} value={s}>{s}</option>)
                    )}
                  </Select>
                  <Input label="Date d'embauche" type="date" value={form.hireDate} onChange={e => update('hireDate', e.target.value)} />
                  
                  <div className="sm:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Biographie</label>
                    <textarea 
                      className="block w-full rounded-xl border-0 py-2.5 px-3 text-gray-900 dark:text-white shadow-sm ring-1 ring-inset ring-gray-300 dark:ring-gray-700 focus:ring-2 focus:ring-inset focus:ring-blue-600 dark:focus:ring-blue-500 sm:text-sm sm:leading-6 transition-all bg-white dark:bg-gray-900 min-h-[120px] resize-y"
                      value={form.bio || ''} 
                      onChange={e => update('bio', e.target.value)} 
                      placeholder="Expérience et qualifications..." 
                    />
                  </div>
                </div>
              )}
            </div>

            <div className="p-5 bg-gray-50 dark:bg-gray-800/50 border-t border-gray-100 dark:border-gray-800 flex justify-between items-center flex-col-reverse sm:flex-row gap-4">
              <Button 
                variant="danger" 
                onClick={handleReset} 
                disabled={!hasChanged}
                className={!hasChanged ? 'opacity-40 cursor-not-allowed' : ''}
              >
                <ArrowPathIcon className="w-4 h-4 mr-2" />
                Réinitialiser
              </Button>
              <div className="flex gap-3 w-full sm:w-auto">
                <Button variant="secondary" onClick={() => go(`/teachers/${original.id}`)} className="flex-1 sm:flex-none justify-center">
                  Annuler
                </Button>
                <Button variant="primary" onClick={handleSave} className="flex-1 sm:flex-none justify-center">
                  <CheckIcon className="w-4 h-4 mr-2" />
                  Sauvegarder
                </Button>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}