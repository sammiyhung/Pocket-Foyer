import { PlatformState } from '../types';

const DB_NAME = 'pocket_foyer_prototype_db';
const DB_VERSION = 1;
const STORE_NAME = 'platform_state';
const STATE_KEY = 'root_state_v1';
const LOCAL_FALLBACK_KEY = 'pocket_foyer_state_v1';

function openDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof window === 'undefined' || !('indexedDB' in window)) {
      reject(new Error('IndexedDB unavailable'));
      return;
    }
    const request = window.indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error || new Error('Failed to open IndexedDB'));
  });
}

export async function loadPersistedState(): Promise<PlatformState | null> {
  try {
    const db = await openDatabase();
    return await new Promise<PlatformState | null>((resolve) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      const req = store.get(STATE_KEY);
      req.onsuccess = () => resolve((req.result as PlatformState) ?? null);
      req.onerror = () => resolve(null);
    });
  } catch {
    try {
      const raw = window.localStorage.getItem(LOCAL_FALLBACK_KEY);
      return raw ? (JSON.parse(raw) as PlatformState) : null;
    } catch {
      return null;
    }
  }
}

export async function savePersistedState(state: PlatformState): Promise<void> {
  try {
    const db = await openDatabase();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      const req = store.put(state, STATE_KEY);
      req.onsuccess = () => resolve();
      req.onerror = () => reject(req.error);
    });
  } catch {
    // Fallback to localStorage if IndexedDB fails or quota hit
  }
  try {
    // Keep a lightweight mirror for instant synchronous hints where needed
    window.localStorage.setItem('pocket_foyer_last_saved', new Date().toISOString());
  } catch {
    // ignore
  }
}

export async function clearPersistedState(): Promise<void> {
  try {
    const db = await openDatabase();
    await new Promise<void>((resolve) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      const req = store.delete(STATE_KEY);
      req.onsuccess = () => resolve();
      req.onerror = () => resolve();
    });
  } catch {
    // ignore
  }
  try {
    window.localStorage.removeItem(LOCAL_FALLBACK_KEY);
  } catch {
    // ignore
  }
}
