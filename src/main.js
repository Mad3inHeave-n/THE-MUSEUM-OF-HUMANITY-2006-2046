import '@fontsource/press-start-2p/400.css';
import '@fontsource-variable/bricolage-grotesque/wght.css';
import '@fontsource/chakra-petch/latin-500.css';
import '@fontsource/chakra-petch/latin-700.css';
import './styles/base.css';
import './styles/era-2006.css';
import './styles/era-2026.css';
import './styles/era-2046.css';

import { ScrollTransitionController } from './core/scroll.js';
import { TimelineNavigation } from './core/timeline.js';
import { initCursor, initTilt } from './ui/cursor.js';
import { initParticles } from './ui/particles.js';

const sections = [...document.querySelectorAll('main > section[data-t]')];
const controller = new ScrollTransitionController(sections);
new TimelineNavigation(document.getElementById('timeline'), controller);

// Le texte « qui s'efface » se révèle une fois, quand il entre à l'écran.
const io = new IntersectionObserver((entries) => {
  entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } });
}, { threshold: 0.45 });
document.querySelectorAll('.memory').forEach((el) => io.observe(el));

initCursor();
initTilt();
initParticles(document.getElementById('futur'));
