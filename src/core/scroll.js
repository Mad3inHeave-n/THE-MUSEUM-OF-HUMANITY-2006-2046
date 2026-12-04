import { samplePalette, SNAP_STOPS } from './palette.js';

const reducedQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
export const prefersReducedMotion = () => reducedQuery.matches;

const eraOf = (t) => (t < 0.2 ? '2006' : t < 0.7 ? '2026' : '2046');

/**
 * ScrollTransitionController
 * - mesure une seule fois la position de chaque section (pas de lecture de layout pendant le scroll)
 * - calcule t (0 = 2006 … 1 = 2046) par interpolation entre les sections
 * - écrit des variables CSS dans une seule boucle requestAnimationFrame
 */
export class ScrollTransitionController {
  constructor(sections) {
    this.sections = sections;
    this.stops = [];
    this.t = 0;
    this.dirty = true;
    this.listeners = new Set();
    this.root = document.documentElement;
    this.lastApplied = -1;
    this.activeId = null;

    this.measure = this.measure.bind(this);
    this.tick = this.tick.bind(this);
    addEventListener('scroll', () => { this.dirty = true; }, { passive: true });
    addEventListener('resize', () => { this.measure(); });
    reducedQuery.addEventListener?.('change', () => { this.lastApplied = -1; this.dirty = true; });
    if (document.fonts?.ready) document.fonts.ready.then(this.measure);
    if ('ResizeObserver' in window) new ResizeObserver(this.measure).observe(document.body);
    this.measure();
    requestAnimationFrame(this.tick);
  }

  measure() {
    const y = window.scrollY;
    this.stops = this.sections.map((el) => {
      const r = el.getBoundingClientRect();
      return { el, mid: r.top + y + r.height / 2, top: r.top + y, bottom: r.top + y + r.height, t: Number(el.dataset.t || 0) };
    });
    this.dirty = true;
  }

  computeT() {
    const probe = window.scrollY + innerHeight * 0.5;
    const s = this.stops;
    if (!s.length) return 0;
    if (probe <= s[0].mid) return s[0].t;
    for (let i = 0; i < s.length - 1; i++) {
      if (probe <= s[i + 1].mid) {
        const k = (probe - s[i].mid) / (s[i + 1].mid - s[i].mid);
        return s[i].t + (s[i + 1].t - s[i].t) * k;
      }
    }
    return s[s.length - 1].t;
  }

  activeSection() {
    const probe = window.scrollY + innerHeight * 0.5;
    return this.stops.find((s) => probe >= s.top && probe < s.bottom) || this.stops[this.stops.length - 1];
  }

  tick() {
    if (this.dirty) {
      this.dirty = false;
      let t = this.computeT();
      if (prefersReducedMotion()) {
        // Pas de fondu continu : on saute d'une image clé à l'autre.
        t = SNAP_STOPS.reduce((a, b) => (Math.abs(b - t) < Math.abs(a - t) ? b : a));
      }
      this.t = t;
      if (Math.abs(t - this.lastApplied) > 0.0005) {
        this.lastApplied = t;
        const vars = samplePalette(t);
        const style = this.root.style;
        for (const k in vars) style.setProperty(k, vars[k]);
        style.setProperty('--t', t.toFixed(4));
        this.root.dataset.era = eraOf(t);
      }
      const active = this.activeSection();
      this.activeId = active?.el.id ?? null;
      this.listeners.forEach((fn) => fn({ t: this.t, activeId: this.activeId }));
    }
    requestAnimationFrame(this.tick);
  }

  onChange(fn) { this.listeners.add(fn); fn({ t: this.t, activeId: this.activeId }); }
}
