import { Bow, Burst, WaxSeal } from '../illustrations/objects';
import { rasterize } from './images';
import { themeOf } from '../data/letterThemes';
import { letterParts } from './letters';

/** A5 at 150 dots per inch: sharp when printed, light enough for a phone. */
const W = 1240;
const H = 1754;
const SERIF = '"Playfair Display Variable", Georgia, serif';
const HAND = '"Caveat Variable", cursive';

function wrap(ctx, text, maxWidth) {
  const lines = [];
  text.split('\n').forEach((row) => {
    let line = '';
    row.split(/\s+/).forEach((word) => {
      let rest = word;
      // Break a single word that is wider than the page.
      while (ctx.measureText(rest).width > maxWidth) {
        let cut = rest.length - 1;
        while (cut > 1 && ctx.measureText(rest.slice(0, cut)).width > maxWidth) cut -= 1;
        if (line) { lines.push(line); line = ''; }
        lines.push(rest.slice(0, cut));
        rest = rest.slice(cut);
      }
      const next = line ? `${line} ${rest}` : rest;
      if (ctx.measureText(next).width > maxWidth && line) { lines.push(line); line = rest; } else line = next;
    });
    lines.push(line);
  });
  return lines;
}

function layout(ctx, parts, size, maxWidth, theme) {
  const blocks = [];
  const add = (text, font, lineHeight, after, color) => {
    ctx.font = font;
    blocks.push({ lines: wrap(ctx, text, maxWidth), font, lineHeight, after, color });
  };
  add(parts.greeting, `600 ${size * 1.12}px ${SERIF}`, size * 1.5, size * 0.55, '#1d2547');
  if (parts.title) add(parts.title, `800 ${size * 1.75}px ${SERIF}`, size * 2, size * 0.5, theme.title);
  parts.body.forEach((p) => add(p, `450 ${size}px ${SERIF}`, size * 1.6, size * 0.75, '#1d2547'));
  if (parts.note) add(parts.note, `600 ${size * 1.5}px ${HAND}`, size * 1.6, size * 0.4, theme.note);
  if (parts.signature) add(parts.signature, `700 ${size * 2.1}px ${HAND}`, size * 2.2, 0, '#1f2c5f');
  return { blocks, height: blocks.reduce((sum, b) => sum + b.lines.length * b.lineHeight + b.after, 0) };
}

export async function renderCard(letter) {
  const theme = themeOf(letter);
  await Promise.all([
    document.fonts.load(`450 30px ${SERIF}`), document.fonts.load(`800 30px ${SERIF}`), document.fonts.load(`700 30px ${HAND}`),
  ]).catch(() => {});
  const [burst, bow, seal] = await Promise.all([
    rasterize(Burst, { width: 160, scale: 1.5, props: { tip: theme.border } }),
    rasterize(Bow, { width: 210, scale: 1.5, props: theme.bow }),
    rasterize(WaxSeal, { width: 170, scale: 1.5, props: { gold: letter.seal === 'gold', initial: letter.initial } }),
  ]);

  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = theme.paper;
  ctx.fillRect(0, 0, W, H);
  // Paper fibres
  for (let i = 0; i < 2600; i += 1) {
    ctx.fillStyle = i % 2 ? 'rgba(191,149,69,0.055)' : 'rgba(255,255,255,0.4)';
    ctx.fillRect(Math.random() * W, Math.random() * H, 1 + Math.random() * 16, 1.4);
  }

  // Borders
  ctx.strokeStyle = theme.border; ctx.lineWidth = 9; ctx.strokeRect(44, 44, W - 88, H - 88);
  ctx.strokeStyle = '#e5c47a'; ctx.lineWidth = 4; ctx.strokeRect(64, 64, W - 128, H - 128);

  // Ribbon and bow
  ctx.fillStyle = theme.ribbon; ctx.fillRect(0, 128, W, 38);
  ctx.fillStyle = theme.ribbonDark; ctx.fillRect(0, 128, W, 4); ctx.fillRect(0, 162, W, 4);
  ctx.fillStyle = theme.trim; ctx.fillRect(0, 137, W, 3); ctx.fillRect(0, 154, W, 3);
  ctx.drawImage(bow, W / 2 - 105, 62, 210, 210);

  const corner = (x, y, angle) => { ctx.save(); ctx.translate(x, y); ctx.rotate(angle); ctx.drawImage(burst, -62, -62, 124, 124); ctx.restore(); };
  corner(150, H - 150, 0);
  corner(W - 150, H - 150, 0);

  const top = 285;

  // The largest type size that fits the page
  const maxWidth = W - 330;
  const room = H - top - 300;
  const parts = letterParts(letter);
  let size = 46;
  let page = layout(ctx, parts, size, maxWidth, theme);
  while (page.height > room && size > 19) { size -= 1; page = layout(ctx, parts, size, maxWidth, theme); }

  let y = top + Math.max(0, (room - page.height) / 2.4);
  ctx.textBaseline = 'alphabetic';
  page.blocks.forEach((block) => {
    ctx.font = block.font;
    ctx.fillStyle = block.color;
    block.lines.forEach((line) => { y += block.lineHeight; ctx.fillText(line, 165, y - block.lineHeight * 0.28); });
    y += block.after;
  });

  ctx.drawImage(seal, W / 2 - 75, H - 250, 150, 150);
  return canvas;
}

export const canvasToBlob = (canvas) => new Promise((resolve, reject) => {
  canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error('The card could not be drawn.'))), 'image/jpeg', 0.92);
});
