import { useStore } from '../lib/store';
import { prefersReducedMotion, settingsStore } from '../lib/settings';

export function useSettings() {
  return [useStore(settingsStore), settingsStore.set];
}

export function useReducedMotionSetting() {
  useStore(settingsStore);
  return prefersReducedMotion();
}
