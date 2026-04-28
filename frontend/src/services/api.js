// frontend/src/api.js
import axios from "axios";
import toast from "react-hot-toast";

// Axios instance
const api = axios.create({
  baseURL: "/api", // proxy vers Laravel via setupProxy.js
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  },
});

// ---------------------
// Request interceptor
// ---------------------
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    config.metadata = { startTime: new Date() };
    return config;
  },
  (error) => Promise.reject(error)
);

// ---------------------
// Response interceptor
// ---------------------
api.interceptors.response.use(
  (response) => {
    const endTime = new Date();
    const duration = endTime - response.config.metadata.startTime;
    if (duration > 3000) {
      console.warn(`Slow API response: ${response.config.url} took ${duration}ms`);
    }
    return response;
  },
  (error) => {
    const { response } = error;
    if (response) {
      const { status, data } = response;
      switch (status) {
        case 401:
          if (data.message === 'Token has expired' || data.message === 'Unauthenticated.') {
            localStorage.removeItem('token');
            window.location.href = '/auth/login';
            toast.error('Session expirée. Veuillez vous reconnecter.');
          } else {
            toast.error(data.message || 'Non autorisé');
          }
          break;
        case 403:
          toast.error(data.message || 'Accès refusé');
          break;
        case 404:
          toast.error(data.message || 'Ressource non trouvée');
          break;
        case 422:
          if (data.errors) {
            Object.values(data.errors).flat().forEach(msg => toast.error(msg));
          } else {
            toast.error(data.message || 'Erreur de validation');
          }
          break;
        case 429:
          toast.error('Trop de requêtes. Veuillez réessayer plus tard.');
          break;
        case 500:
          toast.error('Erreur serveur. Veuillez réessayer plus tard.');
          break;
        case 503:
          toast.error('Service temporairement indisponible.');
          break;
        default:
          toast.error(data.message || 'Une erreur est survenue');
      }
    } else if (error.request) {
      toast.error('Erreur de connexion. Vérifiez votre connexion internet.');
    } else {
      toast.error('Une erreur est survenue');
    }
    return Promise.reject(error);
  }
);

// ---------------------
// Generic API methods
// ---------------------
export const apiService = {
  get: (url, config = {}) => api.get(url, config),
  post: (url, data = {}, config = {}) => api.post(url, data, config),
  put: (url, data = {}, config = {}) => api.put(url, data, config),
  patch: (url, data = {}, config = {}) => api.patch(url, data, config),
  delete: (url, config = {}) => api.delete(url, config),
  upload: (url, formData, config = {}) =>
    api.post(url, formData, {
      ...config,
      headers: { 'Content-Type': 'multipart/form-data', ...config.headers },
    }),
  download: (url, filename, config = {}) =>
    api.get(url, { ...config, responseType: 'blob' }).then((response) => {
      const blob = new Blob([response.data]);
      const link = document.createElement('a');
      link.href = window.URL.createObjectURL(blob);
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(link.href);
    }),
};

// ---------------------
// Specific API endpoints
// ---------------------
export const endpoints = {
  auth: {
    login: '/auth/login',
    register: '/auth/register',
    logout: '/auth/logout',
    me: '/auth/me',
    changePassword: '/auth/change-password',
    forgotPassword: '/auth/forgot-password',
    resetPassword: '/auth/reset-password',
  },
  users: {
    list: '/users',
    get: (id) => `/users/${id}`,
    create: '/users',
    update: (id) => `/users/${id}`,
    delete: (id) => `/users/${id}`,
  },
  students: {
    list: '/students',
    get: (id) => `/students/${id}`,
    create: '/students',
    update: (id) => `/students/${id}`,
    delete: (id) => `/students/${id}`,
    enroll: (id) => `/students/${id}/enroll`,
    grades: (id) => `/students/${id}/grades`,
  },
  teachers: {
    list: '/teachers',
    get: (id) => `/teachers/${id}`,
    create: '/teachers',
    update: (id) => `/teachers/${id}`,
    delete: (id) => `/teachers/${id}`,
  },
  classes: {
    list: '/classes',
    get: (id) => `/classes/${id}`,
    create: '/classes',
    update: (id) => `/classes/${id}`,
    delete: (id) => `/classes/${id}`,
  },
  // Ajoute d'autres endpoints ici si nécessaire
};

export const authAPI = api; // Export pour auth/login, auth/me etc.
export default api;