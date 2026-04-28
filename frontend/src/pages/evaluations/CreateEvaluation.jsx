import React, { useState, useCallback, useMemo } from 'react';

// ─── Données de démonstration ───────────────────────────────────────────────
const CLASSES = [
  { id: 1, label: '6ème A' },
  { id: 2, label: '6ème B' },
  { id: 3, label: '5ème A' },
  { id: 4, label: '5ème B' },
  { id: 5, label: '4ème A' },
  { id: 6, label: '3ème A' },
];

const MATIERES = [
  { id: 1, label: 'Mathématiques' },
  { id: 2, label: 'Français' },
  { id: 3, label: 'Histoire-Géographie' },
  { id: 4, label: 'Sciences de la Vie et de la Terre' },
  { id: 5, label: 'Physique-Chimie' },
  { id: 6, label: 'Anglais' },
  { id: 7, label: 'Éducation Physique' },
  { id: 8, label: 'Arts Plastiques' },
];

const TYPES_EVALUATION = [
  { id: 'devoir', label: 'Devoir surveillé', icon: '📝' },
  { id: 'controle', label: 'Contrôle de cours', icon: '📋' },
  { id: 'examen', label: 'Examen', icon: '🎓' },
  { id: 'oral', label: 'Interrogation orale', icon: '🎤' },
  { id: 'tp', label: 'Travaux pratiques', icon: '🔬' },
  { id: 'projet', label: 'Projet', icon: '📐' },
];

const PERIODES = [
  { id: 'T1', label: 'Trimestre 1' },
  { id: 'T2', label: 'Trimestre 2' },
  { id: 'T3', label: 'Trimestre 3' },
];

// ─── Composants utilitaires ──────────────────────────────────────────────────

const Label = ({ children, required }) => (
  <label className="block text-sm font-semibold text-slate-700 mb-1.5">
    {children}
    {required && <span className="text-rose-500 ml-1">*</span>}
  </label>
);

const FieldError = ({ message }) =>
  message ? (
    <p className="mt-1 text-xs text-rose-500 flex items-center gap-1">
      <span>⚠</span> {message}
    </p>
  ) : null;

const InputField = ({ label, required, error, children, hint }) => (
  <div>
    <Label required={required}>{label}</Label>
    {children}
    {hint && !error && <p className="mt-1 text-xs text-slate-400">{hint}</p>}
    <FieldError message={error} />
  </div>
);

const inputClass = (error) =>
  `w-full px-3 py-2.5 rounded-lg border text-sm transition-all duration-200 outline-none
   ${error
     ? 'border-rose-400 bg-rose-50 focus:ring-2 focus:ring-rose-200'
     : 'border-slate-200 bg-white focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100'
   }`;

// Barre de progression des étapes
const StepBar = ({ current, steps }) => (
  <div className="flex items-center gap-0 mb-8">
    {steps.map((step, i) => {
      const done = i < current;
      const active = i === current;
      return (
        <React.Fragment key={i}>
          <div className="flex flex-col items-center">
            <div
              className={`w-9 h-9 rounded-full flex items-center justify-center text-sm font-bold transition-all duration-300
                ${done ? 'bg-indigo-600 text-white shadow-md shadow-indigo-200'
                  : active ? 'bg-indigo-600 text-white ring-4 ring-indigo-100 shadow-md shadow-indigo-200'
                  : 'bg-slate-100 text-slate-400'}`}
            >
              {done ? '✓' : i + 1}
            </div>
            <span className={`mt-1.5 text-xs font-medium whitespace-nowrap
              ${active ? 'text-indigo-600' : done ? 'text-slate-500' : 'text-slate-400'}`}>
              {step}
            </span>
          </div>
          {i < steps.length - 1 && (
            <div className={`flex-1 h-0.5 mx-2 mb-5 transition-all duration-300
              ${done ? 'bg-indigo-400' : 'bg-slate-200'}`} />
          )}
        </React.Fragment>
      );
    })}
  </div>
);

// ─── Étape 1 : Informations générales ────────────────────────────────────────
const Step1 = ({ data, onChange, errors }) => (
  <div className="space-y-5">
    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
      <InputField label="Classe" required error={errors.classeId}>
        <select
          value={data.classeId}
          onChange={(e) => onChange('classeId', e.target.value)}
          className={inputClass(errors.classeId)}
        >
          <option value="">— Sélectionner une classe —</option>
          {CLASSES.map((c) => (
            <option key={c.id} value={c.id}>{c.label}</option>
          ))}
        </select>
      </InputField>

      <InputField label="Matière" required error={errors.matiereId}>
        <select
          value={data.matiereId}
          onChange={(e) => onChange('matiereId', e.target.value)}
          className={inputClass(errors.matiereId)}
        >
          <option value="">— Sélectionner une matière —</option>
          {MATIERES.map((m) => (
            <option key={m.id} value={m.id}>{m.label}</option>
          ))}
        </select>
      </InputField>
    </div>

    <InputField label="Intitulé de l'évaluation" required error={errors.titre}>
      <input
        type="text"
        placeholder="Ex : Contrôle sur les fractions — Chapitre 3"
        value={data.titre}
        onChange={(e) => onChange('titre', e.target.value)}
        className={inputClass(errors.titre)}
        maxLength={120}
      />
    </InputField>

    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
      <InputField label="Période" required error={errors.periode}>
        <select
          value={data.periode}
          onChange={(e) => onChange('periode', e.target.value)}
          className={inputClass(errors.periode)}
        >
          <option value="">— Sélectionner —</option>
          {PERIODES.map((p) => (
            <option key={p.id} value={p.id}>{p.label}</option>
          ))}
        </select>
      </InputField>

      <InputField label="Date de l'évaluation" required error={errors.date}>
        <input
          type="date"
          value={data.date}
          onChange={(e) => onChange('date', e.target.value)}
          className={inputClass(errors.date)}
        />
      </InputField>
    </div>

    <InputField label="Description / Remarques" hint="Chapitres couverts, consignes spécifiques…">
      <textarea
        rows={3}
        placeholder="Ex : Chapitres 1 à 4, calculatrice autorisée"
        value={data.description}
        onChange={(e) => onChange('description', e.target.value)}
        className={`${inputClass(false)} resize-none`}
      />
    </InputField>
  </div>
);

// ─── Étape 2 : Paramètres de notation ────────────────────────────────────────
const Step2 = ({ data, onChange, errors }) => {
  const coefParsed = parseFloat(data.coefficient) || 0;
  const baremeVal = parseInt(data.bareme, 10) || 0;

  return (
    <div className="space-y-5">
      {/* Type d'évaluation */}
      <InputField label="Type d'évaluation" required error={errors.type}>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 mt-1">
          {TYPES_EVALUATION.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => onChange('type', t.id)}
              className={`flex items-center gap-2 px-3 py-2.5 rounded-lg border text-sm font-medium transition-all duration-150
                ${data.type === t.id
                  ? 'border-indigo-500 bg-indigo-50 text-indigo-700 shadow-sm'
                  : 'border-slate-200 bg-white text-slate-600 hover:border-indigo-200 hover:bg-indigo-50/40'
                }`}
            >
              <span>{t.icon}</span>
              <span className="truncate">{t.label}</span>
            </button>
          ))}
        </div>
      </InputField>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <InputField label="Barème (note maximale)" required error={errors.bareme}>
          <div className="flex items-center gap-2">
            <input
              type="number"
              min={1}
              max={200}
              value={data.bareme}
              onChange={(e) => onChange('bareme', e.target.value)}
              className={`${inputClass(errors.bareme)} w-24`}
            />
            <span className="text-sm text-slate-500 font-medium">pts</span>
          </div>
        </InputField>

        <InputField
          label="Coefficient"
          required
          error={errors.coefficient}
          hint="Poids de cette évaluation dans la moyenne"
        >
          <div className="flex items-center gap-2">
            <input
              type="number"
              min={0.5}
              max={10}
              step={0.5}
              value={data.coefficient}
              onChange={(e) => onChange('coefficient', e.target.value)}
              className={`${inputClass(errors.coefficient)} w-24`}
            />
            <span className="text-sm text-slate-500 font-medium">× coef</span>
          </div>
        </InputField>
      </div>

      {/* Résumé visuel */}
      {baremeVal > 0 && coefParsed > 0 && (
        <div className="rounded-xl bg-gradient-to-br from-indigo-50 to-violet-50 border border-indigo-100 p-4">
          <p className="text-xs font-semibold text-indigo-500 uppercase tracking-wider mb-3">Aperçu du barème</p>
          <div className="flex flex-wrap gap-4">
            <div className="text-center">
              <p className="text-2xl font-bold text-indigo-700">{baremeVal}</p>
              <p className="text-xs text-slate-500">Note max</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-violet-700">×{coefParsed}</p>
              <p className="text-xs text-slate-500">Coefficient</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-emerald-700">{(baremeVal * coefParsed).toFixed(1)}</p>
              <p className="text-xs text-slate-500">Points pondérés</p>
            </div>
          </div>
        </div>
      )}

      {/* Options supplémentaires */}
      <div className="space-y-3">
        <p className="text-sm font-semibold text-slate-700">Options</p>
        {[
          { key: 'notifierParents', label: 'Notifier les parents après saisie des notes', icon: '🔔' },
          { key: 'afficherEleve', label: 'Rendre les notes visibles pour les élèves', icon: '👁' },
          { key: 'rattrapage', label: 'Évaluation de rattrapage', icon: '🔄' },
        ].map(({ key, label, icon }) => (
          <label
            key={key}
            className="flex items-center gap-3 p-3 rounded-lg border border-slate-200 hover:bg-slate-50 cursor-pointer transition"
          >
            <input
              type="checkbox"
              checked={data[key] || false}
              onChange={(e) => onChange(key, e.target.checked)}
              className="w-4 h-4 text-indigo-600 rounded border-slate-300"
            />
            <span className="text-sm">{icon}</span>
            <span className="text-sm text-slate-700">{label}</span>
          </label>
        ))}
      </div>
    </div>
  );
};

// ─── Étape 3 : Récapitulatif ──────────────────────────────────────────────────
const Step3 = ({ data }) => {
  const classe = CLASSES.find((c) => c.id === parseInt(data.classeId))?.label || '—';
  const matiere = MATIERES.find((m) => m.id === parseInt(data.matiereId))?.label || '—';
  const type = TYPES_EVALUATION.find((t) => t.id === data.type);
  const periode = PERIODES.find((p) => p.id === data.periode)?.label || '—';

  const Row = ({ icon, label, value }) => (
    <div className="flex items-start gap-3 py-2.5 border-b border-slate-100 last:border-0">
      <span className="text-base w-6 text-center mt-0.5">{icon}</span>
      <span className="text-sm text-slate-500 w-36 shrink-0">{label}</span>
      <span className="text-sm font-medium text-slate-800">{value || '—'}</span>
    </div>
  );

  return (
    <div className="space-y-5">
      <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
        <div className="bg-gradient-to-r from-indigo-600 to-violet-600 px-5 py-3">
          <p className="text-white font-semibold text-sm">Récapitulatif de l'évaluation</p>
        </div>
        <div className="px-5 py-2">
          <Row icon="📚" label="Classe" value={classe} />
          <Row icon="🧪" label="Matière" value={matiere} />
          <Row icon="📝" label="Intitulé" value={data.titre} />
          <Row icon={type?.icon || '📋'} label="Type" value={type?.label} />
          <Row icon="📅" label="Date" value={data.date ? new Date(data.date).toLocaleDateString('fr-FR', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' }) : '—'} />
          <Row icon="🗓" label="Période" value={periode} />
          <Row icon="🔢" label="Barème" value={data.bareme ? `${data.bareme} points` : '—'} />
          <Row icon="⚖️" label="Coefficient" value={data.coefficient || '—'} />
          {data.description && <Row icon="💬" label="Description" value={data.description} />}
        </div>
      </div>

      {/* Options activées */}
      <div>
        <p className="text-sm font-semibold text-slate-700 mb-2">Options activées</p>
        <div className="flex flex-wrap gap-2">
          {data.notifierParents && (
            <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-amber-50 text-amber-700 text-xs font-medium border border-amber-200">
              🔔 Notification parents
            </span>
          )}
          {data.afficherEleve && (
            <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-sky-50 text-sky-700 text-xs font-medium border border-sky-200">
              👁 Visible élèves
            </span>
          )}
          {data.rattrapage && (
            <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-violet-50 text-violet-700 text-xs font-medium border border-violet-200">
              🔄 Rattrapage
            </span>
          )}
          {!data.notifierParents && !data.afficherEleve && !data.rattrapage && (
            <span className="text-sm text-slate-400 italic">Aucune option activée</span>
          )}
        </div>
      </div>

      <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-4 flex items-start gap-3">
        <span className="text-emerald-500 text-lg mt-0.5">✅</span>
        <div>
          <p className="text-sm font-semibold text-emerald-800">Prêt à enregistrer</p>
          <p className="text-xs text-emerald-600 mt-0.5">
            Vérifiez les informations ci-dessus avant de confirmer la création de l'évaluation.
            Vous pourrez saisir les notes depuis la page de détail.
          </p>
        </div>
      </div>
    </div>
  );
};

// ─── Composant principal ──────────────────────────────────────────────────────
const STEPS = ['Informations', 'Notation', 'Confirmation'];

const INITIAL_FORM = {
  classeId: '',
  matiereId: '',
  titre: '',
  periode: '',
  date: '',
  description: '',
  type: '',
  bareme: '20',
  coefficient: '1',
  notifierParents: true,
  afficherEleve: false,
  rattrapage: false,
};

const validate = (step, data) => {
  const errors = {};
  if (step === 0) {
    if (!data.classeId) errors.classeId = 'Veuillez sélectionner une classe.';
    if (!data.matiereId) errors.matiereId = 'Veuillez sélectionner une matière.';
    if (!data.titre.trim()) errors.titre = "L'intitulé est obligatoire.";
    if (!data.periode) errors.periode = 'Veuillez sélectionner une période.';
    if (!data.date) errors.date = 'Veuillez indiquer une date.';
  }
  if (step === 1) {
    if (!data.type) errors.type = "Veuillez choisir un type d'évaluation.";
    const b = parseInt(data.bareme, 10);
    if (!b || b < 1 || b > 200) errors.bareme = 'Le barème doit être compris entre 1 et 200.';
    const c = parseFloat(data.coefficient);
    if (!c || c < 0.5 || c > 10) errors.coefficient = 'Le coefficient doit être compris entre 0,5 et 10.';
  }
  return errors;
};

const CreateEvaluation = ({ onSuccess, onCancel }) => {
  const [step, setStep] = useState(0);
  const [form, setForm] = useState(INITIAL_FORM);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  const handleChange = useCallback((key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    setErrors((prev) => {
      const next = { ...prev };
      delete next[key];
      return next;
    });
  }, []);

  const handleNext = () => {
    const errs = validate(step, form);
    if (Object.keys(errs).length) {
      setErrors(errs);
      return;
    }
    setErrors({});
    setStep((s) => s + 1);
  };

  const handleBack = () => {
    setErrors({});
    setStep((s) => s - 1);
  };

  const handleSubmit = async () => {
    setSaving(true);
    // Simulation appel API
    await new Promise((r) => setTimeout(r, 1200));
    setSaving(false);
    setSaved(true);
    setTimeout(() => onSuccess?.(form), 1500);
  };

  // Succès
  if (saved) {
    return (
      <div className="min-h-[400px] flex flex-col items-center justify-center gap-4 py-12">
        <div className="w-16 h-16 rounded-full bg-emerald-100 flex items-center justify-center text-3xl animate-bounce">
          🎉
        </div>
        <h2 className="text-xl font-bold text-slate-800">Évaluation créée avec succès !</h2>
        <p className="text-sm text-slate-500">Redirection vers la page de détail…</p>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto">
      {/* En-tête */}
      <div className="mb-6">
        <div className="flex items-center gap-3 mb-1">
          <div className="w-8 h-8 rounded-lg bg-indigo-100 flex items-center justify-center text-indigo-600 text-lg">
            📝
          </div>
          <h1 className="text-xl font-bold text-slate-900">Nouvelle évaluation</h1>
        </div>
        <p className="text-sm text-slate-500 ml-11">
          Créez et configurez une évaluation pour vos élèves.
        </p>
      </div>

      {/* Barre d'étapes */}
      <StepBar current={step} steps={STEPS} />

      {/* Contenu de l'étape */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 mb-6">
        <h2 className="text-base font-semibold text-slate-800 mb-5 pb-3 border-b border-slate-100">
          {step === 0 && 'Informations générales'}
          {step === 1 && "Paramètres de notation"}
          {step === 2 && 'Vérification finale'}
        </h2>

        {step === 0 && <Step1 data={form} onChange={handleChange} errors={errors} />}
        {step === 1 && <Step2 data={form} onChange={handleChange} errors={errors} />}
        {step === 2 && <Step3 data={form} />}
      </div>

      {/* Navigation */}
      <div className="flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={step === 0 ? onCancel : handleBack}
          className="px-5 py-2.5 rounded-lg border border-slate-200 text-sm font-medium text-slate-600
                     hover:bg-slate-50 transition-all duration-150"
        >
          {step === 0 ? 'Annuler' : '← Retour'}
        </button>

        <div className="flex items-center gap-2">
          <span className="text-xs text-slate-400">
            Étape {step + 1} / {STEPS.length}
          </span>
          {step < STEPS.length - 1 ? (
            <button
              type="button"
              onClick={handleNext}
              className="px-6 py-2.5 rounded-lg bg-indigo-600 text-white text-sm font-semibold
                         hover:bg-indigo-700 active:scale-95 transition-all duration-150 shadow-sm shadow-indigo-200"
            >
              Suivant →
            </button>
          ) : (
            <button
              type="button"
              onClick={handleSubmit}
              disabled={saving}
              className="px-6 py-2.5 rounded-lg bg-emerald-600 text-white text-sm font-semibold
                         hover:bg-emerald-700 active:scale-95 transition-all duration-150 shadow-sm shadow-emerald-200
                         disabled:opacity-60 disabled:cursor-not-allowed flex items-center gap-2"
            >
              {saving ? (
                <>
                  <span className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                  Enregistrement…
                </>
              ) : (
                "✓ Créer l'évaluation"
              )}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default CreateEvaluation;