/**
 * Reads the text files in /letters, which are bundled when the site is built.
 * The format is described in letters/README.md.
 */
const KEYS = { to: 'to', from: 'from', handwritten: 'note', color: 'theme', seal: 'seal', initial: 'initial', 'opens for': 'opensFor' };

const clean = (raw) => raw.replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n').trim();

/** Settings lines first (if there are any), then an empty line, then the letter itself. */
function parseLetter(raw) {
  const lines = clean(raw).split('\n');
  const letter = {};
  let i = 0;
  for (; i < lines.length; i += 1) {
    const match = lines[i].match(/^([A-Za-z ]+?)\s*:\s*(.*)$/);
    const key = match && KEYS[match[1].toLowerCase()];
    if (!key) break;
    letter[key] = match[2].trim();
  }
  letter.message = lines.slice(i).join('\n').trim();
  if (letter.theme) letter.theme = letter.theme.toLowerCase();
  if (letter.seal) letter.seal = letter.seal.toLowerCase() === 'gold' ? 'gold' : 'red';
  if (letter.initial) letter.initial = [...letter.initial].slice(0, 2).join('').toUpperCase();
  return letter;
}

const nameOf = (path) => path.split('/').pop().replace(/\.txt$/, '').toLowerCase();
const byName = (files, parse) => Object.fromEntries(Object.entries(files).map(([path, raw]) => [nameOf(path), parse(raw)]));

// Vite needs these options written out in each call.
const main = byName(import.meta.glob('/letters/*.txt', { query: '?raw', import: 'default', eager: true }), parseLetter);

export const MAIN_LETTER = main['main-letter'] ?? { message: 'Happy New Year!' };

const words = (name) => name.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().split(/[^\p{L}]+/u).filter(Boolean);

const PERSONAL = Object.entries(byName(import.meta.glob('/letters/personal/*.txt', { query: '?raw', import: 'default', eager: true }), parseLetter))
  .map(([id, letter]) => ({ ...letter, id, to: letter.to || id, opensFor: (letter.opensFor || letter.to || id).split(',').map(words).filter((group) => group.length) }));

/** The personal letter that opens for a typed name, or null. */
export function findPersonalLetter(name) {
  const typed = words(name || '');
  return PERSONAL.find((letter) => letter.opensFor.some((group) => group.every((word) => typed.includes(word)))) ?? null;
}

export const personalLetterById = (id) => PERSONAL.find((letter) => letter.id === id) ?? null;
