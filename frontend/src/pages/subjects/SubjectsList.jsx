import React, { useState, useCallback, useMemo } from 'react';
import { useSubjects } from '../../contexts/SubjectsContext';
import { PageHeader, Card, Input, Button, Badge } from '../../components/ui';
import { 
  BookOpenIcon,
  PlusIcon,
  MagnifyingGlassIcon,
  XMarkIcon,
  PencilIcon,
  TrashIcon,
  ExclamationCircleIcon
} from '@heroicons/react/24/outline';

const BADGE_VARIANTS = [
  'primary',
  'secondary',
  'success',
  'warning',
  'danger',
  'gray'
];

const emptyForm = { nom: '', code: '', coefficient: '', enseignant: '' };

export default function SubjectsList() {
  const { subjects, addSubject, updateSubject, deleteSubject } = useSubjects();
  const [formData,      setFormData]      = useState(emptyForm);
  const [editingId,     setEditingId]     = useState(null);
  const [searchTerm,    setSearchTerm]    = useState('');
  const [errors,        setErrors]        = useState({});
  const [deleteConfirm, setDeleteConfirm] = useState(null);

  const validate = useCallback(() => {
    const errs = {};
    if (!formData.nom.trim())  errs.nom  = 'Le nom est obligatoire';
    if (!formData.code.trim()) errs.code = 'Le code est obligatoire';
    if (formData.coefficient && (isNaN(formData.coefficient) || Number(formData.coefficient) < 0))
      errs.coefficient = 'Coefficient invalide';
    return errs;
  }, [formData]);

  const handleChange = useCallback((field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (errors[field]) setErrors(prev => ({ ...prev, [field]: undefined }));
  }, [errors]);

  const handleSubmit = useCallback(() => {
    const errs = validate();
    if (Object.keys(errs).length > 0) { setErrors(errs); return; }

    if (editingId) {
      updateSubject(editingId, { ...formData, coefficient: Number(formData.coefficient) });
      setEditingId(null);
    } else {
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

  const handleDeleteConfirm = useCallback((id) => {
    deleteSubject(id);
    setDeleteConfirm(null);
  }, [deleteSubject]);

  const filteredSubjects = useMemo(() =>
    subjects.filter(s => {
      const term = searchTerm.toLowerCase();
      const nom   = (s.nom   ?? s.name  ?? '').toLowerCase();
      const code  = (s.code  ?? '').toLowerCase();
      return nom.includes(term) || code.includes(term);
    }),
  [subjects, searchTerm]);

  const totalCoef = useMemo(() =>
    subjects.reduce((acc, s) => acc + (Number(s.coefficient ?? s.coef) || 0), 0),
  [subjects]);

  return (
    <div className="space-y-6">
      <PageHeader 
        title="Gestion des Matières" 
        subtitle={`${subjects.length} matière${subjects.length !== 1 ? 's' : ''} · ${totalCoef} coefficient${totalCoef !== 1 ? 's' : ''} au total`}
      />

      {/* Formulaire */}
      <Card className={`transition-all duration-200 ${editingId ? 'ring-2 ring-indigo-500/50 dark:ring-indigo-400/50' : ''}`}>
        <div className="flex items-center gap-2 mb-6 pb-4 border-b border-gray-100 dark:border-gray-800">
          {editingId ? (
            <PencilIcon className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
          ) : (
            <PlusIcon className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
          )}
          <h2 className="text-lg font-bold text-gray-900 dark:text-white">
            {editingId ? 'Modifier la matière' : 'Nouvelle matière'}
          </h2>
        </div>
        
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
          <Input 
            label="Nom" 
            placeholder="ex : Mathématiques" 
            value={formData.nom} 
            onChange={(e) => handleChange('nom', e.target.value)} 
            required 
            error={errors.nom}
          />
          <Input 
            label="Code" 
            placeholder="ex : MATH201" 
            value={formData.code} 
            onChange={(e) => handleChange('code', e.target.value)} 
            required 
            error={errors.code}
          />
          <Input 
            label="Coefficient" 
            type="number" 
            placeholder="ex : 3" 
            value={formData.coefficient} 
            onChange={(e) => handleChange('coefficient', e.target.value)} 
            error={errors.coefficient}
          />
          <Input 
            label="Enseignant" 
            placeholder="ex : Pr. Benali" 
            value={formData.enseignant} 
            onChange={(e) => handleChange('enseignant', e.target.value)} 
          />
        </div>
        
        <div className="flex gap-3 justify-end pt-4 border-t border-gray-100 dark:border-gray-800">
          {editingId && (
            <Button variant="secondary" onClick={handleCancel}>Annuler</Button>
          )}
          <Button variant="primary" onClick={handleSubmit}>
            {editingId ? (
              <>Enregistrer les modifications</>
            ) : (
              <><PlusIcon className="w-5 h-5 mr-2" /> Ajouter la matière</>
            )}
          </Button>
        </div>
      </Card>

      {/* Recherche */}
      <Card padding="p-4">
        <div className="relative">
          <MagnifyingGlassIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
          <input 
            type="text" 
            placeholder="Rechercher par nom ou code…" 
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-10 py-2.5 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500 focus:border-transparent dark:text-white transition-all"
          />
          {searchTerm && (
            <button 
              onClick={() => setSearchTerm('')} 
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
            >
              <XMarkIcon className="w-5 h-5" />
            </button>
          )}
        </div>
      </Card>

      {/* Liste */}
      {filteredSubjects.length === 0 ? (
        <Card className="py-16 text-center">
          <div className="w-16 h-16 mx-auto bg-gray-100 dark:bg-gray-800 rounded-full flex items-center justify-center mb-4">
            {searchTerm ? <MagnifyingGlassIcon className="w-8 h-8 text-gray-400" /> : <BookOpenIcon className="w-8 h-8 text-gray-400" />}
          </div>
          <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-2">
            {searchTerm ? `Aucun résultat pour « ${searchTerm} »` : 'Aucune matière enregistrée'}
          </h3>
          <p className="text-gray-500 dark:text-gray-400">
            {searchTerm ? 'Essayez de modifier votre recherche.' : 'Commencez par ajouter votre première matière ci-dessus.'}
          </p>
        </Card>
      ) : (
        <Card padding="p-0" className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm whitespace-nowrap">
              <thead className="bg-gray-50 dark:bg-gray-800/50 text-gray-500 dark:text-gray-400">
                <tr>
                  <th className="px-6 py-4 font-semibold">Matière</th>
                  <th className="px-6 py-4 font-semibold">Code</th>
                  <th className="px-6 py-4 font-semibold">Coef.</th>
                  <th className="px-6 py-4 font-semibold">Enseignant</th>
                  <th className="px-6 py-4 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                {filteredSubjects.map((subject, idx) => (
                  <tr 
                    key={subject.id} 
                    className={`transition-colors ${editingId === subject.id ? 'bg-indigo-50/50 dark:bg-indigo-900/10' : 'hover:bg-gray-50 dark:hover:bg-gray-800/50'}`}
                  >
                    <td className="px-6 py-4">
                      <span className="font-bold text-gray-900 dark:text-white">{subject.nom ?? subject.name}</span>
                    </td>
                    <td className="px-6 py-4">
                      <Badge variant={BADGE_VARIANTS[idx % BADGE_VARIANTS.length]}>{subject.code}</Badge>
                    </td>
                    <td className="px-6 py-4 font-medium text-gray-700 dark:text-gray-300">
                      {subject.coefficient || '—'}
                    </td>
                    <td className="px-6 py-4 text-gray-600 dark:text-gray-400">
                      {subject.enseignant ?? subject.teacher?.full_name ?? '—'}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <Actions 
                        subject={subject} 
                        deleteConfirm={deleteConfirm} 
                        setDeleteConfirm={setDeleteConfirm}
                        handleEdit={handleEdit} 
                        handleDeleteConfirm={handleDeleteConfirm} 
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}
    </div>
  );
}

// ─── Sous-composant Actions ───────────────────────────────────────────────────
const Actions = ({ subject, deleteConfirm, setDeleteConfirm, handleEdit, handleDeleteConfirm }) => {
  const isPending = deleteConfirm === subject.id;
  
  if (isPending) {
    return (
      <div className="flex items-center justify-end gap-2">
        <ExclamationCircleIcon className="w-4 h-4 text-red-500" />
        <span className="text-xs text-red-500 font-medium mr-1">Confirmer ?</span>
        <Button variant="danger" className="px-2.5 py-1 text-xs" onClick={() => handleDeleteConfirm(subject.id)}>
          Oui
        </Button>
        <Button variant="secondary" className="px-2.5 py-1 text-xs" onClick={() => setDeleteConfirm(null)}>
          Non
        </Button>
      </div>
    );
  }
  
  return (
    <div className="flex items-center justify-end gap-2">
      <Button 
        variant="secondary" 
        className="px-2.5 py-1.5 text-xs text-indigo-600 hover:text-indigo-700 bg-indigo-50 hover:bg-indigo-100 border-indigo-100 dark:bg-indigo-900/20 dark:text-indigo-400 dark:border-indigo-800/30 dark:hover:bg-indigo-900/40" 
        onClick={() => handleEdit(subject)}
      >
        <PencilIcon className="w-3.5 h-3.5 mr-1.5" /> Modifier
      </Button>
      <Button 
        variant="danger" 
        className="px-2.5 py-1.5 text-xs bg-red-50 hover:bg-red-100 text-red-600 border-red-100 dark:bg-red-900/20 dark:text-red-400 dark:border-red-800/30 dark:hover:bg-red-900/40" 
        onClick={() => setDeleteConfirm(subject.id)}
      >
        <TrashIcon className="w-3.5 h-3.5 mr-1.5" /> Supprimer
      </Button>
    </div>
  );
};