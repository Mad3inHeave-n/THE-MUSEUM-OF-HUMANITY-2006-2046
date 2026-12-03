# Architecture

**Stack** : Vite + JavaScript natif (ES modules), sans framework. Un seul bundle léger, pas de runtime virtuel DOM : le scroll pilote des variables CSS (`--t`), les animations n'utilisent que `transform` et `opacity`.

```
src/core/    ScrollTransitionController, TimelineNavigation, store (Chrono Tokens, localStorage)
src/data/    artefacts, expositions, questions de probabilité, réponses IA de démo (JSON/JS)
src/games/   FortuneMachine, InnovationRoulette, FutureProbabilityLab (logique séparée de l'UI)
src/ai/      AICurator : service modulaire (mode démo local ↔ proxy Qwen)
src/ui/      composants (entrée, ères, cartes, succès)
src/styles/  base.css + era-2006.css / era-2026.css / era-2046.css
server/      proxy IA minimal (Node), clé API uniquement côté serveur
public/assets/  images, audio, fonts, video fournis par l'équipe
```

**Livraison** : `npm run build` produit `dist/`, ouvrable avec `npm run preview`. Aucun hébergement requis.
