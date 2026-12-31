import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { WaxSeal } from '../../illustrations/objects';
import { themeOf } from '../../data/letterThemes';
import { playSound } from '../../audio/engine';
import { prefersReducedMotion } from '../../lib/settings';

const ORDER = ['sealed', 'breaking', 'opening', 'rising'];
const at = (stage, name) => ORDER.indexOf(stage) >= ORDER.indexOf(name);

/**
 * sealed -> breaking (the wax cracks) -> opening (the flap lifts) -> rising (the letter
 * slides out) -> onOpened(). While `onLocked` is given, a tap calls it instead of opening.
 */
export default function Envelope({ letter, onBreak, onOpened, onLocked, width = 'min(86vw, 430px)', footer }) {
  const { envelope, paper, border } = themeOf(letter);
  const [stage, setStage] = useState('sealed');
  const timers = useRef([]);
  useEffect(() => () => timers.current.forEach(window.clearTimeout), []);

  const open = () => {
    if (stage !== 'sealed') return;
    if (onLocked) { onLocked(); return; }
    const quick = prefersReducedMotion() ? 0.15 : 1;
    const later = (ms, run) => timers.current.push(window.setTimeout(run, ms * quick));
    setStage('breaking');
    onBreak?.();
    playSound('crack');
    later(850, () => { setStage('opening'); playSound('paper'); });
    later(1550, () => { setStage('rising'); playSound('paper'); });
    later(2650, onOpened);
  };

  const label = letter.to ? `Open the letter for ${letter.to}` : 'Open the letter';

  return (
    <div className="flex flex-col items-center">
      <button type="button" onClick={open} aria-label={label} disabled={stage !== 'sealed'} className="group relative block cursor-pointer rounded-lg disabled:cursor-default" style={{ width, aspectRatio: '43 / 29' }}>
        <motion.span className="absolute inset-0 block" animate={stage === 'sealed' ? { y: [0, -7, 0] } : { y: at(stage, 'rising') ? 46 : 0 }} transition={stage === 'sealed' ? { duration: 3.6, repeat: Infinity, ease: 'easeInOut' } : { duration: 0.7 }}>
          {/* Back of the envelope, with its patterned lining */}
          <svg viewBox="0 0 430 290" className="absolute inset-0 h-full w-full drop-shadow-[0_18px_26px_rgb(5_9_30/0.5)]" aria-hidden="true">
            <defs>
              <pattern id="lining" width="34" height="34" patternUnits="userSpaceOnUse">
                <rect width="34" height="34" fill={envelope.lining} />
                <g stroke="#e5c47a" strokeWidth="1.6" strokeLinecap="round" opacity=".85"><path d="M9 3V15M3.800 6 14.2 12M14.200 6 3.8 12M26 20V32M20.800 23 31.2 29M31.200 23 20.8 29" /></g>
              </pattern>
            </defs>
            <rect width="430" height="290" rx="14" fill={envelope.back} /><path d="M14 14H416L215 176Z" fill="url(#lining)" />
          </svg>

          {/* The letter inside */}
          <motion.span className="absolute left-[6%] top-[7%] block h-[84%] w-[88%] rounded-md shadow-md" style={{ zIndex: 1, background: paper }} initial={false} animate={{ y: at(stage, 'rising') ? '-68%' : '0%' }} transition={{ duration: 0.95, ease: [0.3, 0.8, 0.4, 1] }}>
            <span className="absolute inset-2 block rounded border-2" style={{ borderColor: border }}><span className="absolute inset-1 block border border-gold" /></span>
            <span className="absolute inset-x-[16%] top-[20%] block space-y-2.5">
              {[72, 100, 94, 60].map((w) => <span key={w} className="block h-1.5 rounded bg-paper-edge" style={{ width: `${w}%` }} />)}
            </span>
          </motion.span>

          {/* The flap: behind the letter once it is open */}
          <motion.span className="absolute inset-x-0 top-0 block" style={{ height: '64%', transformOrigin: '50% 0%', transformPerspective: 1100, zIndex: at(stage, 'rising') ? 0 : 3 }} initial={false} animate={{ rotateX: at(stage, 'opening') ? 178 : 0 }} transition={{ duration: 0.65, ease: 'easeInOut' }}>
            <svg viewBox="0 0 430 186" preserveAspectRatio="none" className="h-full w-full" aria-hidden="true">
              <path d="M14 0H416Q430 0 421 10L228 178Q215 190 202 178L9 10Q0 0 14 0Z" fill={at(stage, 'opening') ? envelope.flap : envelope.side} />
              {!at(stage, 'opening') && <path d="M9 10 202 178Q215 190 228 178L421 10" fill="none" stroke={envelope.fold} strokeWidth="3" />}
            </svg>
          </motion.span>

          {/* The front pocket */}
          <svg viewBox="0 0 430 290" className="absolute inset-0 h-full w-full" style={{ zIndex: 2 }} aria-hidden="true">
            <path d="M0 14Q0 6 8 12L206 164Q215 171 224 164L422 12Q430 6 430 14V276Q430 290 416 290H14Q0 290 0 276Z" fill={envelope.side} />
            <path d="M4 284 190 142Q215 124 240 142L426 284Q422 290 416 290H14Q8 290 4 284Z" fill={envelope.front} stroke={envelope.fold} strokeWidth="2.5" />
          </svg>

          {/* The seal, in two halves so it can break */}
          <span className="absolute left-1/2 top-[61%] z-[4] block w-[25%] -translate-x-1/2 -translate-y-1/2" style={{ aspectRatio: '1' }}>
            {['left', 'right'].map((half) => (
              <motion.svg key={half} viewBox="-50 -50 100 100" className="absolute inset-0 h-full w-full overflow-visible drop-shadow-md" aria-hidden="true"
                initial={false}
                animate={stage === 'sealed' ? { x: 0, y: 0, rotate: 0, opacity: 1 } : { x: half === 'left' ? [0, -3, 3, -7, -46] : [0, 3, -3, 7, 46], y: [0, 0, 0, 0, 130], rotate: half === 'left' ? [0, -2, 2, -7, -70] : [0, 2, -2, 7, 70], opacity: [1, 1, 1, 1, 0] }}
                transition={{ duration: 0.95, times: [0, 0.12, 0.24, 0.45, 1], ease: 'easeIn' }}
              >
                <WaxSeal gold={letter.seal === 'gold'} initial={letter.initial} half={half} />
              </motion.svg>
            ))}
          </span>
        </motion.span>
      </button>
      {onLocked ? footer : (
        <div className={`mt-4 rounded-2xl bg-night/80 px-5 pt-1.5 text-center ${footer ? 'pb-0.5' : 'pb-1.5'} ${stage === 'sealed' ? '' : 'invisible'}`}>
          <p className="font-hand text-2xl font-semibold leading-tight text-cream" aria-hidden="true">Tap the seal to open it</p>
          {footer}
        </div>
      )}
    </div>
  );
}
