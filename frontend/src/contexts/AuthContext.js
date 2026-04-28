import React, { createContext, useContext, useReducer, useEffect } from 'react';
import toast from 'react-hot-toast';

// Initial state
const initialState = {
  user: JSON.parse(localStorage.getItem('user')) || null,
  token: localStorage.getItem('token') || null,
  isAuthenticated: !!localStorage.getItem('token'),
  isLoading: false,
  error: null,
};

// Action types
const AUTH_ACTIONS = {
  LOGIN_START: 'LOGIN_START',
  LOGIN_SUCCESS: 'LOGIN_SUCCESS',
  LOGIN_FAILURE: 'LOGIN_FAILURE',
  LOGOUT: 'LOGOUT',
  LOAD_USER_SUCCESS: 'LOAD_USER_SUCCESS',
  UPDATE_USER: 'UPDATE_USER',
  CLEAR_ERROR: 'CLEAR_ERROR',
};

// Reducer
const authReducer = (state, action) => {
  switch (action.type) {
    case AUTH_ACTIONS.LOGIN_START:
      return { ...state, isLoading: true, error: null };

    case AUTH_ACTIONS.LOGIN_SUCCESS:
      return {
        ...state,
        user: action.payload.user,
        token: action.payload.token,
        isAuthenticated: true,
        isLoading: false,
        error: null,
      };

    case AUTH_ACTIONS.LOGIN_FAILURE:
      return {
        ...state,
        user: null,
        token: null,
        isAuthenticated: false,
        isLoading: false,
        error: action.payload,
      };

    case AUTH_ACTIONS.LOGOUT:
      return {
        ...state,
        user: null,
        token: null,
        isAuthenticated: false,
        isLoading: false,
        error: null,
      };

    case AUTH_ACTIONS.UPDATE_USER:
      return {
        ...state,
        user: { ...state.user, ...action.payload },
      };

    case AUTH_ACTIONS.CLEAR_ERROR:
      return { ...state, error: null };

    default:
      return state;
  }
};

const AuthContext = createContext();

// Données de démonstration pour simuler le backend
const DEMO_USERS = [
  { email: 'admin@ecole.com', password: 'admin123', role: { name: 'admin' }, name: 'Administrateur' },
  { email: 'teacher@ecole.com', password: 'teacher123', role: { name: 'teacher' }, name: 'Enseignant' },
  { email: 'student@ecole.com', password: 'student123', role: { name: 'student' }, name: 'Élève' },
  { email: 'parent@ecole.com', password: 'parent123', role: { name: 'parent' }, name: 'Parent' },
];

export const AuthProvider = ({ children }) => {
  const [state, dispatch] = useReducer(authReducer, initialState);

  // Persistance locale
  useEffect(() => {
    if (state.token) {
      localStorage.setItem('token', state.token);
      localStorage.setItem('user', JSON.stringify(state.user));
    } else {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
    }
  }, [state.token, state.user]);

  // Fonction de connexion simulée (Mock)
  const login = async (credentials) => {
    dispatch({ type: AUTH_ACTIONS.LOGIN_START });

    // Simulation d'un délai réseau
    return new Promise((resolve) => {
      setTimeout(() => {
        const userFound = DEMO_USERS.find(
          (u) => u.email === credentials.email && u.password === credentials.password
        );

        if (userFound) {
          const mockToken = 'mock-jwt-token-' + Math.random().toString(36).substr(2);
          const { password, ...userWithoutPassword } = userFound;
          
          dispatch({
            type: AUTH_ACTIONS.LOGIN_SUCCESS,
            payload: { user: userWithoutPassword, token: mockToken },
          });

          toast.success('Connexion réussie (Mode Démo)!');
          resolve({ success: true });
        } else {
          const errorMsg = 'Identifiants invalides. Utilisez les comptes de démo.';
          dispatch({ type: AUTH_ACTIONS.LOGIN_FAILURE, payload: errorMsg });
          toast.error(errorMsg);
          resolve({ success: false, error: errorMsg });
        }
      }, 800);
    });
  };

  const logout = () => {
    dispatch({ type: AUTH_ACTIONS.LOGOUT });
    toast.success('Déconnexion réussie');
  };

  const register = async (userData) => {
    toast.success('Inscription simulée réussie !');
    return { success: true };
  };

  const updateUser = async (userData) => {
    dispatch({ type: AUTH_ACTIONS.UPDATE_USER, payload: userData });
    toast.success('Profil mis à jour');
    return { success: true };
  };

  const hasRole = (role) => state.user?.role?.name === role;
  const hasAnyRole = (roles) => roles.includes(state.user?.role?.name);
  const hasPermission = () => true; // On autorise tout en mode démo

  const value = {
    ...state,
    login,
    logout,
    register,
    updateUser,
    hasRole,
    hasAnyRole,
    hasPermission,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within an AuthProvider');
  return context;
};

export default AuthContext;
