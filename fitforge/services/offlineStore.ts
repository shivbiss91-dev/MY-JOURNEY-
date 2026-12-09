import AsyncStorage from '@react-native-async-storage/async-storage';
import type { AuthSessionUser, SyncQueueItem } from '@/types/fitforge';

const KEYS = {
  STATE: 'my_journey_os_state_v2',
  AUTH: 'my_journey_os_auth_v1',
  SYNC_QUEUE: 'my_journey_os_sync_queue_v1',
  SYNC_SEQ: 'my_journey_os_sync_seq_v1',
} as const;

export interface StoredAuthSession {
  accessToken: string;
  refreshToken: string;
  user: AuthSessionUser;
}

export async function loadPersistedState<T>(): Promise<Partial<T> | null> {
  try {
    const raw = await AsyncStorage.getItem(KEYS.STATE);
    return raw ? (JSON.parse(raw) as Partial<T>) : null;
  } catch {
    return null;
  }
}

export async function savePersistedState<T>(state: T): Promise<void> {
  try {
    await AsyncStorage.setItem(KEYS.STATE, JSON.stringify(state));
  } catch {
    // Non-fatal on quota-restricted storage
  }
}

export async function loadAuthSession(): Promise<StoredAuthSession | null> {
  try {
    const raw = await AsyncStorage.getItem(KEYS.AUTH);
    return raw ? (JSON.parse(raw) as StoredAuthSession) : null;
  } catch {
    return null;
  }
}

export async function saveAuthSession(session: StoredAuthSession | null): Promise<void> {
  try {
    if (!session) {
      await AsyncStorage.removeItem(KEYS.AUTH);
    } else {
      await AsyncStorage.setItem(KEYS.AUTH, JSON.stringify(session));
    }
  } catch {
    // Ignore
  }
}

export async function loadSyncQueue(): Promise<SyncQueueItem[]> {
  try {
    const raw = await AsyncStorage.getItem(KEYS.SYNC_QUEUE);
    return raw ? (JSON.parse(raw) as SyncQueueItem[]) : [];
  } catch {
    return [];
  }
}

export async function saveSyncQueue(queue: SyncQueueItem[]): Promise<void> {
  try {
    await AsyncStorage.setItem(KEYS.SYNC_QUEUE, JSON.stringify(queue));
  } catch {
    // Ignore
  }
}

export async function loadSyncSeq(): Promise<number> {
  try {
    const raw = await AsyncStorage.getItem(KEYS.SYNC_SEQ);
    return raw ? Number(raw) || 0 : 0;
  } catch {
    return 0;
  }
}

export async function saveSyncSeq(seq: number): Promise<void> {
  try {
    await AsyncStorage.setItem(KEYS.SYNC_SEQ, String(seq));
  } catch {
    // Ignore
  }
}

export async function clearOfflineStorage(): Promise<void> {
  try {
    await AsyncStorage.multiRemove([KEYS.STATE, KEYS.SYNC_QUEUE, KEYS.SYNC_SEQ]);
  } catch {
    // Ignore
  }
}
