import { useSyncExternalStore } from 'react';

/** localStorage can throw (private mode, full disk, blocked cookies), so every access is guarded. */
export function readStorage(key, fallback) {
  try {
    const raw = window.localStorage.getItem(key);
    return raw === null ? fallback : JSON.parse(raw);
  } catch {
    return fallback;
  }
}

export function writeStorage(key, value) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

/**
 * A tiny store. Components subscribe through `useStore`. It is saved under `key`;
 * with a null key it is forgotten when the page closes or reloads.
 */
export function createStore(key, initial) {
  const save = () => { if (key) writeStorage(key, state); };
  const saved = key ? readStorage(key, null) : null;
  let state = saved && typeof saved === 'object' ? { ...initial, ...saved } : { ...initial };
  const listeners = new Set();

  // Two open tabs share one save, so take in what the other tab wrote.
  window.addEventListener('storage', (event) => {
    if (!key || event.key !== key || !event.newValue) return;
    state = { ...initial, ...readStorage(key, {}) };
    listeners.forEach((listener) => listener());
  });

  const store = {
    get: () => state,
    set(update) {
      const patch = typeof update === 'function' ? update(state) : update;
      if (!patch || patch === state) return;
      state = { ...state, ...patch };
      save();
      listeners.forEach((listener) => listener());
    },
    reset() {
      state = { ...initial };
      save();
      listeners.forEach((listener) => listener());
    },
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
  };
  return store;
}

export function useStore(store) {
  return useSyncExternalStore(store.subscribe, store.get);
}
