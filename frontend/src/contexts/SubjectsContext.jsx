import React, { createContext, useContext, useState } from 'react';

// ─── Données initiales (les mêmes que SubjectsList) ───────────────────────────
const INITIAL_SUBJECTS = [
  { id: 1, nom: 'Mathématiques',     code: 'MATH101', coefficient: 4, enseignant: '' },
  { id: 2, nom: 'Physique',          code: 'PHY102',  coefficient: 3, enseignant: '' },
  { id: 3, nom: 'Français',          code: 'FRA103',  coefficient: 4, enseignant: '' },
  { id: 4, nom: 'Histoire-Géo',      code: 'HGE104',  coefficient: 3, enseignant: '' },
  { id: 5, nom: 'Anglais',           code: 'ANG105',  coefficient: 2, enseignant: '' },
  { id: 6, nom: 'Physique-Chimie',   code: 'PCH106',  coefficient: 3, enseignant: '' },
  { id: 7, nom: 'SVT',               code: 'SVT107',  coefficient: 3, enseignant: '' },
  { id: 8, nom: 'EPS',               code: 'EPS108',  coefficient: 2, enseignant: '' },
  { id: 9, nom: 'Philosophie',       code: 'PHI109',  coefficient: 3, enseignant: '' },
  { id: 10, nom: 'Informatique',     code: 'INF110',  coefficient: 2, enseignant: '' },
];

// ─── Création du Context ──────────────────────────────────────────────────────
const SubjectsContext = createContext(null);

/**
 * SubjectsProvider  —  À placer dans App.jsx autour de tout le routing.
 * Expose :
 *   subjects        → liste complète des matières
 *   addSubject      → ajouter une matière
 *   updateSubject   → modifier une matière existante
 *   deleteSubject   → supprimer une matière
 *   subjectNames    → tableau simple des noms (pour les <select>)
 */
export const SubjectsProvider = ({ children }) => {
  const [subjects, setSubjects] = useState(INITIAL_SUBJECTS);

  const addSubject = (subject) => {
    setSubjects(prev => [...prev, { ...subject, id: Date.now() }]);
  };

  const updateSubject = (id, updated) => {
    setSubjects(prev =>
      prev.map(s => s.id === id ? { ...s, ...updated } : s)
    );
  };

  const deleteSubject = (id) => {
    setSubjects(prev => prev.filter(s => s.id !== id));
  };

  // Liste des noms uniquement — utilisée par les <select> dans CreateTeacher/EditTeacher
  const subjectNames = subjects.map(s => s.nom);

  return (
    <SubjectsContext.Provider value={{ subjects, subjectNames, addSubject, updateSubject, deleteSubject }}>
      {children}
    </SubjectsContext.Provider>
  );
};

/**
 * Hook d'accès au context — à utiliser dans n'importe quel composant enfant.
 * Usage : const { subjects, subjectNames } = useSubjects();
 */
export const useSubjects = () => {
  const ctx = useContext(SubjectsContext);
  if (!ctx) throw new Error('useSubjects doit être utilisé à l\'intérieur de <SubjectsProvider>');
  return ctx;
};

export default SubjectsContext;
