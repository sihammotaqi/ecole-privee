import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiService, endpoints } from "../services/api";
import toast from "react-hot-toast";

// ─── Classes ──────────────────────────────────────────────────────────────────
export const classKeys = {
  all:      () => ["classes"],
  lists:    () => [...classKeys.all(), "list"],
  list:     (f) => [...classKeys.lists(), f],
  detail:   (id) => [...classKeys.all(), "detail", id],
  students: (id) => [...classKeys.all(), "students", id],
  schedule: (id) => [...classKeys.all(), "schedule", id],
};

export function useClasses(filters = {}) {
  return useQuery({
    queryKey: classKeys.list(filters),
    queryFn:  () => apiService.get(endpoints.classes.list, { params: filters }).then((r) => r.data),
  });
}

export function useClass(id) {
  return useQuery({
    queryKey: classKeys.detail(id),
    queryFn:  () => apiService.get(endpoints.classes.get(id)).then((r) => r.data),
    enabled:  !!id,
  });
}

export function useClassStudents(id) {
  return useQuery({
    queryKey: classKeys.students(id),
    queryFn:  () => apiService.get(endpoints.classes.students(id)).then((r) => r.data),
    enabled:  !!id,
  });
}

export function useCreateClass() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data) => apiService.post(endpoints.classes.create, data).then((r) => r.data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: classKeys.lists() });
      toast.success("Classe créée avec succès");
    },
  });
}

export function useUpdateClass(id) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data) => apiService.put(endpoints.classes.update(id), data).then((r) => r.data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: classKeys.detail(id) });
      queryClient.invalidateQueries({ queryKey: classKeys.lists() });
      toast.success("Classe mise à jour");
    },
  });
}

export function useDeleteClass() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id) => apiService.delete(endpoints.classes.delete(id)).then((r) => r.data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: classKeys.lists() });
      toast.success("Classe supprimée");
    },
  });
}

// ─── Subjects ─────────────────────────────────────────────────────────────────
export const subjectKeys = {
  all:   () => ["subjects"],
  lists: () => [...subjectKeys.all(), "list"],
  detail:(id) => [...subjectKeys.all(), "detail", id],
};

export function useSubjects() {
  return useQuery({
    queryKey: subjectKeys.lists(),
    queryFn:  () => apiService.get(endpoints.subjects.list).then((r) => r.data),
  });
}

export function useCreateSubject() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data) => apiService.post(endpoints.subjects.create, data).then((r) => r.data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: subjectKeys.lists() });
      toast.success("Matière créée avec succès");
    },
  });
}

export function useUpdateSubject(id) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data) => apiService.put(endpoints.subjects.update(id), data).then((r) => r.data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: subjectKeys.lists() });
      toast.success("Matière mise à jour");
    },
  });
}

export function useDeleteSubject() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id) => apiService.delete(endpoints.subjects.delete(id)).then((r) => r.data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: subjectKeys.lists() });
      toast.success("Matière supprimée");
    },
  });
}

// ─── Levels ───────────────────────────────────────────────────────────────────
export const levelKeys = {
  all:   () => ["levels"],
  lists: () => [...levelKeys.all(), "list"],
};

export function useLevels() {
  return useQuery({
    queryKey: levelKeys.lists(),
    queryFn:  () => apiService.get(endpoints.levels.list).then((r) => r.data),
    staleTime: 5 * 60 * 1000, // Levels rarely change — cache for 5 minutes
  });
}
