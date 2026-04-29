import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiService, endpoints } from "../services/api";
import toast from "react-hot-toast";

// ─── Query Keys ───────────────────────────────────────────────────────────────
export const studentKeys = {
  all:    () => ["students"],
  lists:  () => [...studentKeys.all(), "list"],
  list:   (filters) => [...studentKeys.lists(), filters],
  detail: (id) => [...studentKeys.all(), "detail", id],
  grades: (id) => [...studentKeys.all(), "grades", id],
};

// ─── Hooks ────────────────────────────────────────────────────────────────────

/** List students with optional filters */
export function useStudents(filters = {}) {
  return useQuery({
    queryKey: studentKeys.list(filters),
    queryFn:  () => apiService.get(endpoints.students.list, { params: filters })
                              .then((r) => r.data),
  });
}

/** Get a single student by ID */
export function useStudent(id) {
  return useQuery({
    queryKey: studentKeys.detail(id),
    queryFn:  () => apiService.get(endpoints.students.get(id)).then((r) => r.data),
    enabled:  !!id,
  });
}

/** Get a student's grades */
export function useStudentGrades(id) {
  return useQuery({
    queryKey: studentKeys.grades(id),
    queryFn:  () => apiService.get(endpoints.students.grades(id)).then((r) => r.data),
    enabled:  !!id,
  });
}

/** Create a student */
export function useCreateStudent() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data) => apiService.post(endpoints.students.create, data).then((r) => r.data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: studentKeys.lists() });
      toast.success("Élève créé avec succès");
    },
  });
}

/** Update a student */
export function useUpdateStudent(id) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data) => apiService.put(endpoints.students.update(id), data).then((r) => r.data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: studentKeys.detail(id) });
      queryClient.invalidateQueries({ queryKey: studentKeys.lists() });
      toast.success("Élève mis à jour avec succès");
    },
  });
}

/** Delete a student */
export function useDeleteStudent() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id) => apiService.delete(endpoints.students.delete(id)).then((r) => r.data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: studentKeys.lists() });
      toast.success("Élève supprimé");
    },
  });
}

/** Enroll a student in a class */
export function useEnrollStudent(id) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data) => apiService.post(endpoints.students.enroll(id), data).then((r) => r.data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: studentKeys.detail(id) });
      toast.success("Élève inscrit dans la classe");
    },
  });
}
