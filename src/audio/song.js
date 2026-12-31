/**
 * Auld Lang Syne, a traditional melody in the public domain, written out for the
 * built-in music box. Melody: "note:beats". Chords: "root name:beats". R is a rest.
 */
export const SONG = {
  bpm: 96,
  melody: 'C4:1 F4:1.5 F4:.5 F4:1 A4:1 G4:1.5 F4:.5 G4:1 A4:1 F4:1.5 F4:.5 A4:1 C5:1 D5:3 D5:1 C5:1.5 A4:.5 A4:1 F4:1 G4:1.5 F4:.5 G4:1 A4:1 F4:1.5 D4:.5 D4:1 C4:1 F4:3 D5:1 C5:1.5 A4:.5 A4:1 F4:1 G4:1.5 F4:.5 G4:1 D5:1 C5:1.5 A4:.5 A4:1 C5:1 D5:3 F5:1 C5:1.5 A4:.5 A4:1 F4:1 G4:1.5 F4:.5 G4:1 A4:1 F4:1.5 D4:.5 D4:1 C4:1 F4:3 R:4',
  chords: 'R:1 F:4 C:4 F:4 A#:4 F:4 C:4 A#:2 C:2 F:4 F:4 C:4 F:4 A#:4 F:4 C:4 A#:2 C:2 F:3 R:4',
};

const SEMITONES = { C: 0, 'C#': 1, D: 2, 'D#': 3, E: 4, F: 5, 'F#': 6, G: 7, 'G#': 8, A: 9, 'A#': 10, B: 11 };

export function frequency(note) {
  const [, name, octave] = note.match(/^([A-G]#?)(\d)$/);
  return 440 * 2 ** ((SEMITONES[name] + (Number(octave) - 4) * 12 - 9) / 12);
}

/** Turns the song into timed notes: { at, length, freq, part }. Times are in seconds. */
export function arrange({ bpm, melody, chords }) {
  const beat = 60 / bpm;
  const notes = [];
  let at = 0;
  melody.split(' ').forEach((token) => {
    const [note, beats] = token.split(':');
    if (note !== 'R') notes.push({ at, length: beats * beat, freq: frequency(note), part: 'melody' });
    at += beats * beat;
  });
  const length = at;
  at = 0;
  chords.split(' ').forEach((token) => {
    const [root, beats] = token.split(':');
    if (root !== 'R') {
      const third = ['D', 'E', 'A'].includes(root) ? 3 : 4;
      const base = frequency(`${root}3`);
      [0, third, 7].forEach((semi, i) => {
        const offset = (i * beats * beat) / 3;
        notes.push({ at: at + offset, length: beats * beat, freq: base * 2 ** (semi / 12), part: 'harmony' });
      });
    }
    at += beats * beat;
  });
  return { notes: notes.sort((a, b) => a.at - b.at), length };
}
