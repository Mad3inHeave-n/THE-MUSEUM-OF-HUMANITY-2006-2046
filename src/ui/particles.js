import { prefersReducedMotion } from '../core/scroll.js';

/** Particules légères de l'ère 2046 : actives uniquement quand la section est visible. */
export function initParticles(section) {
  const canvas = section.querySelector('canvas.particles');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const small = innerWidth < 700;
  const N = small ? 28 : 64;
  const dpr = Math.min(devicePixelRatio || 1, 1.5);
  let w = 0, h = 0, raf = 0, visible = false;
  const P = Array.from({ length: N }, () => ({ x: Math.random(), y: Math.random(), r: Math.random() * 1.6 + 0.4, v: Math.random() * 0.00012 + 0.00003, p: Math.random() * 6.28 }));

  const size = () => {
    const r = section.getBoundingClientRect();
    w = canvas.width = Math.max(1, Math.floor(r.width * dpr));
    h = canvas.height = Math.max(1, Math.floor(r.height * dpr));
  };
  const draw = (time) => {
    ctx.clearRect(0, 0, w, h);
    for (const p of P) {
      p.y -= p.v * 16; if (p.y < -0.02) { p.y = 1.02; p.x = Math.random(); }
      const a = 0.25 + 0.35 * Math.sin(time / 900 + p.p);
      ctx.fillStyle = `rgba(34,229,255,${a.toFixed(2)})`;
      ctx.beginPath(); ctx.arc(p.x * w, p.y * h, p.r * dpr, 0, 6.283); ctx.fill();
    }
  };
  const loop = (time) => { draw(time); if (visible) raf = requestAnimationFrame(loop); };

  size();
  addEventListener('resize', size);
  if (prefersReducedMotion()) { draw(0); return; }
  new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    cancelAnimationFrame(raf);
    if (visible) raf = requestAnimationFrame(loop);
  }).observe(section);
}
