import { C } from './palette';

/** A repeatable pseudo-random sequence, so the scene never jumps between renders. */
function seeded(seed) {
  let s = seed;
  return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
}

const WATER = 690;
const LIT = '#ffd98a';
const rnd = seeded(27);
const STARS = Array.from({ length: 90 }, (_, i) => ({ x: rnd() * 1600, y: rnd() * 430, r: 0.8 + rnd() * 1.7, o: 0.4 + rnd() * 0.6, twinkle: i % 5 === 0 }));

/** Rooftops from left to right: gabled houses, flat roofs, and a few taller blocks. */
const HOUSES = (() => {
  const walls = ['#2b3a78', '#34438a', '#253268', '#3b3f86', '#2f3570'];
  const out = [];
  for (let x = -20, i = 0; x < 1620; i += 1) {
    const w = 62 + rnd() * 46;
    const h = 62 + rnd() * 74;
    out.push({ x, w, h, wall: walls[i % 5], gable: rnd() < 0.62, lights: Array.from({ length: 12 }, () => rnd()) });
    x += w - 2;
  }
  return out;
})();

function House({ x, w, h, wall, gable, lights }) {
  const top = WATER - h;
  const cols = w > 84 ? 3 : 2;
  const rows = Math.max(1, Math.floor((h - 26) / 32));
  const gap = w / (cols + 1);
  return (
    <g>
      <rect x={x} y={top} width={w} height={h} fill={wall} />
      {gable ? <path d={`M${x - 7} ${top + 1}L${x + w / 2} ${top - 34}L${x + w + 7} ${top + 1}Z`} fill="#1a2454" /> : <rect x={x - 4} y={top - 8} width={w + 8} height="10" rx="2" fill="#1a2454" />}
      {Array.from({ length: cols * rows }, (_, i) => (
        <rect key={i} x={x + gap * ((i % cols) + 1) - 7} y={top + 16 + Math.floor(i / cols) * 32} width="14" height="18" rx="2" fill={lights[i % 12] < 0.7 ? LIT : '#1c2759'} className={lights[i % 12] < 0.1 ? 'twinkle' : undefined} />
      ))}
    </g>
  );
}

function Church() {
  return (
    <g transform={`translate(560 ${WATER})`}>
      <rect x="-62" y="-104" width="124" height="104" fill="#465599" /><path d="M-72-103 0-158 72-103Z" fill="#202b62" />
      <rect x="-26" y="-206" width="52" height="206" fill="#5363aa" /><path d="M-33-205 0-272 33-205Z" fill="#202b62" />
      <path d="M0-298V-270M-9-288H9" stroke={C.gold} strokeWidth="4" />
      <path d="M-12-162V-180A12 12 0 0 1 12-180V-162Z" fill={LIT} /><circle cy="-132" r="13" fill={C.cream} /><path d="M0-132V-142M0-132-3-139" stroke="#141d44" strokeWidth="2.6" strokeLinecap="round" />
      <path d="M-13 0V-46A13 13 0 0 1 13-46V0Z" fill={LIT} /><path d="M-50-34V-62A8 8 0 0 1-34-62V-34ZM34-34V-62A8 8 0 0 1 50-62V-34Z" fill={LIT} />
    </g>
  );
}

function Palm({ x, y, s, flip = 1 }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s * flip} ${s})`}>
      <path d="M-9 0C-4-70 2-130 26-200L36-196C16-126 12-66 11 0Z" fill="#0c1230" />
      <g className="sway" fill="#0f1739"><path d="M31-198C4-232-44-226-66-190-34-206 0-204 31-198ZM31-198C22-240-14-262-52-250-18-240 8-222 31-198ZM31-198C40-244 78-262 112-244 78-238 52-222 31-198ZM31-198C62-226 108-214 124-176 96-198 62-202 31-198ZM31-198C10-190-14-170-18-134 0-160 14-180 31-198ZM31-198C54-190 74-168 76-132 60-160 46-180 31-198Z" /></g>
    </g>
  );
}

export default function TownScene() {
  return (
    <svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMax slice" className="absolute inset-0 h-full w-full" aria-hidden="true">
      <defs>
        <linearGradient id="g-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#0a0f2a" /><stop offset=".45" stopColor="#1b2559" /><stop offset=".78" stopColor="#4a3f7e" /><stop offset="1" stopColor="#b06a86" /></linearGradient>
        <linearGradient id="g-water" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#6d4f83" /><stop offset=".35" stopColor="#2a2f69" /><stop offset="1" stopColor="#0d1433" /></linearGradient>
        <radialGradient id="g-moon"><stop offset="0" stopColor="#fff5e6" stopOpacity=".45" /><stop offset="1" stopColor="#fff5e6" stopOpacity="0" /></radialGradient>
      </defs>
      <rect width="1600" height={WATER} fill="url(#g-sky)" />
      <g fill="#fff3cf">{STARS.map((s, i) => <circle key={i} cx={s.x} cy={s.y} r={s.r} opacity={s.o} className={s.twinkle ? 'twinkle' : undefined} />)}</g>
      <circle cx="1400" cy="200" r="130" fill="url(#g-moon)" /><circle cx="1400" cy="200" r="48" fill={C.cream} /><g fill={C.creamDark} opacity=".7"><circle cx="1386" cy="188" r="9" /><circle cx="1415" cy="209" r="12" /><circle cx="1390" cy="220" r="6" /></g>
      <path d={`M0 ${WATER}V560Q200 470 420 545T820 520 1200 540 1600 490V${WATER}Z`} fill="#33336f" /><path d={`M0 ${WATER}V610Q260 540 560 596T1100 580 1600 600V${WATER}Z`} fill="#29306a" />
      {HOUSES.map((h) => <House key={h.x} {...h} />)}
      <Church />
      <rect y={WATER - 6} width="1600" height="10" fill="#141d44" />
      <rect y={WATER} width="1600" height="210" fill="url(#g-water)" />
      <g fill={LIT}>{HOUSES.flatMap((h, i) => [0, 1, 2].map((n) => <rect key={`${i}${n}`} x={h.x + h.w * 0.3 - n * 5} y={WATER + 14 + n * 20 + (i % 3) * 5} width={h.w * 0.42 + n * 8 - i % 7} height="3.5" rx="1.7" opacity={0.5 - n * 0.14} />))}</g>
      <path d="M0 900V850Q200 812 430 852T860 866 1230 846 1600 820V900Z" fill="#0b1029" />
      <Palm x={150} y={880} s={1.5} /><Palm x={1450} y={880} s={1.6} flip={-1} /><Palm x={1330} y={890} s={1} flip={-1} /><Palm x={300} y={890} s={0.9} />
    </svg>
  );
}
