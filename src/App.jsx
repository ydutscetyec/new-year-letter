import { useCallback, useMemo, useState } from 'react';
import { MotionConfig } from 'framer-motion';
import { Volume2, VolumeX, Zap, ZapOff } from 'lucide-react';
import AddressedLetter from './components/AddressedLetter/AddressedLetter';
import Fireworks from './components/Fireworks/Fireworks';
import LetterExperience from './components/Letter/LetterExperience';
import Toaster from './components/Toaster/Toaster';
import TownScene from './illustrations/TownScene';
import { useRoute } from './hooks/useRoute';
import { useReducedMotionSetting, useSettings } from './hooks/useSettings';
import { useSound } from './hooks/useSound';
import { askAgain, letterForLink, readLetterLink } from './lib/letters';

const TITLE = 'text-[clamp(1.45rem,6.2vw,2.1rem)]';
const ENVELOPE = 'min(76vw, 380px, 44dvh)';

function Controls() {
  const [, set] = useSettings();
  const reduced = useReducedMotionSetting();
  const { playing, toggleMusic } = useSound();
  return (
    <div className="relative z-30 flex items-center justify-end gap-1.5 px-3 pt-[calc(0.6rem+env(safe-area-inset-top))]">
      <button type="button" onClick={() => set({ reducedMotion: !reduced })} aria-pressed={reduced} className="flex min-h-11 items-center gap-2 rounded-xl bg-navy px-3.5 font-bold hover:brightness-125">
        {reduced ? <ZapOff size={18} aria-hidden="true" /> : <Zap size={18} aria-hidden="true" />}{reduced ? 'Motion reduced' : 'Reduce motion'}
      </button>
      <button type="button" onClick={toggleMusic} aria-pressed={playing} aria-label={playing ? 'Mute the music' : 'Play the music'} className="grid size-11 place-items-center rounded-xl bg-navy hover:brightness-125">
        {playing ? <Volume2 size={22} aria-hidden="true" /> : <VolumeX size={22} aria-hidden="true" />}
      </button>
    </div>
  );
}

function SentHeading({ letter }) {
  return (
    <div className="px-2 text-center">
      <h2 className={`${TITLE} font-extrabold [overflow-wrap:anywhere] [text-shadow:0_2px_12px_#080d26]`}>{letter.to ? `A letter for ${letter.to}` : 'A letter for you'}</h2>
      {letter.from && <p className="mt-1 text-lg [text-shadow:0_1px_8px_#080d26]">{letter.origin === 'personal' ? `${letter.from} wrote this one for you, and only you.` : `${letter.from} sent this your way.`}</p>}
    </div>
  );
}

export default function App() {
  const { page, data } = useRoute();
  const reduced = useReducedMotionSetting();
  const [reading, setReading] = useState(false);
  // "#letter=..." is a copied letter. "#for-ana" is a letter written for one person.
  const shared = useMemo(() => (page === 'letter' && data ? readLetterLink(data) : null), [page, data]);
  const personal = useMemo(() => (page.startsWith('for-') ? letterForLink(page.slice(4).toLowerCase()) : null), [page]);
  const sent = shared || personal;
  const broken = page === 'letter' && Boolean(data) && !shared;

  const forSomeoneElse = useCallback(() => {
    askAgain();
    if (window.location.hash) window.location.hash = '';
    window.scrollTo(0, 0);
  }, []);
  const again = <p className="mt-4 text-center"><button type="button" className="min-h-11 font-bold text-gold underline underline-offset-4" onClick={forSomeoneElse}>Open one with another name</button></p>;

  return (
    <MotionConfig reducedMotion={reduced ? 'always' : 'never'}>
      <main className="relative min-h-dvh bg-night [overflow:clip]">
        <div className="absolute inset-0"><div className="sticky top-0 h-dvh"><TownScene /><Fireworks show={reading} /></div></div>
        <Controls />
        <div className="relative z-30 mx-auto w-full max-w-6xl px-4 pb-12 text-center">
          <h1 className={reading ? 'sr-only' : 'mt-2 text-[clamp(2.3rem,min(11vw,10dvh),5rem)] font-extrabold leading-none tracking-[-0.015em] [text-shadow:0_3px_0_#080d26,0_10px_30px_rgb(5_9_30/0.6)]'}>Happy New Year</h1>
          {!reading && <p className="mb-5 mt-2 font-hand text-[clamp(1.35rem,5.6vw,2rem)] font-semibold leading-tight text-gold [text-shadow:0_1px_8px_#080d26]">Hello, 2027.</p>}
          {broken && !reading && <p role="alert" className="paper mx-auto mb-5 max-w-md p-4 font-bold">That letter link was cut off on its way here. Ask for it again. Meanwhile, here is one from us.</p>}
          <div className={reading ? 'pt-4 text-left' : ''}>
            {sent
              ? <LetterExperience key={page + (data || '')} letter={sent} heading={<SentHeading letter={sent} />} envelopeWidth={ENVELOPE} onReading={setReading}>{again}</LetterExperience>
              : <AddressedLetter as="h2" titleClass={TITLE} envelopeWidth={ENVELOPE} onReading={setReading}>{again}</AddressedLetter>}
          </div>
        </div>
      </main>
      <Toaster />
    </MotionConfig>
  );
}
