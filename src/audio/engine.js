import { SONG, arrange } from './song';
import { settingsStore } from '../lib/settings';

/**
 * All sound is generated with the Web Audio API, so there are no audio files to
 * download or license. Browsers only allow sound after a tap, so nothing starts
 * until `startMusic` is called from a click.
 */
let ctx = null;
let master = null;
let musicBus = null;
let effectsBus = null;
let timer = null;
let queue = null; // { notes, length, startedAt, next }
const listeners = new Set();
let snapshot = { playing: false };

function publish(patch) {
  snapshot = { ...snapshot, ...patch };
  listeners.forEach((listener) => listener());
}

export const musicStore = {
  get: () => snapshot,
  subscribe(listener) {
    listeners.add(listener);
    return () => listeners.delete(listener);
  },
};

// Browsers refuse audio before the first tap or key press, so nothing is created until then.
let touched = false;
const markTouched = () => { touched = true; };
['pointerdown', 'keydown', 'click'].forEach((type) => window.addEventListener(type, markTouched, { capture: true, once: true }));

function ensureContext() {
  if (ctx) return ctx;
  if (!touched) return null;
  const AudioContextClass = window.AudioContext || window.webkitAudioContext;
  if (!AudioContextClass) return null;
  ctx = new AudioContextClass();
  master = ctx.createGain();
  master.gain.value = settingsStore.get().volume;
  master.connect(ctx.destination);
  musicBus = ctx.createGain();
  musicBus.gain.value = 0.5;
  effectsBus = ctx.createGain();
  effectsBus.gain.value = 0.9;
  effectsBus.connect(master);
  musicBus.connect(master);

  // A soft echo gives the music box some room.
  const delay = ctx.createDelay(1);
  delay.delayTime.value = 0.27;
  const feedback = ctx.createGain();
  feedback.gain.value = 0.28;
  const wet = ctx.createGain();
  wet.gain.value = 0.3;
  musicBus.connect(delay);
  delay.connect(feedback).connect(delay);
  delay.connect(wet).connect(master);
  return ctx;
}

function pluck({ freq, at, length = 0.6, gain = 0.2, type = 'sine', bus = musicBus, overtone = 0.25 }) {
  const amp = ctx.createGain();
  const end = at + Math.max(length, 0.18) + 0.9;
  amp.gain.setValueAtTime(0.0001, at);
  amp.gain.exponentialRampToValueAtTime(gain, at + 0.008);
  amp.gain.exponentialRampToValueAtTime(0.0001, end);
  amp.connect(bus);
  [[1, 1], [3.01, overtone]].forEach(([ratio, level]) => {
    if (!level) return;
    const osc = ctx.createOscillator();
    const mix = ctx.createGain();
    osc.type = type;
    osc.frequency.value = freq * ratio;
    mix.gain.value = level;
    osc.connect(mix).connect(amp);
    osc.start(at);
    osc.stop(end);
  });
}

function begin(delaySeconds = 0.15) {
  queue = { ...arrange(SONG), startedAt: ctx.currentTime + delaySeconds, next: 0 };
}

function schedule() {
  if (!queue || ctx.state !== 'running') return;
  const horizon = ctx.currentTime + 1.4;
  while (queue.next < queue.notes.length) {
    const note = queue.notes[queue.next];
    const at = queue.startedAt + note.at;
    if (at > horizon) return;
    if (at > ctx.currentTime - 0.05) {
      const melody = note.part === 'melody';
      pluck({ freq: note.freq * 2, at: Math.max(at, ctx.currentTime), length: note.length, gain: melody ? 0.2 : 0.06, overtone: melody ? 0.22 : 0 });
    }
    queue.next += 1;
  }
  if (ctx.currentTime > queue.startedAt + queue.length) begin(0.8);
}

export function startMusic() {
  if (!settingsStore.get().music || !ensureContext()) return;
  ctx.resume().catch(() => {});
  if (!queue) begin();
  musicBus.gain.cancelScheduledValues(ctx.currentTime);
  musicBus.gain.setTargetAtTime(0.5, ctx.currentTime, 0.1);
  if (!timer) timer = window.setInterval(schedule, 350);
  schedule();
  publish({ playing: true });
}

export function stopMusic() {
  window.clearInterval(timer);
  timer = null;
  queue = null;
  if (ctx) musicBus.gain.setTargetAtTime(0, ctx.currentTime, 0.08);
  publish({ playing: false });
}

export function toggleMusic() {
  if (snapshot.playing) {
    settingsStore.set({ music: false });
    stopMusic();
  } else {
    settingsStore.set({ music: true });
    startMusic();
  }
}

settingsStore.subscribe(() => {
  if (master) master.gain.setTargetAtTime(settingsStore.get().volume, ctx.currentTime, 0.05);
});

document.addEventListener('visibilitychange', () => {
  if (!ctx) return;
  if (document.hidden) ctx.suspend().catch(() => {});
  else ctx.resume().catch(() => {});
});

function noise({ at, length, gain, from, to, q = 1 }) {
  const frames = Math.max(1, Math.floor(ctx.sampleRate * length));
  const buffer = ctx.createBuffer(1, frames, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < frames; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / frames);
  const source = ctx.createBufferSource();
  source.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.Q.value = q;
  filter.frequency.setValueAtTime(from, at);
  filter.frequency.exponentialRampToValueAtTime(to, at + length);
  const amp = ctx.createGain();
  amp.gain.value = gain;
  source.connect(filter).connect(amp).connect(effectsBus);
  source.start(at);
}

const EFFECTS = {
  crack: (t) => { noise({ at: t, length: 0.08, gain: 1.3, from: 3200, to: 900, q: 2 }); noise({ at: t + 0.09, length: 0.1, gain: 0.9, from: 2200, to: 500, q: 2 }); },
  paper: (t) => noise({ at: t, length: 0.45, gain: 0.4, from: 2200, to: 5200, q: 0.7 }),
  boom: (t) => [0, 0.32, 0.7].forEach((d) => { noise({ at: t + d, length: 0.5, gain: 1.4, from: 220, to: 60, q: 0.8 }); noise({ at: t + d + 0.12, length: 0.5, gain: 0.25, from: 3000, to: 6000, q: 0.6 }); }),
};

export function playSound(name) {
  if (!settingsStore.get().effects || !ensureContext()) return;
  if (ctx.state === 'suspended') ctx.resume().catch(() => {});
  EFFECTS[name]?.(ctx.currentTime + 0.01);
}
