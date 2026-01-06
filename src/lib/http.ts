import { useAuth } from '../contexts/AuthContext';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080';

function joinUrl(base: string, path: string): string {
  const b = base.replace(/\/+$/, '');
  const p = path.replace(/^\/+/, '');
  return `${b}/${p}`;
}

export async function httpJson<T>(
  path: string,
  init: RequestInit & { timeoutMs?: number; protected?: boolean } = {}
) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), init.timeoutMs ?? 10000);

  const headers = new Headers(init.headers || {});
  const url = joinUrl(API_URL, path);

  const token = (window as any).__AUTH_TOKEN__ as string | undefined;
  if (init.protected && token) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  try {
    const res = await fetch(url, { ...init, headers, signal: controller.signal, credentials: init.credentials ?? 'include' });

    if (res.status === 401 && init.protected) {
      const ok = await tryRefreshToken();
      if (ok) {
        const retryHeaders = new Headers(init.headers || {});
        const newToken = (window as any).__AUTH_TOKEN__ as string | undefined;
        if (newToken) retryHeaders.set('Authorization', `Bearer ${newToken}`);
        const retry = await fetch(url, { ...init, headers: retryHeaders, signal: controller.signal });
        const text = await retry.text().catch(() => '');
        if (!retry.ok) throw new Error(text || `HTTP ${retry.status}`);
        try {
          return JSON.parse(text || '{}') as T;
        } catch {
          return (text as unknown) as T;
        }
      }
      throw new Error('401 Unauthorized');
    }

    if (res.status === 403) {
      const text = await res.text().catch(() => '');
      throw new Error(text || '403 Forbidden');
    }

    const text = await res.text().catch(() => '');
    if (!res.ok) throw new Error(text || `HTTP ${res.status}`);

    try {
      return JSON.parse(text || '{}') as T;
    } catch {
      return (text as unknown) as T;
    }
  } finally {
    clearTimeout(timer);
  }
}

async function tryRefreshToken(): Promise<boolean> {
  try {
    const res = await fetch(joinUrl(API_URL, '/api/auth/refresh'), {
      method: 'POST',
      headers: { Accept: 'application/json' },
      credentials: 'include',
    });
    const txt = await res.text().catch(() => '');
    if (!res.ok) return false;
    const json = JSON.parse(txt || '{}');
    const token =
      json?.access_token ?? json?.token ?? json?.accessToken ?? json?.access ?? json?.jwt ?? null;
    if (!token) return false;
    (window as any).__AUTH_TOKEN__ = token;
    return true;
  } catch {
    return false;
  }
}