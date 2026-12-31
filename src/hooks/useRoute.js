import { useSyncExternalStore } from 'react';

/**
 * Hash routing: no server rules needed, and the browser's back button works.
 * "#for-ana" is a letter for one person. "#letter=..." is a copied letter (see lib/letters.js).
 */
const subscribe = (listener) => {
  window.addEventListener('hashchange', listener);
  return () => window.removeEventListener('hashchange', listener);
};

const read = () => window.location.hash;

export function useRoute() {
  const hash = useSyncExternalStore(subscribe, read);
  const raw = hash.replace(/^#/, '');
  const split = raw.indexOf('=');
  return split === -1 ? { page: raw || 'home', data: null } : { page: raw.slice(0, split), data: raw.slice(split + 1) };
}

export function go(page) {
  window.location.hash = page === 'home' ? '' : page;
}
