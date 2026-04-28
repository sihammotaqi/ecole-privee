import React, { useState, useCallback, useMemo } from 'react';
import { useSubjects } from '../../contexts/SubjectsContext'; // ← Context partagé

// ─── Icônes SVG ───────────────────────────────────────────────────────────────
const IconSearch = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
  </svg>
);
const IconEdit = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
    <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
  </svg>
);
const IconTrash = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/>
    <path d="M10 11v6"/><path d="M14 11v6"/><path d="M9 6V4h6v2"/>
  </svg>
);
const IconPlus = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
  </svg>
);
const IconX = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
  </svg>
);
const IconBook = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/>
  </svg>
);

const BADGE_COLORS = [
  'bg-violet-100 text-violet-700',
  'bg-sky-100 text-sky-700',
  'bg-emerald-100 text-emerald-700',
  'bg-amber-100 text-amber-700',
  'bg-rose-100 text-rose-700',
  'bg-indigo-100 text-indigo-700',
];

const InputField = ({ label, name, type = 'text', placeholder, value, onChange, required }) => (
  <div className="flex flex-col gap-1">
    <label className="text-xs font-medium text-slate-500 uppercase tracking-wide">
      {label} {required && <span className="text-rose-400">*</span>}
    </label>
    <input
      type={type} name={name} placeholder={placeholder} value={value}
      onChange={onChange} aria-label={label}
      className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 bg-white
        text-slate-800 placeholder-slate-400
        focus:outline-none focus:ring-2 focus:ring-violet-400 focus:border-transparent
        transition duration-150"
    />
  </div>
);

// ─── Composant principal ──────────────────────────────────────────────────────
const SubjectsList = () => {
  // ✅ On lit ET on écrit dans le Context partagé
  const { subjects, addSubject, updateSubject, deleteSubject } = useSubjects();

  const emptyForm = { nom: '', code: '', coefficient: '', enseignant: '' };
  const [formData,      setFormData]      = useState(emptyForm);
  const [editingId,     setEditingId]     = useState(null);
  const [searchTerm,    setSearchTerm]    = useState('');
  const [errors,        setErrors]        = useState({});
  const [deleteConfirm, setDeleteConfirm] = useState(null);

  // ── Validation ──────────────────────────────────────────────────────────────
  const validate = useCallback(() => {
    const errs = {};
    if (!formData.nom.trim())  errs.nom  = 'Le nom est obligatoire';
    if (!formData.code.trim()) errs.code = 'Le code est obligatoire';
    if (formData.coefficient && (isNaN(formData.coefficient) || Number(formData.coefficient) < 0))
      errs.coefficient = 'Coefficient invalide';
    return errs;
  }, [formData]);

  const handleChange = useCallback((e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors(prev => ({ ...prev, [name]: undefined }));
  }, [errors]);

  // ── Soumettre — écrit dans le Context ──────────────────────────────────────
  const handleSubmit = useCallback(() => {
    const errs = validate();
    if (Object.keys(errs).length > 0) { setErrors(errs); return; }

    if (editingId) {
      // ✅ Met à jour la matière dans le Context global
      updateSubject(editingId, { ...formData, coefficient: Number(formData.coefficient) });
      setEditingId(null);
    } else {
      // ✅ Ajoute la matière dans le Context global
      addSubject({ ...formData, coefficient: Number(formData.coefficient) });
    }
    setFormData(emptyForm);
    setErrors({});
  }, [formData, editingId, validate, addSubject, updateSubject]);

  const handleCancel = useCallback(() => {
    setEditingId(null);
    setFormData(emptyForm);
    setErrors({});
  }, []);

  const handleEdit = useCallback((subject) => {
    setFormData(subject);
    setEditingId(subject.id);
    setErrors({});
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  // ✅ Supprime du Context global
  const handleDeleteConfirm = useCallback((id) => {
    deleteSubject(id);
    setDeleteConfirm(null);
  }, [deleteSubject]);

  const filteredSubjects = useMemo(() =>
    subjects.filter(s =>
      s.nom.toLowerCase().includes(searchTerm.toLowerCase()) ||
      s.code.toLowerCase().includes(searchTerm.toLowerCase())
    ),
  [subjects, searchTerm]);

  const totalCoef = useMemo(() =>
    subjects.reduce((acc, s) => acc + (Number(s.coefficient) || 0), 0),
  [subjects]);

  return (
    <div className="min-h-screen bg-slate-50 font-sans">
      <div className="max-w-4xl mx-auto px-4 py-8 space-y-6">

        {/* En-tête */}
        <header className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-violet-600 rounded-xl text-white"><IconBook /></div>
            <div>
              <h1 className="text-xl font-bold text-slate-800 leading-tight">Gestion des Matières</h1>
              <p className="text-xs text-slate-500">
                {subjects.length} matière{subjects.length !== 1 ? 's' : ''} · {totalCoef} coefficient{totalCoef !== 1 ? 's' : ''} au total
              </p>
            </div>
          </div>
        </header>

        {/* Formulaire */}
        <section className={`bg-white rounded-2xl border shadow-sm overflow-hidden transition-all duration-200
          ${editingId ? 'border-violet-300 ring-2 ring-violet-100' : 'border-slate-200'}`}>
          <div className="px-5 py-4 border-b border-slate-100 flex items-center gap-2">
            <span className="text-sm font-semibold text-slate-700">
              {editingId ? '✏️ Modifier la matière' : '➕ Nouvelle matière'}
            </span>
          </div>
          <div className="px-5 py-4 grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <InputField label="Nom" name="nom" placeholder="ex : Mathématiques" value={formData.nom} onChange={handleChange} required />
              {errors.nom && <p role="alert" className="text-xs text-rose-500 mt-1">{errors.nom}</p>}
            </div>
            <div>
              <InputField label="Code" name="code" placeholder="ex : MATH201" value={formData.code} onChange={handleChange} required />
              {errors.code && <p role="alert" className="text-xs text-rose-500 mt-1">{errors.code}</p>}
            </div>
            <div>
              <InputField label="Coefficient" name="coefficient" type="number" placeholder="ex : 3" value={formData.coefficient} onChange={handleChange} />
              {errors.coefficient && <p role="alert" className="text-xs text-rose-500 mt-1">{errors.coefficient}</p>}
            </div>
            <InputField label="Enseignant" name="enseignant" placeholder="ex : Pr. Benali" value={formData.enseignant} onChange={handleChange} />
          </div>
          <div className="px-5 pb-5 flex gap-2 justify-end">
            {editingId && (
              <button onClick={handleCancel}
                className="px-4 py-2 text-sm rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 transition duration-150">
                Annuler
              </button>
            )}
            <button onClick={handleSubmit}
              className="flex items-center gap-2 px-5 py-2 text-sm font-medium rounded-lg
                bg-violet-600 text-white hover:bg-violet-700 active:scale-95 transition duration-150 shadow-sm">
              <IconPlus />
              {editingId ? 'Enregistrer les modifications' : 'Ajouter la matière'}
            </button>
          </div>
        </section>

        {/* Recherche */}
        <div className="relative">
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"><IconSearch /></span>
          <input type="text" role="searchbox" aria-label="Rechercher une matière"
            placeholder="Rechercher par nom ou code…" value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-4 py-2.5 text-sm rounded-xl border border-slate-200 bg-white
              text-slate-800 placeholder-slate-400
              focus:outline-none focus:ring-2 focus:ring-violet-400 focus:border-transparent
              transition duration-150 shadow-sm"
          />
          {searchTerm && (
            <button onClick={() => setSearchTerm('')} aria-label="Effacer la recherche"
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition">
              <IconX />
            </button>
          )}
        </div>

        {/* Liste */}
        <section aria-label="Liste des matières">
          {filteredSubjects.length === 0 ? (
            <div className="bg-white rounded-2xl border border-slate-200 py-16 text-center shadow-sm">
              <p className="text-slate-400 text-sm">
                {searchTerm ? `Aucun résultat pour « ${searchTerm} »` : 'Aucune matière enregistrée.'}
              </p>
            </div>
          ) : (
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
              <div className="hidden sm:grid grid-cols-[2fr_1fr_1fr_2fr_auto] gap-4 px-5 py-3 border-b border-slate-100 bg-slate-50">
                {['Matière', 'Code', 'Coef.', 'Enseignant', 'Actions'].map(h => (
                  <span key={h} className="text-xs font-semibold text-slate-500 uppercase tracking-wide">{h}</span>
                ))}
              </div>
              <ul role="list" className="divide-y divide-slate-100">
                {filteredSubjects.map((subject, idx) => (
                  <li key={subject.id}
                    className={`px-5 py-4 transition duration-150 ${editingId === subject.id ? 'bg-violet-50' : 'hover:bg-slate-50'}`}>
                    {/* Desktop */}
                    <div className="hidden sm:grid grid-cols-[2fr_1fr_1fr_2fr_auto] gap-4 items-center">
                      <span className="font-medium text-slate-800 text-sm truncate">{subject.nom}</span>
                      <span className={`inline-flex items-center px-2 py-0.5 rounded-md text-xs font-mono font-semibold w-fit ${BADGE_COLORS[idx % BADGE_COLORS.length]}`}>
                        {subject.code}
                      </span>
                      <span className="text-sm text-slate-600">{subject.coefficient || '—'}</span>
                      <span className="text-sm text-slate-600 truncate">{subject.enseignant || '—'}</span>
                      <Actions subject={subject} deleteConfirm={deleteConfirm} setDeleteConfirm={setDeleteConfirm}
                        handleEdit={handleEdit} handleDeleteConfirm={handleDeleteConfirm} />
                    </div>
                    {/* Mobile */}
                    <div className="sm:hidden space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-semibold text-slate-800 text-sm">{subject.nom}</span>
                        <span className={`px-2 py-0.5 rounded-md text-xs font-mono font-semibold ${BADGE_COLORS[idx % BADGE_COLORS.length]}`}>
                          {subject.code}
                        </span>
                      </div>
                      <div className="flex items-center gap-4 text-xs text-slate-500">
                        <span>Coef. <strong className="text-slate-700">{subject.coefficient || '—'}</strong></span>
                        <span>{subject.enseignant || '—'}</span>
                      </div>
                      <Actions subject={subject} deleteConfirm={deleteConfirm} setDeleteConfirm={setDeleteConfirm}
                        handleEdit={handleEdit} handleDeleteConfirm={handleDeleteConfirm} mobile />
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </section>
      </div>
    </div>
  );
};

// ─── Sous-composant Actions ───────────────────────────────────────────────────
const Actions = ({ subject, deleteConfirm, setDeleteConfirm, handleEdit, handleDeleteConfirm, mobile }) => {
  const isPending = deleteConfirm === subject.id;
  if (isPending) {
    return (
      <div className={`flex items-center gap-2 ${mobile ? '' : 'justify-end'}`}>
        <span className="text-xs text-slate-500">Confirmer ?</span>
        <button onClick={() => handleDeleteConfirm(subject.id)}
          className="px-2 py-1 text-xs font-medium rounded-lg bg-rose-500 text-white hover:bg-rose-600 transition">Oui</button>
        <button onClick={() => setDeleteConfirm(null)}
          className="px-2 py-1 text-xs font-medium rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-100 transition">Non</button>
      </div>
    );
  }
  return (
    <div className={`flex items-center gap-1.5 ${mobile ? '' : 'justify-end'}`}>
      <button onClick={() => handleEdit(subject)} aria-label={`Modifier ${subject.nom}`}
        className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg
          text-violet-600 bg-violet-50 hover:bg-violet-100 border border-violet-100 transition duration-150">
        <IconEdit /> Modifier
      </button>
      <button onClick={() => setDeleteConfirm(subject.id)} aria-label={`Supprimer ${subject.nom}`}
        className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg
          text-rose-500 bg-rose-50 hover:bg-rose-100 border border-rose-100 transition duration-150">
        <IconTrash /> Supprimer
      </button>
    </div>
  );
};

export default SubjectsList;