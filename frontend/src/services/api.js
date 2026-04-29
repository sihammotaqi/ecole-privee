// frontend/src/services/api.js
import axios from "axios";
import toast from "react-hot-toast";

// ─── Axios Instance ───────────────────────────────────────────────────────────
const api = axios.create({
  baseURL: "/api", // proxied to Laravel via setupProxy.js (localhost:8000)
  timeout: 15000,
  headers: {
    "Content-Type": "application/json",
    Accept: "application/json",
  },
});

// ─── Request Interceptor ──────────────────────────────────────────────────────
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("auth_token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    config.metadata = { startTime: new Date() };
    return config;
  },
  (error) => Promise.reject(error)
);

// ─── Response Interceptor ─────────────────────────────────────────────────────
api.interceptors.response.use(
  (response) => {
    const duration = new Date() - response.config.metadata?.startTime;
    if (duration > 3000) {
      console.warn(`Slow API: ${response.config.url} took ${duration}ms`);
    }
    return response;
  },
  (error) => {
    const { response } = error;
    if (response) {
      const { status, data } = response;
      switch (status) {
        case 401:
          localStorage.removeItem("auth_token");
          localStorage.removeItem("auth_user");
          if (window.location.pathname !== "/auth/login") {
            toast.error("Session expirée. Veuillez vous reconnecter.");
            window.location.href = "/auth/login";
          }
          break;
        case 403:
          toast.error(data.message || "Accès refusé — permissions insuffisantes");
          break;
        case 404:
          toast.error(data.message || "Ressource non trouvée");
          break;
        case 422:
          if (data.errors) {
            Object.values(data.errors)
              .flat()
              .forEach((msg) => toast.error(msg));
          } else {
            toast.error(data.message || "Erreur de validation");
          }
          break;
        case 429:
          toast.error("Trop de requêtes. Veuillez réessayer dans quelques instants.");
          break;
        case 500:
          toast.error("Erreur serveur interne. Veuillez réessayer plus tard.");
          break;
        case 503:
          toast.error("Service temporairement indisponible.");
          break;
        default:
          toast.error(data.message || "Une erreur inattendue est survenue");
      }
    } else if (error.request) {
      toast.error("Impossible de joindre le serveur. Vérifiez votre connexion.");
    }
    return Promise.reject(error);
  }
);

// ─── Generic Methods ──────────────────────────────────────────────────────────
export const apiService = {
  get: (url, config = {}) => api.get(url, config),
  post: (url, data = {}, config = {}) => api.post(url, data, config),
  put: (url, data = {}, config = {}) => api.put(url, data, config),
  patch: (url, data = {}, config = {}) => api.patch(url, data, config),
  delete: (url, config = {}) => api.delete(url, config),

  /** Upload a file (multipart/form-data) */
  upload: (url, formData, config = {}) =>
    api.post(url, formData, {
      ...config,
      headers: { "Content-Type": "multipart/form-data", ...config.headers },
    }),

  /** Trigger a file download and save it locally */
  download: (url, filename, config = {}) =>
    api.get(url, { ...config, responseType: "blob" }).then((response) => {
      const contentDisposition = response.headers["content-disposition"];
      const name =
        contentDisposition?.match(/filename="(.+)"/)?.[1] || filename;
      const blob = new Blob([response.data]);
      const link = document.createElement("a");
      link.href = window.URL.createObjectURL(blob);
      link.download = name;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(link.href);
    }),
};

// ─── API Endpoints Map ────────────────────────────────────────────────────────
export const endpoints = {

  // ── Auth ──────────────────────────────────────────────────────────────────
  auth: {
    login:          "/auth/login",
    register:       "/auth/register",
    logout:         "/auth/logout",
    logoutAll:      "/auth/logout-all",
    me:             "/auth/me",
    refresh:        "/auth/refresh",
    changePassword: "/auth/change-password",
    forgotPassword: "/auth/forgot-password",
    resetPassword:  "/auth/reset-password",
  },

  // ── Dashboard ─────────────────────────────────────────────────────────────
  dashboard: {
    admin:      "/dashboard/admin",
    teacher:    "/dashboard/teacher",
    student:    "/dashboard/student",
  },

  // ── Users ─────────────────────────────────────────────────────────────────
  users: {
    list:   "/users",
    get:    (id)  => `/users/${id}`,
    create: "/users",
    update: (id)  => `/users/${id}`,
    delete: (id)  => `/users/${id}`,
  },

  // ── Students ──────────────────────────────────────────────────────────────
  students: {
    list:       "/students",
    get:        (id)  => `/students/${id}`,
    create:     "/students",
    update:     (id)  => `/students/${id}`,
    delete:     (id)  => `/students/${id}`,
    enroll:     (id)  => `/students/${id}/enroll`,
    grades:     (id)  => `/students/${id}/grades`,
    attendance: (id)  => `/students/${id}/attendance`,
    payments:   (id)  => `/students/${id}/payments`,
  },

  // ── Teachers ──────────────────────────────────────────────────────────────
  teachers: {
    list:     "/teachers",
    get:      (id)  => `/teachers/${id}`,
    create:   "/teachers",
    update:   (id)  => `/teachers/${id}`,
    delete:   (id)  => `/teachers/${id}`,
    classes:  (id)  => `/teachers/${id}/classes`,
    schedule: (id)  => `/teachers/${id}/schedule`,
  },

  // ── Classes ───────────────────────────────────────────────────────────────
  classes: {
    list:     "/classes",
    get:      (id)  => `/classes/${id}`,
    create:   "/classes",
    update:   (id)  => `/classes/${id}`,
    delete:   (id)  => `/classes/${id}`,
    students: (id)  => `/classes/${id}/students`,
    schedule: (id)  => `/classes/${id}/schedule`,
  },

  // ── Levels ────────────────────────────────────────────────────────────────
  levels: {
    list:   "/levels",
    get:    (id)  => `/levels/${id}`,
    create: "/levels",
    update: (id)  => `/levels/${id}`,
    delete: (id)  => `/levels/${id}`,
  },

  // ── Subjects ──────────────────────────────────────────────────────────────
  subjects: {
    list:   "/subjects",
    get:    (id)  => `/subjects/${id}`,
    create: "/subjects",
    update: (id)  => `/subjects/${id}`,
    delete: (id)  => `/subjects/${id}`,
  },

  // ── Evaluations ───────────────────────────────────────────────────────────
  evaluations: {
    list:    "/evaluations",
    get:     (id)  => `/evaluations/${id}`,
    create:  "/evaluations",
    update:  (id)  => `/evaluations/${id}`,
    delete:  (id)  => `/evaluations/${id}`,
    grades:  (id)  => `/evaluations/${id}/grades`,
    publish: (id)  => `/evaluations/${id}/publish`,
  },

  // ── Grades ────────────────────────────────────────────────────────────────
  grades: {
    list:        "/grades",
    get:         (id)   => `/grades/${id}`,
    create:      "/grades",
    update:      (id)   => `/grades/${id}`,
    delete:      (id)   => `/grades/${id}`,
    bulk:        "/grades/bulk",
    byStudent:   (sid)  => `/students/${sid}/grades`,
    byClass:     (cid)  => `/classes/${cid}/grades`,
    byEval:      (eid)  => `/evaluations/${eid}/grades`,
  },

  // ── Schedules ─────────────────────────────────────────────────────────────
  schedules: {
    list:      "/schedules",
    get:       (id)  => `/schedules/${id}`,
    create:    "/schedules",
    update:    (id)  => `/schedules/${id}`,
    delete:    (id)  => `/schedules/${id}`,
    byClass:   (id)  => `/classes/${id}/schedule`,
    byTeacher: (id)  => `/teachers/${id}/schedule`,
    byStudent: (id)  => `/students/${id}/schedule`,
    timeslots: "/time-slots",
  },

  // ── Finance — Payments ────────────────────────────────────────────────────
  payments: {
    list:       "/payments",
    get:        (id)  => `/payments/${id}`,
    create:     "/payments",
    update:     (id)  => `/payments/${id}`,
    delete:     (id)  => `/payments/${id}`,
    confirm:    (id)  => `/payments/${id}/confirm`,
    cancel:     (id)  => `/payments/${id}/cancel`,
    byStudent:  (sid) => `/students/${sid}/payments`,
  },

  // ── Finance — Invoices ────────────────────────────────────────────────────
  invoices: {
    list:    "/invoices",
    get:     (id)  => `/invoices/${id}`,
    create:  "/invoices",
    update:  (id)  => `/invoices/${id}`,
    delete:  (id)  => `/invoices/${id}`,
    pdf:     (id)  => `/invoices/${id}/pdf`,
    send:    (id)  => `/invoices/${id}/send`,
    markPaid:(id)  => `/invoices/${id}/mark-paid`,
    bulk:    "/invoices/bulk",
  },

  // ── Finance — Fee Types ───────────────────────────────────────────────────
  feeTypes: {
    list:   "/fee-types",
    get:    (id)  => `/fee-types/${id}`,
    create: "/fee-types",
    update: (id)  => `/fee-types/${id}`,
    delete: (id)  => `/fee-types/${id}`,
  },

  // ── Transport ─────────────────────────────────────────────────────────────
  transport: {
    buses: {
      list:     "/transport/buses",
      get:      (id)  => `/transport/buses/${id}`,
      create:   "/transport/buses",
      update:   (id)  => `/transport/buses/${id}`,
      delete:   (id)  => `/transport/buses/${id}`,
      students: (id)  => `/transport/buses/${id}/students`,
      location: (id)  => `/transport/buses/${id}/location`,
      updateLocation: (id) => `/transport/buses/${id}/location`,
    },
    routes: {
      list:   "/transport/routes",
      get:    (id)  => `/transport/routes/${id}`,
      create: "/transport/routes",
      update: (id)  => `/transport/routes/${id}`,
      delete: (id)  => `/transport/routes/${id}`,
    },
    assignments: {
      list:   "/transport/assignments",
      create: "/transport/assignments",
    },
    enrollments: {
      list:   "/transport/enrollments",
    },
  },

  // ── Notifications ─────────────────────────────────────────────────────────
  notifications: {
    list:      "/notifications",
    get:       (id)  => `/notifications/${id}`,
    markRead:  (id)  => `/notifications/${id}/read`,
    markAllRead: "/notifications/read-all",
    delete:    (id)  => `/notifications/${id}`,
    unreadCount: "/notifications/unread-count",
  },

  // ── Messages ──────────────────────────────────────────────────────────────
  messages: {
    list:         "/messages",
    get:          (id)  => `/messages/${id}`,
    send:         "/messages",
    conversation: (userId) => `/messages/conversation/${userId}`,
    unread:       "/messages/unread",
    delete:       (id)  => `/messages/${id}`,
  },

  // ── Reports ───────────────────────────────────────────────────────────────
  reports: {
    overview:     "/reports/overview",
    students:     "/reports/students",
    financial:    "/reports/financial",
    attendance:   "/reports/attendance",
    exportStudents:   "/reports/students/export",
    exportFinancial:  "/reports/financial/export",
  },

  // ── Settings ──────────────────────────────────────────────────────────────
  settings: {
    get:    "/settings",
    update: "/settings",
  },

  // ── Files ─────────────────────────────────────────────────────────────────
  files: {
    upload:   "/files/upload",
    download: (id) => `/files/${id}/download`,
  },
};

export const authAPI = api;
export default api;