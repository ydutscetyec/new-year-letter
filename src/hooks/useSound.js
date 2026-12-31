import { useSyncExternalStore } from 'react';
import { musicStore, startMusic, toggleMusic } from '../audio/engine';

export function useSound() {
  const music = useSyncExternalStore(musicStore.subscribe, musicStore.get);
  return { ...music, startMusic, toggleMusic };
}
