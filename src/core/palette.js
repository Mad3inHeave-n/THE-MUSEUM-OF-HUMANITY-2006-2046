// Palette pilotée par le temps : t ∈ [0,1] ↔ 2006 → 2046.
// Chaque variable est interpolée entre des images clés (comme une animation, mais pilotée par le scroll).

const hex = (h) => {
  const n = parseInt(h.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255, 1];
};
const rgba = (r, g, b, a = 1) => [r, g, b, a];

// Images clés : t = 2006, 2016, 2026, ~2030, 2036, 2046
const STOPS = [0, 0.25, 0.5, 0.6, 0.75, 1];

const COLORS = {
  bg:      [hex('#12326a'), hex('#3a66b0'), hex('#f3f5fc'), hex('#1a1f4a'), hex('#0b0e29'), hex('#04050d')],
  panel:   [hex('#ece9d8'), rgba(250, 251, 254, 0.97), rgba(255, 255, 255, 0.66), rgba(30, 36, 86, 0.6), rgba(14, 22, 54, 0.62), rgba(8, 22, 44, 0.55)],
  accent:  [hex('#0033cc'), hex('#2f6fed'), hex('#5148e8'), hex('#7a6bff'), hex('#19c8ff'), hex('#22e5ff')],
  accent2: [hex('#9aa4b5'), hex('#7c8cf0'), hex('#8b5cf6'), hex('#a47bff'), hex('#a35cff'), hex('#b66bff')],
  border:  [hex('#7f9db9'), rgba(190, 205, 235, 1), rgba(255, 255, 255, 0.75), rgba(160, 150, 255, 0.4), rgba(70, 200, 255, 0.5), rgba(34, 229, 255, 0.6)]
};

const NUMBERS = {
  radius: [0, 6, 18, 12, 6, 2],
  bw:     [2, 1, 1, 1, 1, 1],
  bevel:  [1, 0.4, 0, 0, 0, 0],
  glow:   [0, 0, 0.1, 0.4, 0.75, 1],
  scan:   [0.32, 0.1, 0, 0, 0.06, 0.12],
  blur:   [0, 4, 16, 16, 16, 18],
  lift:   [0, 3, 14, 10, 6, 0]
};

const lerp = (a, b, k) => a + (b - a) * k;

function segment(t) {
  let i = STOPS.length - 2;
  for (let s = 0; s < STOPS.length - 1; s++) {
    if (t <= STOPS[s + 1]) { i = s; break; }
  }
  const k = Math.min(1, Math.max(0, (t - STOPS[i]) / (STOPS[i + 1] - STOPS[i])));
  return [i, k];
}

const mix = (list, i, k) => list[i].map((v, c) => lerp(v, list[i + 1][c], k));
const css = ([r, g, b, a]) => `rgba(${Math.round(r)},${Math.round(g)},${Math.round(b)},${a.toFixed(3)})`;
const triple = ([r, g, b]) => `${Math.round(r)},${Math.round(g)},${Math.round(b)}`;

const lin = (c) => { c /= 255; return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; };
const lum = ([r, g, b]) => 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
const over = (top, base) => {
  const a = top[3];
  return [0, 1, 2].map((c) => top[c] * a + base[c] * (1 - a));
};
// Texte lisible : on choisit clair ou foncé selon la luminance réelle du fond.
const readable = (rgb) => (lum(rgb) > 0.18 ? ['#0d1226', '#44506b'] : ['#ffffff', '#c3cde6']);

export function samplePalette(t) {
  const [i, k] = segment(t);
  const c = Object.fromEntries(Object.entries(COLORS).map(([n, l]) => [n, mix(l, i, k)]));
  const n = Object.fromEntries(Object.entries(NUMBERS).map(([name, l]) => [name, lerp(l[i], l[i + 1], k)]));

  const bgRGB = c.bg;
  const panelRGB = over(c.panel, bgRGB);
  const [fg, muted] = readable(bgRGB);
  const [panelFg, panelMuted] = readable(panelRGB);
  const [onAccent] = readable(c.accent);

  return {
    '--bg': css(c.bg), '--fg': fg, '--muted': muted,
    '--panel': css(c.panel), '--panel-fg': panelFg, '--panel-muted': panelMuted,
    '--accent': css(c.accent), '--accent-rgb': triple(c.accent), '--on-accent': onAccent,
    '--accent2': css(c.accent2), '--border': css(c.border),
    '--radius': `${n.radius.toFixed(1)}px`, '--bw': `${Math.round(n.bw)}px`,
    '--bevel': n.bevel.toFixed(3), '--glow': n.glow.toFixed(3), '--scan': n.scan.toFixed(3),
    '--blur': `${n.blur.toFixed(1)}px`, '--lift': n.lift.toFixed(2)
  };
}

export const SNAP_STOPS = [0, 0.25, 0.5, 0.75, 1];
