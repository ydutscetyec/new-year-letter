import { C } from '../illustrations/palette';

/** Colors for the envelope, the letter on screen, and the printed card. */
const LETTER_THEMES = {
  midnight: {
    paper: '#fff9ee', border: C.navy, ribbon: C.navy, ribbonDark: C.navyDark, trim: C.gold, title: '#8a5a0c', note: C.redDark,
    bow: { color: C.gold, dark: C.goldDark, light: C.goldLight },
    envelope: { back: '#e3cba2', side: '#fff1d8', front: '#ffe9c6', fold: '#dfc596', lining: C.navy, flap: '#26356f' },
  },
  pink: {
    paper: '#fbd3de', border: '#c9446a', ribbon: '#d9577c', ribbonDark: '#b03a5e', trim: '#fff0f3', title: '#a32650',
    note: '#a32650', bow: { color: '#d9577c', dark: '#a93658', light: '#f3a3b8' },
    envelope: { back: '#d97f9a', side: '#f7b5c6', front: '#f3a1b7', fold: '#d97f9a', lining: '#b8405f', flap: '#a93658' },
  },
};

export const themeOf = (letter) => LETTER_THEMES[letter.theme] ?? LETTER_THEMES.midnight;
