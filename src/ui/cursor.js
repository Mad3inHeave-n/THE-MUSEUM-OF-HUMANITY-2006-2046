import { prefersReducedMotion } from '../core/scroll.js';

/** Curseur ambiant : lueur qui suit la souris (style piloté par --glow / --bevel). Desktop uniquement. */
export function initCursor() {
  if (!matchMedia('(pointer:fine)').matches || prefersReducedMotion()) return;
  const dot = document.createElement('div');
  dot.className = 'cursor-fx';
  dot.setAttribute('aria-hidden', 'true');
  const amb = document.querySelector('.ambient');
  document.body.append(dot);
  let tx = innerWidth / 2, ty = innerHeight / 2, x = tx, y = ty, running = false;
  const loop = () => {
    x += (tx - x) * 0.22; y += (ty - y) * 0.22;
    dot.style.transform = `translate3d(${x}px,${y}px,0)`;
    if (amb) amb.style.transform = `translate3d(${x - innerWidth / 2}px,${y - innerHeight / 2}px,0)`;
    if (Math.abs(tx - x) > 0.3 || Math.abs(ty - y) > 0.3) requestAnimationFrame(loop); else running = false;
  };
  addEventListener('pointermove', (e) => {
    tx = e.clientX; ty = e.clientY; dot.style.opacity = '1';
    if (!running) { running = true; requestAnimationFrame(loop); }
  }, { passive: true });
}

/** Inclinaison 3D subtile des cartes [data-tilt]. */
export function initTilt() {
  if (!matchMedia('(pointer:fine)').matches || prefersReducedMotion()) return;
  document.querySelectorAll('[data-tilt]').forEach((el) => {
    el.addEventListener('pointermove', (e) => {
      const r = el.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width - 0.5;
      const py = (e.clientY - r.top) / r.height - 0.5;
      el.style.setProperty('--rx', `${(-py * 6).toFixed(2)}deg`);
      el.style.setProperty('--ry', `${(px * 8).toFixed(2)}deg`);
    });
    el.addEventListener('pointerleave', () => { el.style.setProperty('--rx', '0deg'); el.style.setProperty('--ry', '0deg'); });
  });
}
