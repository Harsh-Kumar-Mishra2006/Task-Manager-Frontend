// context/AuthContext.jsx
import { createContext, useCallback, useEffect, useMemo, useState } from 'react';
import authService from '../services/authService';
import { getSocket, resetSocket } from '../services/socketService';
import toast from 'react-hot-toast';

export const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => authService.getCachedUser());
  const [loading, setLoading] = useState(true);
  const [authError, setAuthError] = useState(null);

  // ── Bootstrap: check for cached user before calling /profile ──
  useEffect(() => {
    let cancelled = false;

    const bootstrap = async () => {
      const cached = authService.getCachedUser();
      if (!cached) {
        setLoading(false);
        return;
      }

      try {
        const fresh = await authService.getProfile();
        if (!cancelled) {
          setUser(fresh);
          setAuthError(null);
        }
      } catch {
        authService.clearSession();
        if (!cancelled) setUser(null);
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    bootstrap();
    return () => { cancelled = true; };
  }, []);

  // ── Session expiry from api.js interceptor ─────────────
  useEffect(() => {
    const onExpired = () => {
      authService.clearSession();
      resetSocket();
      setUser(null);
      toast.error('Your session expired. Please log in again.');
    };
    window.addEventListener('auth:expired', onExpired);
    return () => window.removeEventListener('auth:expired', onExpired);
  }, []);

  // ── Actions ────────────────────────────────────────────
  const login = useCallback(async (credentials) => {
    const { user: loggedInUser } = await authService.login(credentials);
    setUser(loggedInUser);
    setAuthError(null);
    getSocket(); 
    return loggedInUser;
  }, []);

  const signup = useCallback(async (payload) => {
    const result = await authService.signup(payload);
    return result;
  }, []);

  const logout = useCallback(async () => {
    await authService.logout();
    resetSocket();
    setUser(null);
    setAuthError(null);
  }, []);

  const refreshProfile = useCallback(async () => {
    const fresh = await authService.getProfile();
    setUser(fresh);
    return fresh;
  }, []);

  const isAuthenticated = !!user;

  const value = useMemo(
    () => ({
      user,
      loading,
      authError,
      isAuthenticated,
      login,
      signup,
      logout,
      refreshProfile,
    }),
    [user, loading, authError, isAuthenticated, login, signup, logout, refreshProfile]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}