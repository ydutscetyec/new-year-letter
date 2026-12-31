import { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { Art, Bow, Burst, WaxSeal } from '../../illustrations/objects';
import { themeOf } from '../../data/letterThemes';
import { letterParts } from '../../lib/letters';
import { prefersReducedMotion } from '../../lib/settings';

/** Paper fibres as a tiny inline image, so nothing heavy is repainted while scrolling. */
const PAPER = `url("data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="160" height="160"><g stroke="#bf9545" stroke-opacity=".13" stroke-linecap="round"><path d="M12 20l9 2M70 8l12 1M130 30l7-3M40 60l10-1M96 52l8 3M150 78l6 1M20 104l11 2M78 92l7-2M118 112l12 1M52 134l8 2M140 146l9-2M8 150l6 1M100 142l6 2"/></g></svg>')}")`;

/** Shows the first `shown` characters and keeps room for the rest, so lines never jump. */
function Written({ text, start, shown }) {
  const visible = Math.max(0, Math.min(text.length, shown - start));
  if (visible >= text.length) return text;
  return <>{text.slice(0, visible)}<span className="opacity-0">{text.slice(visible)}</span></>;
}

export default function LetterPaper({ letter, writing = true, onWritten }) {
  const theme = themeOf(letter);
  const parts = useMemo(() => letterParts(letter), [letter]);
  const pieces = useMemo(() => {
    let start = 0;
    const place = (text) => { const piece = { text, start }; start += text.length + 6; return piece; };
    const greeting = place(parts.greeting);
    const title = parts.title && place(parts.title);
    const body = parts.body.map(place);
    const note = parts.note && place(parts.note);
    const signature = parts.signature && place(parts.signature);
    return { greeting, title, body, note, signature, total: start };
  }, [parts]);

  const [shown, setShown] = useState(() => (writing && !prefersReducedMotion() ? 0 : pieces.total));
  const done = shown >= pieces.total;

  useEffect(() => {
    if (done) { onWritten?.(); return undefined; }
    // Long letters are written faster, so none takes more than about 15 seconds.
    const step = Math.max(1, pieces.total / 420);
    const id = window.setInterval(() => setShown((n) => Math.min(pieces.total, n + step)), 36);
    return () => window.clearInterval(id);
  }, [done, pieces.total, onWritten]);

  const count = Math.floor(shown);
  return (
    <motion.article
      initial={{ y: 70, scale: 0.92, opacity: 0 }}
      animate={{ y: 0, scale: 1, opacity: 1 }}
      transition={{ type: 'spring', stiffness: 130, damping: 19 }}
      className="relative mx-auto w-full max-w-[620px] overflow-hidden rounded-md text-ink shadow-[0_24px_60px_rgb(5_9_30/0.55)]"
      style={{ backgroundColor: theme.paper, backgroundImage: PAPER }}
      onClick={() => setShown(pieces.total)}
    >
      <div aria-hidden="true" className="pointer-events-none absolute inset-3 border-4" style={{ borderColor: theme.border }}><div className="absolute inset-1 border-2 border-gold" /></div>
      <div aria-hidden="true" className="absolute inset-x-0 top-14 h-5" style={{ background: theme.ribbon, boxShadow: `inset 0 2px 0 ${theme.ribbonDark}, inset 0 -2px 0 ${theme.ribbonDark}` }}><div className="absolute inset-x-0 top-[5px] h-2.5 border-y-[1.5px]" style={{ borderColor: theme.trim }} /></div>
      <Art of={Bow} {...theme.bow} size={104} className="absolute left-1/2 top-3.5 -translate-x-1/2" />
      <Art of={Burst} tip={theme.border} size={62} className="absolute bottom-7 left-7" />
      <Art of={Burst} tip={theme.border} size={62} className="absolute bottom-7 right-7" />

      <div className="relative px-9 pb-8 pt-34 font-display sm:px-16">
        {/* Screen readers get the finished letter at once. */}
        <div className="sr-only">
          <p>{parts.greeting}</p>{parts.title && <p>{parts.title}</p>}{parts.body.map((p) => <p key={p}>{p}</p>)}{parts.note && <p>{parts.note}</p>}{parts.signature && <p>From {parts.signature}</p>}
        </div>
        <div aria-hidden="true" data-testid="letter-text" className="[overflow-wrap:anywhere]">
          <p className="text-lg font-semibold"><Written {...pieces.greeting} shown={count} /></p>
          {pieces.title && <p className="mt-3 text-[1.9rem] font-extrabold leading-tight sm:text-4xl" style={{ color: theme.title }}><Written {...pieces.title} shown={count} /></p>}
          {pieces.body.map((p) => <p key={p.start} className="mt-4 whitespace-pre-line text-[1.06rem] leading-[1.72]"><Written {...p} shown={count} /></p>)}
          {pieces.note && <p className="mt-5 font-hand text-[1.6rem] font-semibold leading-snug" style={{ color: theme.note }}><Written {...pieces.note} shown={count} /></p>}
          {pieces.signature && <p className="mt-4 font-hand text-[2.3rem] font-bold leading-tight text-navy"><Written {...pieces.signature} shown={count} /></p>}
        </div>
        <motion.div className="mt-6 flex justify-center" initial={false} animate={done ? { scale: 1, opacity: 1, rotate: -6 } : { scale: 1.7, opacity: 0, rotate: 8 }} transition={{ type: 'spring', stiffness: 300, damping: 18 }}>
          <Art of={WaxSeal} size={86} gold={letter.seal === 'gold'} initial={letter.initial} />
        </motion.div>
      </div>
    </motion.article>
  );
}
