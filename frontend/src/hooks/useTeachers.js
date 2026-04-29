import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiService, endpoints } from "../services/api";
import toast from "react-hot-toast";

export const teacherKeys = {
  all:     () => ["teachers"],
  lists:   () => [...teacherKeys.all(), "list"],
  list:    (filters) => [...teacherKeys.lists(), filters],
  detail:  (id) => [...teacherKeys.all(), "detail", id],
  classes: (id) => [...teacherKeys.all(), "classes", id],
  schedule:(id) => [...teacherKeys.all(), "schedule", id],
};

export function useTeachers(filters = {}) {
  return useQuery({
    queryKey: teacherKeys.list(filters),
    queryFn:  () => apiService.get(endpoints.teachers.list, { params: filters }).then((r) => r.data),
  });
}

export function useTeacher(id) {
  return useQuery({
    queryKey: teacherKeys.detail(id),
    queryFn:  () => apiService.get(endpoints.teachers.get(id)).then((r) => r.data),
    enabled:  !!id,
  });
}

export function useTeacherClasses(id) {
  return useQuery({
    queryKey: teacherKeys.classes(id),
    queryFn:  () => apiService.get(endpoints.teachers.classes(id)).then((r) => r.data),
    enabled:  !!id,
  });
}

export function useTeacherSchedule(id) {
  return useQuery({
    queryKey: teacherKeys.schedule(id),
    queryFn:  () => apiService.get(endpoints.teachers.schedule(id)).then((r) => r.data),
    enabled:  !!id,
  });
}

export function useCreateTeacher() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data) => apiService.post(endpoints.teachers.create, data).then((r) => r.data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: teacherKeys.lists() });
      toast.success("Enseignant créé avec succès");
    },
  });
}

export function useUpdateTeacher(id) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data) => apiService.put(endpoints.teachers.update(id), data).then((r) => r.data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: teacherKeys.detail(id) });
      queryClient.invalidateQueries({ queryKey: teacherKeys.lists() });
      toast.success("Enseignant mis à jour avec succès");
    },
  });
}

export function useDeleteTeacher() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id) => apiService.delete(endpoints.teachers.delete(id)).then((r) => r.data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: teacherKeys.lists() });
      toast.success("Enseignant supprimé");
    },
  });
}
