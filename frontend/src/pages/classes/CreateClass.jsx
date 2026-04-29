import React, { useState, useCallback } from 'react';
import { Card, Input, Select, Button } from '../../components/ui';
import { 
  ClipboardDocumentListIcon,
  UserGroupIcon,
  CalendarDaysIcon,
  CheckBadgeIcon,
  ArrowRightIcon,
  ArrowLeftIcon,
  CheckCircleIcon,
  AcademicCapIcon,
  ClockIcon
} from '@heroicons/react/24/outline';

// ─── Constantes ───────────────────────────────────────────────────────────────
const LEVELS = ['6ème', '5ème', '4ème', '3ème', 'Seconde', 'Première', 'Terminale'];
const SUBJECTS = ['Mathématiques', 'Français', 'Histoire-Géographie', 'Anglais', 'Sciences', 'Physique-Chimie', 'SVT', 'Éducation Physique', 'Arts Plastiques', 'Musique'];
const DAYS = ['Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi'];
const COLOR_OPTIONS = ['#4F46E5', '#0891B2', '#059669', '#D97706', '#7C3AED', '#DB2777', '#DC2626', '#EA580C'];

const STEPS = [
  { id: 1, title: 'Informations générales', Icon: ClipboardDocumentListIcon, desc: 'Nom, niveau, matière' },
  { id: 2, title: 'Enseignant & Salle', Icon: UserGroupIcon, desc: 'Affectation et localisation' },
  { id: 3, title: 'Planning', Icon: CalendarDaysIcon, desc: 'Jours et horaires' },
  { id: 4, title: 'Confirmation', Icon: CheckBadgeIcon, desc: 'Vérification finale' },
];

const ReviewRow = ({ label, value }) => (
  <div className="flex items-center justify-between py-3 border-b border-gray-100 dark:border-gray-800 last:border-0">
    <span className="text-sm text-gray-500 dark:text-gray-400">{label}</span>
    <span className="text-sm font-semibold text-gray-900 dark:text-white text-right">{value || '—'}</span>
  </div>
);

export default function CreateClass({ onSuccess, onCancel }) {
  const [step, setStep] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const [form, setForm] = useState({
    name: '', level: '', subject: '', description: '',
    teacher: '', teacherEmail: '', room: '', capacity: 30,
    days: [], startTime: '08:00', endTime: '10:00',
    color: '#4F46E5', status: 'active',
  });

  const [errors, setErrors] = useState({});

  const update = useCallback((field, value) => {
    setForm(prev => ({ ...prev, [field]: value }));
    if (errors[field]) setErrors(prev => ({ ...prev, [field]: '' }));
  }, [errors]);

  const toggleDay = (day) => {
    const days = form.days.includes(day) ? form.days.filter(d => d !== day) : [...form.days, day];
    update('days', days);
  };

  const validate = (targetStep) => {
    const errs = {};
    if (targetStep >= 1) {
      if (!form.name.trim()) errs.name = 'Le nom de la classe est requis';
      if (!form.level) errs.level = 'Veuillez sélectionner un niveau';
      if (!form.subject) errs.subject = 'Veuillez sélectionner une matière';
    }
    if (targetStep >= 2) {
      if (!form.teacher.trim()) errs.teacher = 'Le nom de l\'enseignant est requis';
      if (!form.room.trim()) errs.room = 'La salle est requise';
      if (form.teacherEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.teacherEmail)) errs.teacherEmail = 'Email invalide';
    }
    if (targetStep >= 3) {
      if (form.days.length === 0) errs.days = 'Sélectionnez au moins un jour';
    }
    return errs;
  };

  const goNext = () => {
    const errs = validate(step);
    if (Object.keys(errs).length > 0) { setErrors(errs); return; }
    setStep(s => s + 1);
  };

  const handleSubmit = async () => {
    const errs = validate(3);
    if (Object.keys(errs).length > 0) { setErrors(errs); return; }
    setIsSubmitting(true);
    await new Promise(r => setTimeout(r, 1400)); // Simule appel API
    setIsSubmitting(false);
    setSubmitted(true);
    setTimeout(() => onSuccess?.(form), 1600);
  };

  // ── Succès ──
  if (submitted) return (
    <div className="min-h-[80vh] flex items-center justify-center p-6">
      <div className="text-center max-w-md w-full animate-in zoom-in duration-500">
        <div className="w-20 h-20 bg-green-100 dark:bg-green-900/30 text-green-500 rounded-full flex items-center justify-center mx-auto mb-6">
          <CheckCircleIcon className="w-12 h-12" />
        </div>
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">Classe créée avec succès !</h2>
        <p className="text-gray-500 dark:text-gray-400 mb-8">
          La classe <strong className="text-gray-900 dark:text-white">{form.name}</strong> a été ajoutée à votre établissement.
        </p>
        <div className="h-1.5 w-full bg-gray-100 dark:bg-gray-800 rounded-full overflow-hidden">
          <div 
            className="h-full rounded-full animate-[progress_1.5s_ease-in-out_forwards]"
            style={{ backgroundColor: form.color }}
          />
        </div>
        <style>{`@keyframes progress { from { width: 0% } to { width: 100% } }`}</style>
      </div>
    </div>
  );

  return (
    <div className="max-w-3xl mx-auto pb-12">
      {/* ── Header ── */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white tracking-tight">Nouvelle Classe</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Étape {step} sur {STEPS.length}</p>
        </div>
        <Button variant="secondary" onClick={onCancel}>Annuler</Button>
      </div>

      {/* ── Stepper ── */}
      <Card padding="p-0" className="mb-8 overflow-hidden hidden sm:flex divide-x divide-gray-100 dark:divide-gray-800">
        {STEPS.map((s) => {
          const done = step > s.id;
          const active = step === s.id;
          return (
            <div 
              key={s.id} 
              onClick={() => done && setStep(s.id)}
              className={`flex-1 p-4 text-center transition-all ${done ? 'cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-800/50' : ''} ${active ? 'bg-blue-50/50 dark:bg-blue-900/10' : 'bg-white dark:bg-gray-800'}`}
              style={{ 
                borderBottomWidth: '2px', 
                borderBottomColor: active ? form.color : 'transparent' 
              }}
            >
              <div className="flex justify-center mb-2">
                {done ? (
                  <CheckCircleIcon className="w-6 h-6 text-green-500" />
                ) : (
                  <s.Icon 
                    className={`w-6 h-6 ${active ? '' : 'text-gray-400 dark:text-gray-500'}`} 
                    style={active ? { color: form.color } : {}}
                  />
                )}
              </div>
              <div 
                className={`text-xs font-bold ${active ? '' : (done ? 'text-gray-700 dark:text-gray-300' : 'text-gray-400 dark:text-gray-500')}`}
                style={active ? { color: form.color } : {}}
              >
                {s.title}
              </div>
            </div>
          );
        })}
      </Card>

      {/* Mobile Stepper */}
      <div className="sm:hidden mb-6 flex justify-between items-center">
        <span className="text-sm font-semibold text-gray-700 dark:text-gray-300">
          {STEPS.find(s => s.id === step)?.title}
        </span>
        <div className="flex gap-1">
          {STEPS.map(s => (
            <div 
              key={s.id} 
              className={`h-2 rounded-full transition-all ${step === s.id ? 'w-6' : 'w-2'}`}
              style={{ backgroundColor: step >= s.id ? form.color : 'var(--border-color, #E5E7EB)' }}
            />
          ))}
        </div>
      </div>

      {/* ── Formulaire ── */}
      <Card padding="p-6 sm:p-8">
        {/* STEP 1 : Infos générales */}
        {step === 1 && (
          <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-300">
            <h2 className="text-xl font-bold text-gray-900 dark:text-white flex items-center gap-2 border-b border-gray-100 dark:border-gray-800 pb-4">
              <AcademicCapIcon className="w-6 h-6 text-gray-400" />
              Informations générales
            </h2>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <Input 
                label="Nom de la classe" 
                required 
                error={errors.name}
                placeholder="ex : 6ème A, Seconde B..." 
                value={form.name} 
                onChange={e => update('name', e.target.value)} 
              />
              <Select 
                label="Niveau" 
                required 
                error={errors.level}
                value={form.level} 
                onChange={e => update('level', e.target.value)}
              >
                <option value="">Sélectionner un niveau</option>
                {LEVELS.map(l => <option key={l} value={l}>{l}</option>)}
              </Select>
            </div>
            
            <Select 
              label="Matière principale" 
              required 
              error={errors.subject}
              value={form.subject} 
              onChange={e => update('subject', e.target.value)}
            >
              <option value="">Sélectionner une matière</option>
              {SUBJECTS.map(s => <option key={s} value={s}>{s}</option>)}
            </Select>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                Description <span className="text-gray-400 font-normal ml-1">(Optionnel)</span>
              </label>
              <textarea 
                className="block w-full rounded-xl border-0 py-2.5 px-3 text-gray-900 dark:text-white shadow-sm ring-1 ring-inset ring-gray-300 dark:ring-gray-700 focus:ring-2 focus:ring-inset focus:ring-blue-600 dark:focus:ring-blue-500 sm:text-sm sm:leading-6 transition-all bg-white dark:bg-gray-900 min-h-[100px] resize-y"
                placeholder="Objectifs, particularités de la classe..." 
                value={form.description} 
                onChange={e => update('description', e.target.value)} 
              />
              <p className="mt-1.5 text-xs text-gray-500 dark:text-gray-400">Courte description visible par l'administration.</p>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">Couleur d'identification</label>
              <div className="flex gap-3 flex-wrap">
                {COLOR_OPTIONS.map(c => (
                  <button 
                    key={c} 
                    onClick={() => update('color', c)} 
                    className="w-10 h-10 rounded-full transition-all focus:outline-none"
                    style={{ 
                      backgroundColor: c, 
                      border: form.color === c ? `3px solid ${c}` : '3px solid transparent', 
                      outline: form.color === c ? `2px solid ${c}` : 'none', 
                      outlineOffset: '2px', 
                      opacity: form.color === c ? 1 : 0.8,
                      transform: form.color === c ? 'scale(1.1)' : 'scale(1)'
                    }} 
                  />
                ))}
              </div>
            </div>
          </div>
        )}

        {/* STEP 2 : Enseignant & Salle */}
        {step === 2 && (
          <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-300">
            <h2 className="text-xl font-bold text-gray-900 dark:text-white flex items-center gap-2 border-b border-gray-100 dark:border-gray-800 pb-4">
              <UserGroupIcon className="w-6 h-6 text-gray-400" />
              Enseignant & Salle
            </h2>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <Input 
                label="Nom de l'enseignant" 
                required 
                error={errors.teacher}
                placeholder="ex : M. Dupont, Mme Martin..." 
                value={form.teacher} 
                onChange={e => update('teacher', e.target.value)} 
              />
              <Input 
                label="Email de l'enseignant" 
                type="email"
                error={errors.teacherEmail}
                placeholder="enseignant@etablissement.fr" 
                value={form.teacherEmail} 
                onChange={e => update('teacherEmail', e.target.value)} 
              />
              <Input 
                label="Numéro de salle" 
                required 
                error={errors.room}
                placeholder="ex : B101, Labo..." 
                value={form.room} 
                onChange={e => update('room', e.target.value)} 
              />
              <Input 
                label="Capacité maximale" 
                type="number"
                min={1} max={60} 
                value={form.capacity} 
                onChange={e => update('capacity', parseInt(e.target.value) || 30)} 
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">Statut de la classe</label>
              <div className="flex gap-4">
                {[['active', 'Active'], ['inactive', 'Inactive']].map(([val, label]) => (
                  <button 
                    key={val} 
                    onClick={() => update('status', val)} 
                    className="flex-1 py-3 px-4 rounded-xl border-2 transition-all flex items-center justify-center gap-2"
                    style={{ 
                      borderColor: form.status === val ? form.color : 'var(--border-color, #E5E7EB)', 
                      backgroundColor: form.status === val ? `${form.color}10` : 'transparent', 
                      color: form.status === val ? form.color : 'inherit'
                    }}
                  >
                    <div className={`w-3 h-3 rounded-full ${val === 'active' ? 'bg-green-500' : 'bg-gray-400'}`} />
                    <span className={`font-semibold ${form.status !== val ? 'text-gray-600 dark:text-gray-400' : ''}`}>{label}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* STEP 3 : Planning */}
        {step === 3 && (
          <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-300">
            <h2 className="text-xl font-bold text-gray-900 dark:text-white flex items-center gap-2 border-b border-gray-100 dark:border-gray-800 pb-4">
              <CalendarDaysIcon className="w-6 h-6 text-gray-400" />
              Emploi du temps
            </h2>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-3 flex items-center gap-1">
                Jours de cours <span className="text-red-500">*</span>
              </label>
              <div className="flex flex-wrap gap-3">
                {DAYS.map(day => {
                  const selected = form.days.includes(day);
                  return (
                    <button 
                      key={day} 
                      onClick={() => toggleDay(day)} 
                      className="px-5 py-2.5 rounded-xl border-2 font-medium transition-all"
                      style={{ 
                        borderColor: selected ? form.color : 'var(--border-color, #E5E7EB)', 
                        backgroundColor: selected ? form.color : 'transparent', 
                        color: selected ? '#fff' : 'var(--text-secondary, #4B5563)',
                        boxShadow: selected ? `0 4px 10px ${form.color}40` : 'none'
                      }}
                    >
                      {day}
                    </button>
                  );
                })}
              </div>
              {errors.days && <p className="mt-2 text-sm text-red-500 font-medium">⚠️ {errors.days}</p>}
            </div>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <Input 
                label="Heure de début" 
                type="time" 
                value={form.startTime} 
                onChange={e => update('startTime', e.target.value)} 
              />
              <Input 
                label="Heure de fin" 
                type="time" 
                value={form.endTime} 
                onChange={e => update('endTime', e.target.value)} 
              />
            </div>
            
            {form.days.length > 0 && (
              <div 
                className="mt-6 rounded-xl p-4 flex items-start gap-3 border"
                style={{ backgroundColor: `${form.color}10`, borderColor: `${form.color}30` }}
              >
                <ClockIcon className="w-5 h-5 mt-0.5" style={{ color: form.color }} />
                <div>
                  <p className="font-semibold text-sm" style={{ color: form.color }}>Aperçu du planning</p>
                  <p className="text-sm mt-1 text-gray-700 dark:text-gray-300">
                    Cours prévus : <strong className="font-bold">{form.days.join(', ')}</strong> de <strong>{form.startTime}</strong> à <strong>{form.endTime}</strong>.
                  </p>
                </div>
              </div>
            )}
          </div>
        )}

        {/* STEP 4 : Confirmation */}
        {step === 4 && (
          <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-300">
            <h2 className="text-xl font-bold text-gray-900 dark:text-white flex items-center gap-2 border-b border-gray-100 dark:border-gray-800 pb-4">
              <CheckBadgeIcon className="w-6 h-6 text-gray-400" />
              Vérification finale
            </h2>
            <p className="text-sm text-gray-500 dark:text-gray-400">Vérifiez les informations avant de créer la classe.</p>

            {/* Preview Banner */}
            <div 
              className="flex items-center gap-4 p-5 rounded-2xl border"
              style={{ backgroundColor: `${form.color}10`, borderColor: `${form.color}30` }}
            >
              <div 
                className="w-14 h-14 rounded-xl flex items-center justify-center text-2xl font-bold flex-shrink-0"
                style={{ backgroundColor: `${form.color}20`, color: form.color, border: `2px solid ${form.color}40` }}
              >
                {form.name ? form.name[0] : '?'}
              </div>
              <div>
                <div className="text-xl font-bold text-gray-900 dark:text-white">{form.name || '—'}</div>
                <div className="text-sm text-gray-600 dark:text-gray-400 font-medium mt-0.5">{form.subject} · {form.level}</div>
              </div>
            </div>

            <div className="bg-gray-50 dark:bg-gray-800/50 rounded-2xl border border-gray-100 dark:border-gray-800 p-2 sm:p-6">
              <ReviewRow label="Niveau" value={form.level} />
              <ReviewRow label="Matière" value={form.subject} />
              <ReviewRow label="Enseignant" value={form.teacher} />
              <ReviewRow label="Email enseignant" value={form.teacherEmail || 'Non renseigné'} />
              <ReviewRow label="Salle" value={form.room} />
              <ReviewRow label="Capacité" value={`${form.capacity} élèves`} />
              <ReviewRow label="Jours" value={form.days.join(', ')} />
              <ReviewRow label="Horaires" value={`${form.startTime} – ${form.endTime}`} />
              <ReviewRow label="Statut" value={form.status === 'active' ? 'Active' : 'Inactive'} />
            </div>
          </div>
        )}

        {/* ── Navigation ── */}
        <div className="flex justify-between items-center mt-8 pt-6 border-t border-gray-100 dark:border-gray-800">
          <Button 
            variant="secondary"
            onClick={() => step > 1 ? setStep(s => s - 1) : onCancel?.()}
          >
            {step === 1 ? 'Annuler' : (
              <><ArrowLeftIcon className="w-4 h-4 mr-2" /> Retour</>
            )}
          </Button>
          
          {step < 4 ? (
            <Button 
              onClick={goNext}
              style={{ backgroundColor: form.color, color: 'white' }}
              className="hover:opacity-90 transition-opacity"
            >
              Suivant <ArrowRightIcon className="w-4 h-4 ml-2" />
            </Button>
          ) : (
            <Button 
              onClick={handleSubmit} 
              disabled={isSubmitting}
              className={`text-white transition-all ${isSubmitting ? 'bg-gray-400 cursor-not-allowed' : 'bg-green-600 hover:bg-green-700 shadow-md'}`}
            >
              {isSubmitting ? (
                <><div className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin mr-2" />Création en cours...</>
              ) : (
                <><CheckCircleIcon className="w-5 h-5 mr-2" /> Créer la classe</>
              )}
            </Button>
          )}
        </div>
      </Card>
    </div>
  );
}