import { C } from './palette';

/** Small drawings, each around (0, 0) in a 100 x 100 box. Also used to draw the printable card. */

export function Art({ of: Shape, size = 48, className = '', title, view = '-50 -50 100 100', ...props }) {
  return (
    <svg
      viewBox={view}
      width={size}
      height={size}
      className={className}
      role={title ? 'img' : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
      style={{ overflow: 'visible' }}
    >
      <Shape {...props} />
    </svg>
  );
}

export function Bow({ color = C.red, dark = C.redDark, light = C.redLight }) {
  return (
    <g>
      <path d="M-4 0C-14 14-20 28-26 40L-14 36-8 44C-4 28 0 14 4 2ZM4 0C14 14 20 28 26 40L14 36 8 44C4 28 0 14-4 2Z" fill={dark} />
      <path d="M0 0C-14-28-46-30-44-8-43 12-16 10 0 0ZM0 0C14-28 46-30 44-8 43 12 16 10 0 0Z" fill={color} />
      <path d="M-6-3C-16-18-36-20-35-8-34 2-18 2-6-3ZM6-3C16-18 36-20 35-8 34 2 18 2 6-3Z" fill={dark} opacity=".6" />
      <path d="M-38-14C-34-20-28-21-22-20M22-20C28-21 34-20 38-14" stroke={light} strokeWidth="3" strokeLinecap="round" fill="none" />
      <ellipse rx="9" ry="10" fill={color} />
      <path d="M-3-5V5M3-5V5" stroke={dark} strokeWidth="2" strokeLinecap="round" />
    </g>
  );
}

/** `half` draws the left or right piece, for the seal-breaking animation. `initial` (one or two characters) replaces the star. */
export function WaxSeal({ gold = false, half, initial }) {
  const [base, dark, light] = gold ? [C.gold, C.goldDark, C.goldLight] : [C.red, C.redDark, C.redLight];
  const clip = half === 'left' ? 'M-60-60H3L-5-26 6-6-6 14 4 34-2 60H-60Z' : half === 'right' ? 'M60-60H3L-5-26 6-6-6 14 4 34-2 60H60Z' : null;
  const id = `seal-${half || 'whole'}`;
  return (
    <g>
      {clip && <clipPath id={id}><path d={clip} /></clipPath>}
      <g clipPath={clip ? `url(#${id})` : undefined}>
        <path d="M4-46C20-48 28-38 38-30 48-20 44-6 47 6 48 20 38 28 32 37 22 47 8 42-4 46-18 48-26 40-35 32-46 24-42 10-46-2-48-16-38-24-31-34-22-44-10-42 4-46Z" fill={dark} />
        <path d="M3-42C17-44 25-35 34-28 43-19 39-6 42 5 43 17 34 25 28 33 19 41 7 37-4 40-16 42-23 35-31 28-41 21-37 8-41-3-42-15-34-22-28-30-19-39-9-38 3-42Z" fill={base} />
        <circle r="28" fill={dark} opacity=".5" />
        <circle r="25.5" cx="-.5" cy="-1" fill={base} />
        <g fill={dark}>
          {initial
            ? <text y={initial.length > 1 ? 11 : 14} textAnchor="middle" fontSize={initial.length > 1 ? 32 : 42} fontWeight="800" fontFamily="Playfair Display Variable, Georgia, serif">{initial}</text>
            : <path d="M0-21 6-7 21-6 9.5 4 13.5 19 0 10.5-13.5 19-9.5 4-21-6-6-7Z" />}
        </g>
        <path d="M-32-14C-29-24-22-30-14-33" stroke={light} strokeWidth="4" strokeLinecap="round" fill="none" />
      </g>
    </g>
  );
}

export function LetterIcon() {
  return (
    <g>
      <rect x="-40" y="-26" width="80" height="54" rx="5" fill={C.cream} />
      <path d="M-40 24-8 0M40 24 8 0" stroke={C.creamDark} strokeWidth="3.5" />
      <path d="M-38-25 0 8 38-25Q40-26 36-26H-36Q-40-26-38-25Z" fill={C.creamDark} />
      <path d="M-34-26 0 3 34-26Z" fill={C.cream} />
      <g transform="translate(0 5) scale(.26)"><WaxSeal gold /></g>
    </g>
  );
}

/** A firework, for the corners of the letter. */
export function Burst({ color = C.gold, tip = C.red }) {
  return (
    <g strokeLinecap="round">
      {Array.from({ length: 12 }, (_, i) => (
        <g key={i} transform={`rotate(${i * 30})`}>
          <path d={i % 2 ? 'M0-13V-25' : 'M0-13V-36'} stroke={color} strokeWidth="4" />
          <circle cy={i % 2 ? -33 : -45} r="3.6" fill={i % 2 ? color : tip} />
        </g>
      ))}
      <circle r="4.5" fill={tip} />
    </g>
  );
}
