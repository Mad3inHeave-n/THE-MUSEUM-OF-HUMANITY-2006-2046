import { prefersReducedMotion } from './scroll.js';

// 5 repères : chacun renvoie à une section du musée.
const MARKS = [
  { year: 2006, t: 0.0, target: 'origines', label: 'Aller à 2006, les origines' },
  { year: 2016, t: 0.25, target: 'transition-2016', label: 'Aller à 2016, la transition' },
  { year: 2026, t: 0.5, target: 'present', label: 'Aller à 2026, le présent' },
  { year: 2036, t: 0.75, target: 'transition-futur', label: 'Aller à 2036, vers le futur' },
  { year: 2046, t: 1.0, target: 'futur', label: 'Aller à 2046, le futur' }
];

/** TimelineNavigation : repère permanent 2006 → 2046, cliquable, synchronisé au scroll. */
export class TimelineNavigation {
  constructor(host, controller) {
    this.host = host;
    host.setAttribute('aria-label', 'Frise temporelle du musée');
    host.innerHTML = `
      <div class="rail-year" aria-hidden="true"><span class="rail-year-n">2006</span></div>
      <div class="rail-body">
        <ol class="rail-list">
          ${MARKS.map((m) => `<li><button type="button" class="rail-mark" data-target="${m.target}" aria-label="${m.label}"><span class="rail-dot"></span><span class="rail-label">${m.year}</span></button></li>`).join('')}
        </ol>
        <div class="rail-track" aria-hidden="true"><div class="rail-fill"></div></div>
      </div>`;
    this.yearEl = host.querySelector('.rail-year-n');
    this.fill = host.querySelector('.rail-fill');
    this.buttons = [...host.querySelectorAll('.rail-mark')];
    host.addEventListener('click', (e) => {
      const b = e.target.closest('.rail-mark');
      if (!b) return;
      document.getElementById(b.dataset.target)?.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth', block: 'start' });
    });
    controller.onChange(({ t }) => this.update(t));
  }

  update(t) {
    const year = Math.round(2006 + t * 40);
    if (this.yearEl.textContent !== String(year)) this.yearEl.textContent = year;
    this.fill.style.transform = `scaleY(${t.toFixed(4)})`;
    this.fill.style.setProperty('--k', t.toFixed(4));
    let nearest = 0;
    MARKS.forEach((m, i) => { if (Math.abs(m.t - t) < Math.abs(MARKS[nearest].t - t)) nearest = i; });
    this.buttons.forEach((b, i) => {
      if (i === nearest) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current');
    });
  }
}
