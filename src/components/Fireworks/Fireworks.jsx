import { useEffect, useRef } from 'react';
import { useReducedMotionSetting } from '../../hooks/useSettings';

const COLORS = ['#f0cf82', '#ffe9b0', '#ff8f8a', '#ffc2d4', '#8fd8d2', '#a9c1ff'];

/** A burst now and then while the letter is sealed, and a full show once it is open. */
export default function Fireworks({ show }) {
  const busy = useRef(show);
  busy.current = show;
  const ref = useRef(null);
  const reduced = useReducedMotionSetting();
  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas.getContext('2d');
    let width = 0; let height = 0; let sparks = []; let wait = 0; let last = performance.now(); let frame = 0;
    const burst = () => {
      const x = width * (0.12 + Math.random() * 0.76);
      const y = height * (0.1 + Math.random() * 0.36);
      const color = COLORS[Math.floor(Math.random() * COLORS.length)];
      const power = Math.min(width, 700) * (0.2 + Math.random() * 0.13);
      for (let i = 0; i < 44; i += 1) { const a = (i / 44) * 6.283; const v = power * (i % 3 ? 1 : 0.55); sparks.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 1.5, color: i % 5 ? color : '#fff' }); }
    };
    const resize = () => { const dpr = Math.min(window.devicePixelRatio || 1, 1.5); width = canvas.clientWidth; height = canvas.clientHeight; canvas.width = width * dpr; canvas.height = height * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); };
    const draw = () => { ctx.clearRect(0, 0, width, height); sparks.forEach((s) => { ctx.globalAlpha = Math.max(0, Math.min(1, s.life)); ctx.fillStyle = s.color; ctx.beginPath(); ctx.arc(s.x, s.y, 2.6, 0, 6.283); ctx.fill(); }); ctx.globalAlpha = 1; };
    const step = (dt) => { const drag = 0.965 ** (dt * 60); sparks = sparks.filter((s) => { s.life -= dt; s.vx *= drag; s.vy = s.vy * drag + 46 * dt; s.x += s.vx * dt; s.y += s.vy * dt; return s.life > 0; }); };
    resize();
    window.addEventListener('resize', resize);
    if (reduced) { for (let i = 0; i < 4; i += 1) burst(); step(0.05); for (let i = 0; i < 8; i += 1) step(0.05); draw(); } else {
      frame = requestAnimationFrame(function tick(now) {
        const dt = Math.min((now - last) / 1000, 0.05); last = now; wait -= dt;
        if (wait <= 0 && sparks.length < 260) { burst(); wait = (busy.current ? 0.4 : 1.5) + Math.random() * 0.7; }
        step(dt); draw(); frame = requestAnimationFrame(tick);
      });
    }
    return () => { cancelAnimationFrame(frame); window.removeEventListener('resize', resize); };
  }, [reduced]);
  return <canvas ref={ref} className="absolute inset-0 h-full w-full" aria-hidden="true" />;
}
