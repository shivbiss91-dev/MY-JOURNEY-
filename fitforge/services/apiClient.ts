import { Platform } from 'react-native';
import type { SyncQueueItem } from '@/types/fitforge';
import {
  loadAuthSession,
  saveAuthSession,
  type StoredAuthSession,
} from './offlineStore';

export function getEcosystemApiUrl(): string {
  const custom = process.env.EXPO_PUBLIC_API_URL;
  if (custom) return custom.replace(/\/$/, '');
  if (Platform.OS === 'android') {
    return 'http://10.0.2.2:8000/api';
  }
  return 'http://127.0.0.1:8000/api';
}

async function fetchWithAuth(
  path: string,
  options: RequestInit = {},
  retryOn401 = true
): Promise<Response> {
  const session = await loadAuthSession();
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...((options.headers as Record<string, string>) || {}),
  };
  if (session?.accessToken) {
    headers.Authorization = `Bearer ${session.accessToken}`;
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 12000);
  try {
    const res = await fetch(`${getEcosystemApiUrl()}${path}`, {
      ...options,
      headers,
      signal: controller.signal,
    });
    clearTimeout(timer);

    if (res.status === 401 && retryOn401 && session?.refreshToken) {
      const refreshed = await refreshAuthTokens(session);
      if (refreshed) {
        return fetchWithAuth(path, options, false);
      }
    }
    return res;
  } catch (err) {
    clearTimeout(timer);
    throw err;
  }
}

async function refreshAuthTokens(session: StoredAuthSession): Promise<boolean> {
  try {
    const res = await fetch(`${getEcosystemApiUrl()}/v1/auth/refresh`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refresh_token: session.refreshToken }),
    });
    if (!res.ok) {
      await saveAuthSession(null);
      return false;
    }
    const data = await res.json();
    await saveAuthSession({
      accessToken: data.access_token,
      refreshToken: data.refresh_token,
      user: data.user,
    });
    return true;
  } catch {
    return false;
  }
}

export async function registerUserApi(params: {
  email: string;
  password: string;
  full_name: string;
  primary_career: string;
}): Promise<{ ok: boolean; session?: StoredAuthSession; error?: string }> {
  try {
    const res = await fetch(`${getEcosystemApiUrl()}/v1/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(params),
    });
    const data = await res.json();
    if (!res.ok) {
      return { ok: false, error: data.detail || 'Registration failed' };
    }
    const session: StoredAuthSession = {
      accessToken: data.access_token,
      refreshToken: data.refresh_token,
      user: data.user,
    };
    await saveAuthSession(session);
    return { ok: true, session };
  } catch {
    return { ok: false, error: 'Backend server unreachable on port 8000' };
  }
}

export async function loginUserApi(params: {
  email: string;
  password: string;
}): Promise<{ ok: boolean; session?: StoredAuthSession; error?: string }> {
  try {
    const res = await fetch(`${getEcosystemApiUrl()}/v1/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(params),
    });
    const data = await res.json();
    if (!res.ok) {
      return { ok: false, error: data.detail || 'Invalid credentials' };
    }
    const session: StoredAuthSession = {
      accessToken: data.access_token,
      refreshToken: data.refresh_token,
      user: data.user,
    };
    await saveAuthSession(session);
    return { ok: true, session };
  } catch {
    return { ok: false, error: 'Backend server unreachable on port 8000' };
  }
}

export async function logoutUserApi(): Promise<void> {
  const session = await loadAuthSession();
  if (session?.refreshToken) {
    try {
      await fetchWithAuth('/v1/auth/logout', {
        method: 'POST',
        body: JSON.stringify({ refresh_token: session.refreshToken }),
      });
    } catch {
      // Clear local session regardless
    }
  }
  await saveAuthSession(null);
}

export async function pushSyncOperationsApi(
  operations: SyncQueueItem[]
): Promise<{ applied: string[]; skipped: string[]; latest_seq: number } | null> {
  if (!operations.length) return { applied: [], skipped: [], latest_seq: 0 };
  try {
    const res = await fetchWithAuth('/v1/sync/push', {
      method: 'POST',
      body: JSON.stringify({ operations }),
    });
    if (!res.ok) return null;
    const data = await res.json();
    return {
      applied: data.applied_operation_ids ?? [],
      skipped: data.skipped_duplicate_ids ?? [],
      latest_seq: data.latest_seq ?? 0,
    };
  } catch {
    return null;
  }
}

export async function sendOrchestratedChatApi(params: {
  message: string;
  agent_type: string;
  preferred_provider?: string | null;
}) {
  try {
    const session = await loadAuthSession();
    if (!session?.accessToken) return null;
    const res = await fetchWithAuth('/v1/ai/chat', {
      method: 'POST',
      body: JSON.stringify(params),
    });
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  }
}

export async function decideAiActionApi(
  actionId: string,
  decision: 'approve' | 'reject'
): Promise<{ status: string; result_summary?: string } | null> {
  try {
    const res = await fetchWithAuth(`/v1/actions/${actionId}/${decision}`, {
      method: 'POST',
      body: JSON.stringify({ note: `${decision}d via MY JOURNEY client` }),
    });
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  }
}
