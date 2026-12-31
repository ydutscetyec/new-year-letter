import { createStore } from './store';
import { MAIN_LETTER, findPersonalLetter, personalLetterById } from './letterFiles';

export const LIMITS = { name: 40, message: 3000, note: 160 };

const BLANK = { to: '', from: '', message: '', note: '', seal: 'red' };

/** Lasts for one visit only, so the link always starts by asking for a name. */
export const visitorStore = createStore(null, { name: '', asked: false });

/** Shows the name question again, with the old answer filled in. */
export const askAgain = () => visitorStore.set({ asked: false });

/** Trims a typed name, and gives "maria clara" its capitals. */
export function tidyName(name) {
  const clean = name.trim().replace(/\s+/g, ' ').slice(0, LIMITS.name);
  return clean === clean.toLowerCase() ? clean.replace(/(^|[\s-])(\p{L})/gu, (_, gap, letter) => gap + letter.toUpperCase()) : clean;
}

const asPersonal = (letter) => ({ ...BLANK, ...letter, origin: 'personal' });

/** The letter behind a direct link such as #for-ana, or null. */
export function letterForLink(id) {
  const letter = personalLetterById(id);
  return letter && asPersonal(letter);
}

/** The letter every visitor gets, addressed to them, or the one written for them alone. */
export function houseLetterFor(name) {
  const personal = findPersonalLetter(name);
  return personal ? asPersonal(personal) : { ...BLANK, ...MAIN_LETTER, to: name, origin: 'house' };
}

/** Splits a letter into the pieces that are shown, printed and drawn. */
export function letterParts(letter) {
  const paragraphs = letter.message.trim().split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean);
  const [first, ...rest] = paragraphs;
  const hasTitle = Boolean(first) && first.length <= 44 && rest.length > 0;
  return {
    greeting: `Dear ${letter.to.trim() || 'you'},`,
    title: hasTitle ? first : null,
    body: hasTitle ? rest : paragraphs,
    note: letter.note.trim(),
    signature: letter.from.trim(),
  };
}

const toBase64Url = (text) => {
  let binary = '';
  new TextEncoder().encode(text).forEach((byte) => { binary += String.fromCharCode(byte); });
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
};
const fromBase64Url = (text) => {
  const binary = atob(text.replace(/-/g, '+').replace(/_/g, '/'));
  return new TextDecoder().decode(Uint8Array.from(binary, (char) => char.charCodeAt(0)));
};

/**
 * The whole letter travels inside the link, after the "#", so it is never sent to a
 * server, and later edits cannot change a letter that was already sent.
 */
export function letterLink(letter) {
  const site = `${window.location.origin}${window.location.pathname}`;
  if (letter.origin === 'personal') return `${site}#for-${letter.id}`;
  const data = { t: letter.to, f: letter.from, m: letter.message, n: letter.note, g: letter.seal === 'gold' ? 1 : 0, i: letter.initial || '', c: letter.theme || '' };
  return `${site}#letter=${toBase64Url(JSON.stringify(data))}`;
}

/** Reads a shared letter. Returns null if the link was cut off or altered. */
export function readLetterLink(encoded) {
  try {
    const data = JSON.parse(fromBase64Url(decodeURIComponent(encoded)));
    const text = (value, max) => (typeof value === 'string' ? value.slice(0, max) : '');
    const message = text(data.m, LIMITS.message);
    if (!message) return null;
    return { ...BLANK, to: text(data.t, LIMITS.name), from: text(data.f, LIMITS.name), note: text(data.n, LIMITS.note), message, seal: data.g ? 'gold' : 'red', initial: text(data.i, 2), theme: text(data.c, 20), origin: 'shared' };
  } catch {
    return null;
  }
}
