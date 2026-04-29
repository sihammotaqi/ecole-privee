import React, { createContext, useContext } from 'react';
import { useSubjects as useSubjectsQuery, useCreateSubject, useUpdateSubject, useDeleteSubject } from '../hooks/useClasses';

// ─── Context ──────────────────────────────────────────────────────────────────
const SubjectsContext = createContext(null);

/**
 * SubjectsProvider — wraps the app and provides real API-backed subjects.
 * Replaces the previous mock INITIAL_SUBJECTS array.
 */
export const SubjectsProvider = ({ children }) => {
  const { data, isLoading } = useSubjectsQuery();
  const createSubject  = useCreateSubject();
  const updateSubject  = useUpdateSubject;   // returns a factory — call per-ID
  const deleteSubject  = useDeleteSubject();

  const subjects     = data?.data ?? [];
  const subjectNames = subjects.map((s) => s.name);

  const addSubject    = (subject) => createSubject.mutate(subject);
  const editSubject   = (id, updated) => updateSubject(id).mutate(updated);
  const removeSubject = (id) => deleteSubject.mutate(id);

  return (
    <SubjectsContext.Provider
      value={{ subjects, subjectNames, isLoading, addSubject, editSubject, deleteSubject: removeSubject }}
    >
      {children}
    </SubjectsContext.Provider>
  );
};

export const useSubjectsContext = () => {
  const ctx = useContext(SubjectsContext);
  if (!ctx) throw new Error('useSubjectsContext must be used within <SubjectsProvider>');
  return ctx;
};

// Keep the old export name for backward-compat
export const useSubjects = useSubjectsContext;

export default SubjectsContext;
