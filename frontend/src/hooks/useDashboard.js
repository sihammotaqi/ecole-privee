import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiService, endpoints } from "../services/api";
import toast from "react-hot-toast";

// ─── Dashboard ────────────────────────────────────────────────────────────────
export function useAdminDashboard() {
  return useQuery({
    queryKey: ["dashboard", "admin"],
    queryFn:  () => apiService.get(endpoints.dashboard.admin).then((r) => r.data),
    staleTime: 30 * 1000,
    refetchInterval: 30 * 1000, // Real-time: Refresh every 30 seconds
  });
}

export function useTeacherDashboard() {
  return useQuery({
    queryKey: ["dashboard", "teacher"],
    queryFn:  () => apiService.get(endpoints.dashboard.teacher).then((r) => r.data),
    staleTime: 30 * 1000,
    refetchInterval: 30 * 1000,
  });
}

export function useStudentDashboard() {
  return useQuery({
    queryKey: ["dashboard", "student"],
    queryFn:  () => apiService.get(endpoints.dashboard.student).then((r) => r.data),
    staleTime: 30 * 1000,
    refetchInterval: 30 * 1000,
  });
}

// ─── Schedules ────────────────────────────────────────────────────────────────
export const scheduleKeys = {
  all:       () => ["schedules"],
  byClass:   (id) => ["schedules", "class", id],
  byTeacher: (id) => ["schedules", "teacher", id],
  byStudent: (id) => ["schedules", "student", id],
  timeslots: () => ["timeslots"],
};

export function useClassSchedule(classId) {
  return useQuery({
    queryKey: scheduleKeys.byClass(classId),
    queryFn:  () => apiService.get(endpoints.schedules.byClass(classId)).then((r) => r.data),
    enabled:  !!classId,
  });
}

export function useTeacherSchedule(teacherId) {
  return useQuery({
    queryKey: scheduleKeys.byTeacher(teacherId),
    queryFn:  () => apiService.get(endpoints.schedules.byTeacher(teacherId)).then((r) => r.data),
    enabled:  !!teacherId,
  });
}

export function useTimeSlots() {
  return useQuery({
    queryKey: scheduleKeys.timeslots(),
    queryFn:  () => apiService.get(endpoints.schedules.timeslots).then((r) => r.data),
    staleTime: 10 * 60 * 1000,
  });
}

export function useCreateSchedule() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data) => apiService.post(endpoints.schedules.create, data).then((r) => r.data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: scheduleKeys.all() });
      toast.success("Créneau ajouté à l'emploi du temps");
    },
  });
}

export function useDeleteSchedule() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id) => apiService.delete(endpoints.schedules.delete(id)).then((r) => r.data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: scheduleKeys.all() });
      toast.success("Créneau supprimé");
    },
  });
}

// ─── Notifications ────────────────────────────────────────────────────────────
export const notifKeys = {
  all:   () => ["notifications"],
  lists: () => [...notifKeys.all(), "list"],
  count: () => [...notifKeys.all(), "count"],
};

export function useNotifications() {
  return useQuery({
    queryKey: notifKeys.lists(),
    queryFn:  () => apiService.get(endpoints.notifications.list).then((r) => r.data),
    refetchInterval: 30 * 1000, // Poll every 30 seconds
  });
}

export function useUnreadCount() {
  return useQuery({
    queryKey: notifKeys.count(),
    queryFn:  () => apiService.get(endpoints.notifications.unreadCount).then((r) => r.data),
    refetchInterval: 30 * 1000,
  });
}

export function useMarkNotificationRead() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id) => apiService.post(endpoints.notifications.markRead(id)).then((r) => r.data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: notifKeys.all() });
    },
  });
}

export function useMarkAllNotificationsRead() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => apiService.post(endpoints.notifications.markAllRead).then((r) => r.data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: notifKeys.all() });
      toast.success("Toutes les notifications marquées comme lues");
    },
  });
}

// ─── Evaluations & Grades ─────────────────────────────────────────────────────
export const evalKeys = {
  all:    () => ["evaluations"],
  lists:  () => [...evalKeys.all(), "list"],
  detail: (id) => [...evalKeys.all(), "detail", id],
  grades: (id) => [...evalKeys.all(), "grades", id],
};

export function useEvaluations(filters = {}) {
  return useQuery({
    queryKey: evalKeys.lists(),
    queryFn:  () => apiService.get(endpoints.evaluations.list, { params: filters }).then((r) => r.data),
  });
}

export function useEvaluationGrades(evalId) {
  return useQuery({
    queryKey: evalKeys.grades(evalId),
    queryFn:  () => apiService.get(endpoints.evaluations.grades(evalId)).then((r) => r.data),
    enabled:  !!evalId,
  });
}

export function useCreateEvaluation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data) => apiService.post(endpoints.evaluations.create, data).then((r) => r.data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: evalKeys.lists() });
      toast.success("Évaluation créée avec succès");
    },
  });
}

export function useBulkCreateGrades() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data) => apiService.post(endpoints.grades.bulk, data).then((r) => r.data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: evalKeys.all() });
      queryClient.invalidateQueries({ queryKey: ["students"] });
      toast.success("Notes enregistrées avec succès");
    },
  });
}
