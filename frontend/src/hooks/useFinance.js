import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiService, endpoints } from "../services/api";
import toast from "react-hot-toast";

// ─── Payments ─────────────────────────────────────────────────────────────────
export const paymentKeys = {
  all:       () => ["payments"],
  lists:     () => [...paymentKeys.all(), "list"],
  list:      (f) => [...paymentKeys.lists(), f],
  detail:    (id) => [...paymentKeys.all(), "detail", id],
};

export function usePayments(filters = {}) {
  return useQuery({
    queryKey: paymentKeys.list(filters),
    queryFn:  () => apiService.get(endpoints.payments.list, { params: filters }).then((r) => r.data),
  });
}

export function useCreatePayment() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data) => apiService.post(endpoints.payments.create, data).then((r) => r.data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: paymentKeys.lists() });
      queryClient.invalidateQueries({ queryKey: ["invoices"] });
      toast.success("Paiement enregistré avec succès");
    },
  });
}

export function useConfirmPayment() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id) => apiService.post(endpoints.payments.confirm(id)).then((r) => r.data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: paymentKeys.lists() });
      toast.success("Paiement confirmé");
    },
  });
}

export function useCancelPayment() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id) => apiService.post(endpoints.payments.cancel(id)).then((r) => r.data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: paymentKeys.lists() });
      queryClient.invalidateQueries({ queryKey: ["invoices"] });
      toast.success("Paiement annulé");
    },
  });
}

export function useDeletePayment() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id) => apiService.delete(endpoints.payments.delete(id)).then((r) => r.data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: paymentKeys.lists() });
      toast.success("Paiement supprimé");
    },
  });
}

// ─── Invoices ─────────────────────────────────────────────────────────────────
export const invoiceKeys = {
  all:    () => ["invoices"],
  lists:  () => [...invoiceKeys.all(), "list"],
  list:   (f) => [...invoiceKeys.lists(), f],
  detail: (id) => [...invoiceKeys.all(), "detail", id],
};

export function useInvoices(filters = {}) {
  return useQuery({
    queryKey: invoiceKeys.list(filters),
    queryFn:  () => apiService.get(endpoints.invoices.list, { params: filters }).then((r) => r.data),
  });
}

export function useInvoice(id) {
  return useQuery({
    queryKey: invoiceKeys.detail(id),
    queryFn:  () => apiService.get(endpoints.invoices.get(id)).then((r) => r.data),
    enabled:  !!id,
  });
}

export function useCreateInvoice() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data) => apiService.post(endpoints.invoices.create, data).then((r) => r.data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: invoiceKeys.lists() });
      toast.success("Facture créée avec succès");
    },
  });
}

export function useDownloadInvoicePdf() {
  return useMutation({
    mutationFn: ({ id, invoiceNumber }) =>
      apiService.download(endpoints.invoices.pdf(id), `facture-${invoiceNumber}.pdf`),
    onSuccess: () => toast.success("PDF téléchargé"),
  });
}
