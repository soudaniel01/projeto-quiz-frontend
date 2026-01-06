import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { postAuthLogin, postAuthRefresh, postAuthLogout, postAuthLogoutAll } from '../lib/api';

type Role = 'SUPER_ADMIN' | 'ADMIN' | 'USER';

type AuthUser = {
  userId?: string;
  role?: Role;
};

type AuthState = {
  accessToken?: string | null;
  user?: AuthUser | null;
  isAuthenticated: boolean;
  remember?: boolean;
};

type AuthContextValue = AuthState & {
  login: (username: string, password: string, remember?: boolean) => Promise<void>;
  refresh: () => Promise<boolean>;
  logout: (all?: boolean) => Promise<void>;
  setRole: (role: Role | undefined) => void;
};

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

const STORAGE_KEY = 'auth.session';

function readStored(): AuthState {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY);
    if (!raw) return { isAuthenticated: false, accessToken: null, user: null, remember: false };
    const parsed = JSON.parse(raw);
    return {
      accessToken: parsed?.accessToken ?? null,
      user: parsed?.user ?? null,
      isAuthenticated: !!parsed?.accessToken,
      remember: true,
    };
  } catch {
    return { isAuthenticated: false, accessToken: null, user: null, remember: false };
  }
}

function writeStored(state: AuthState) {
  try {
    if (state.remember && state.accessToken) {
      sessionStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ accessToken: state.accessToken, user: state.user })
      );
    } else {
      sessionStorage.removeItem(STORAGE_KEY);
    }
  } catch {}
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [user, setUser] = useState<AuthUser | null>(null);
  const [remember, setRemember] = useState<boolean>(false);

  useEffect(() => {
    const stored = readStored();
    if (stored.isAuthenticated && stored.accessToken) {
      setAccessToken(stored.accessToken);
      setUser(stored.user ?? null);
      setRemember(true);
    }
  }, []);

  const isAuthenticated = !!accessToken;

  useEffect(() => {
    writeStored({ accessToken, user, isAuthenticated, remember });
  }, [accessToken, user, isAuthenticated, remember]);

  async function login(email: string, password: string, rememberOpt?: boolean) {
    const res = await postAuthLogin({ email, password });
    const token =
      res?.access_token ?? res?.token ?? res?.accessToken ?? res?.access ?? res?.jwt ?? null;
    if (!token) throw new Error('Token de acesso ausente na resposta');
  
    // tenta extrair papel da resposta ou do JWT
    const roleFromResponse: Role | undefined =
      (res?.role as Role) ??
      (Array.isArray(res?.roles) ? (String(res.roles[0]).replace(/^ROLE_/, '') as Role) : undefined);
  
    const roleFromToken = roleFromResponse ?? decodeRoleFromToken(token);
    const userId: string | undefined = res?.userId ?? res?.id ?? res?.user?.id;
  
    setAccessToken(token);
    setUser({ userId, role: roleFromToken });
    setRemember(!!rememberOpt);
  }

  async function refresh(): Promise<boolean> {
    const res = await postAuthRefresh();
    const token =
      res?.access_token ?? res?.token ?? res?.accessToken ?? res?.access ?? res?.jwt ?? null;
    if (!token) return false;
    const role: Role | undefined =
      (res?.role as Role) ??
      (Array.isArray(res?.roles) ? (String(res.roles[0]).replace(/^ROLE_/, '') as Role) : user?.role);
    setAccessToken(token);
    setUser((prev) => ({ userId: prev?.userId, role }));
    return true;
  }

  async function logout(all?: boolean) {
    try {
      if (all) await postAuthLogoutAll();
      else await postAuthLogout();
    } finally {
      setAccessToken(null);
      setUser(null);
      setRemember(false);
      sessionStorage.removeItem(STORAGE_KEY);
    }
  }

  function setRole(role: Role | undefined) {
    setUser((prev) => ({ userId: prev?.userId, role }));
  }

  const value = useMemo<AuthContextValue>(
    () => ({ accessToken, user, isAuthenticated, remember, login, refresh, logout, setRole }),
    [accessToken, user, isAuthenticated, remember]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth deve ser usado dentro de AuthProvider');
  return ctx;
}

function decodeRoleFromToken(token: string): Role | undefined {
  try {
    const [, payloadB64] = token.split('.');
    if (!payloadB64) return undefined;
    const jsonStr = atob(payloadB64.replace(/-/g, '+').replace(/_/g, '/'));
    const payload = JSON.parse(jsonStr);

    // tenta em claims comuns
    const raw =
      payload.role ??
      payload.roles ??
      payload.authorities ??
      payload.scope ??
      payload.scopes;

    if (!raw) return undefined;

    // normaliza possíveis formatos
    const toArr = (v: unknown) =>
      Array.isArray(v) ? v : typeof v === 'string' ? v.split(/\s+/) : [];
    const roles = toArr(raw).map((r) => String(r).replace(/^ROLE_/, '').toUpperCase());

    if (roles.includes('SUPER_ADMIN')) return 'SUPER_ADMIN';
    if (roles.includes('ADMIN')) return 'ADMIN';
    if (roles.includes('USER')) return 'USER';
    return undefined;
  } catch {
    return undefined;
  }
}