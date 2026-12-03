'use client';

import React, {
  createContext,
  useContext,
  useEffect,
  useCallback,
  ReactNode,
  useRef,
} from 'react';
import { usePathname } from 'next/navigation';
import { useAuthStore } from '@/store/auth.store';
import { AuthUser } from '@/types/user.types';
import { tryRefreshToken } from '@/lib/fetchWithAuth';

import { config } from '@/config/env';
import { useRouter } from 'next/navigation';

interface AuthContextValue {
  user: AuthUser | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  refreshSession: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const {
    user,
    isAuthenticated,
    isLoading,
    setUser,
    setLoading,
    logout: clearAuth,
  } = useAuthStore();

  const router = useRouter();
  const login = useCallback(
    async (email: string, password: string) => {
      setLoading(true);
      try {
        const res = await fetch(`${config.apiUrl}/auth/login`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email, password }),
          credentials: 'include',
        });
        if (!res.ok) {
          const err = await res.json();
          throw new Error(err.code || 'LOGIN_FAILED');
        }
        const result = await res.json();
        const userData = result.data?.user || result.user;
        setUser(userData);

        // Redirect based on user role
        // if (typeof userData.role === 'object' ? userData.role?.name === 'USER' : userData.role === 'USER') {
        //   window.location.href = '/dashboard/websites';
        // } else {
        router.push('/dashboard');
        router.refresh();
        // }
      } catch (error) {
        setLoading(false);
        throw error;
      }
    },
    [setUser, setLoading],
  );

  const logout = useCallback(async () => {
    try {
      await fetch(`${config.apiUrl}/auth/logout`, {
        method: 'POST',
        credentials: 'include',
      });
    } catch {
      // ignore
    }
    clearAuth();
    window.location.href = '/login';
  }, [clearAuth]);

  const refreshSession = useCallback(async () => {
    const { success, user: refreshedUser } = await tryRefreshToken();
    if (success && refreshedUser) {
      setUser(refreshedUser);
      setLoading(false);
    } else {
      clearAuth();
      setLoading(false);
    }
  }, [setUser, clearAuth]);

  const fetchSessionPromiseRef = React.useRef<Promise<void> | null>(null);

  const fetchSession = useCallback(() => {
    if (fetchSessionPromiseRef.current) return fetchSessionPromiseRef.current;

    const doFetch = async () => {
      try {
        const res = await fetch(`${config.apiUrl}/auth/me`, {
          method: 'GET',
          credentials: 'include',
        });
        if (res.ok) {
          const result = await res.json();
          if (result.data?.user) {
            setUser(result.data.user);
            setLoading(false);
          } else {
            throw new Error('No user data');
          }
        } else if (res.status === 401) {
          // Access token expired or invalid, try to refresh
          await refreshSession();
        } else {
          clearAuth();
          setLoading(false);
        }
      } catch {
        await refreshSession(); // fallback to refresh if network error or no data
      } finally {
        fetchSessionPromiseRef.current = null;
      }
    };

    fetchSessionPromiseRef.current = doFetch();
    return fetchSessionPromiseRef.current;
  }, [setUser, clearAuth, refreshSession, setLoading]);

  const pathname = usePathname();
  const sessionCheckedRef = useRef(false);

  // Verifica la sesión UNA sola vez al cargar la app. NO debe repetirse en
  // cada navegación: las peticiones ya refrescan el token vía fetchWithAuth y
  // el middleware redirige a /login si faltan las cookies. Antes este efecto
  // dependía de `pathname`, así que cada cambio de ruta disparaba un
  // GET /auth/me + un re-render de todo el panel (lag al navegar).
  useEffect(() => {
    if (sessionCheckedRef.current) return;
    if (pathname === '/login') {
      setLoading(false);
      return;
    }
    sessionCheckedRef.current = true;
    fetchSession();
  }, [pathname, fetchSession, setLoading]);

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated,
        isLoading,
        login,
        logout,
        refreshSession,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuthContext() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuthContext must be used within AuthProvider');
  return ctx;
}
