import { createStore } from './store';

export const settingsStore = createStore('nyl:settings:v1', {
  music: true,
  effects: true,
  volume: 0.6,
  reducedMotion: null, // null follows the device setting
});

const query = typeof window.matchMedia === 'function' ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;

export function prefersReducedMotion() {
  const { reducedMotion } = settingsStore.get();
  return reducedMotion ?? Boolean(query?.matches);
}

function applyMotion() {
  document.documentElement.dataset.motion = prefersReducedMotion() ? 'reduced' : 'full';
}

applyMotion();
settingsStore.subscribe(applyMotion);
query?.addEventListener?.('change', applyMotion);
