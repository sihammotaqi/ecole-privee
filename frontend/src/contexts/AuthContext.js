import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
} from "react";
import { apiService, endpoints } from "../services/api";
import toast from "react-hot-toast";

// ─── Context ──────────────────────────────────────────────────────────────────
const AuthContext = createContext(null);

const TOKEN_KEY = "auth_token";
const USER_KEY  = "auth_user";

// ─── Provider ─────────────────────────────────────────────────────────────────
export const AuthProvider = ({ children }) => {
  const [user,          setUser]          = useState(null);
  const [token,         setToken]         = useState(() => localStorage.getItem(TOKEN_KEY));
  const [isLoading,     setIsLoading]     = useState(true); // true until initial /me resolves
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  // ── Helpers ────────────────────────────────────────────────────────────────
  const persistSession = useCallback((userData, tokenValue) => {
    localStorage.setItem(TOKEN_KEY, tokenValue);
    localStorage.setItem(USER_KEY,  JSON.stringify(userData));
    setToken(tokenValue);
    setUser(userData);
    setIsAuthenticated(true);
  }, []);

  const clearSession = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    setToken(null);
    setUser(null);
    setIsAuthenticated(false);
  }, []);

  // ── Load user on mount (token refresh check) ───────────────────────────────
  useEffect(() => {
    const savedToken = localStorage.getItem(TOKEN_KEY);
    if (!savedToken) {
      setIsLoading(false);
      return;
    }

    // Try to restore user from localStorage first (instant UI)
    const cachedUser = localStorage.getItem(USER_KEY);
    if (cachedUser) {
      try {
        const parsed = JSON.parse(cachedUser);
        setUser(parsed);
        setIsAuthenticated(true);
      } catch (_) { /* malformed — will be overwritten below */ }
    }

    // Then verify token is still valid with /auth/me
    apiService
      .get(endpoints.auth.me)
      .then((response) => {
        const userData = response.data.user;
        persistSession(userData, savedToken);
      })
      .catch(() => {
        // Token is invalid/expired
        clearSession();
      })
      .finally(() => {
        setIsLoading(false);
      });
  }, [persistSession, clearSession]);

  // ── Login ──────────────────────────────────────────────────────────────────
  const login = useCallback(async (credentials) => {
    const response = await apiService.post(endpoints.auth.login, credentials);
    const { user: userData, token: tokenValue } = response.data;
    persistSession(userData, tokenValue);
    toast.success(`Bienvenue, ${userData.first_name} !`);
    return userData;
  }, [persistSession]);

  // ── Register ───────────────────────────────────────────────────────────────
  const register = useCallback(async (formData) => {
    const response = await apiService.post(endpoints.auth.register, formData);
    const { user: userData, token: tokenValue } = response.data;
    persistSession(userData, tokenValue);
    toast.success("Compte créé avec succès !");
    return userData;
  }, [persistSession]);

  // ── Logout ─────────────────────────────────────────────────────────────────
  const logout = useCallback(async () => {
    try {
      await apiService.post(endpoints.auth.logout);
    } catch (_) {
      // Even if the API call fails, clear the session locally
    }
    clearSession();
    toast.success("Déconnexion réussie");
  }, [clearSession]);

  // ── Forgot Password ────────────────────────────────────────────────────────
  const forgotPassword = useCallback(async (email) => {
    const response = await apiService.post(endpoints.auth.forgotPassword, { email });
    toast.success("Un e-mail de réinitialisation a été envoyé.");
    return response.data;
  }, []);

  // ── Reset Password ─────────────────────────────────────────────────────────
  const resetPassword = useCallback(async (data) => {
    const response = await apiService.post(endpoints.auth.resetPassword, data);
    toast.success("Mot de passe réinitialisé avec succès. Vous pouvez vous connecter.");
    return response.data;
  }, []);

  // ── Change Password ────────────────────────────────────────────────────────
  const changePassword = useCallback(async (data) => {
    const response = await apiService.post(endpoints.auth.changePassword, data);
    toast.success("Mot de passe modifié avec succès.");
    // Force re-login since all tokens are revoked by the backend
    clearSession();
    return response.data;
  }, [clearSession]);

  // ── Permission Helpers ─────────────────────────────────────────────────────
  /**
   * Check if the logged-in user has a specific permission.
   * Checks against the `permissions` array returned in the /auth/me response.
   */
  const hasPermission = useCallback((permission) => {
    if (!user) return false;
    // Admins and Directors bypass all permission checks
    if (user.is_admin || user.is_director) return true;
    const userPermissions = user.permissions?.map((p) =>
      typeof p === "string" ? p : p.name
    ) ?? [];
    return userPermissions.includes(permission);
  }, [user]);

  /**
   * Check if the logged-in user has a specific role.
   */
  const hasRole = useCallback((role) => {
    if (!user) return false;
    const roleName = user.role?.name;
    if (Array.isArray(role)) return role.includes(roleName);
    return roleName === role;
  }, [user]);

  /**
   * Check if the user can access a route based on allowed roles or permissions.
   * @param {string[]} allowedRoles
   * @param {string[]} requiredPermissions
   */
  const canAccess = useCallback((allowedRoles = [], requiredPermissions = []) => {
    if (!user) return false;
    if (user.is_admin) return true;
    const roleOk = allowedRoles.length === 0 || hasRole(allowedRoles);
    const permOk = requiredPermissions.length === 0 ||
      requiredPermissions.every((p) => hasPermission(p));
    return roleOk && permOk;
  }, [user, hasRole, hasPermission]);

  // ── Update local user data (e.g. after profile edit) ──────────────────────
  const updateUser = useCallback((updatedData) => {
    const merged = { ...user, ...updatedData };
    setUser(merged);
    localStorage.setItem(USER_KEY, JSON.stringify(merged));
  }, [user]);

  // ─── Context value ─────────────────────────────────────────────────────────
  const value = {
    // State
    user,
    token,
    isLoading,
    isAuthenticated,
    // Auth actions
    login,
    register,
    logout,
    forgotPassword,
    resetPassword,
    changePassword,
    updateUser,
    // Permission helpers
    hasPermission,
    hasRole,
    canAccess,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

// ─── Hook ─────────────────────────────────────────────────────────────────────
export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth doit être utilisé dans <AuthProvider>");
  return ctx;
};

export default AuthContext;
