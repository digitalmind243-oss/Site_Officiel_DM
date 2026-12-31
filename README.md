# Digital Mind — site vitrine

Projet statique : HTML + CSS + JavaScript, sans build ni bibliothèque.

```
index.html            page unique (toutes les sections)
css/fonts.css         polices (Gabarito, Onest)
css/base.css          couches, couleurs (:root), base, composants
css/sections.css      mise en page de chaque section
css/motion.css        animations au défilement
css/dot-grid.css      conteneur du fond de points
css/hero-logo.css     logo en grand dans le hero
css/digital-mind.css  membres, bandeau
js/motion.js          moteur d'animation et formulaires
js/dot-grid.js        fond de points interactif (classe DotGrid)
js/hero-logo.js       parallaxe du logo du hero
js/team.js            défilement des cartes membres
assets/images/        logo, avatars de l'équipe
```

## Lancer
Ouvrir `index.html` dans Chrome, Edge ou Safari (connexion internet requise pour les photos et les polices). Les animations au défilement ne fonctionnent pas dans Firefox : la page s'affiche alors dans sa version finale.

## Hero
Le logo en grand (trois barres tracées en ligne fine) à droite : il se dessine au chargement, flotte doucement, suit légèrement la souris (ordinateur) et, au défilement, ses barres montent, s'inclinent et se réduisent comme un égaliseur avant de s'estomper (réglages `--sy`, `--rot`, `--sc` sur chaque `<g>`, durée via `animation-range` dans `css/hero-logo.css`). C'est un SVG dans `index.html` (`.hero-logo`) ; couleurs dans ses `linearGradient`. Le mot « Salut » en bas, le texte de présentation en haut à gauche, et le fond de points interactif derrière (retirer la ligne `<div class="dot-grid" ...>` pour l'enlever).

## Ajouter un membre
Dans `index.html`, section `#team`, copier un bloc `<li class="tm-person">…</li>` et changer le nom, le rôle, le texte et les étiquettes. La grille blanche (cartes qui se redressent, portrait révélé avec parallaxe au défilement) s'adapte toute seule au nombre de membres. Photos : déposer le fichier indiqué dans `data-photo` (ex. `assets/images/team/iragi.jpg`, format portrait 4:5) ; il remplace l'avatar automatiquement.

## Fond de points
`<div class="dot-grid" data-dot-grid></div>` dans une section en `position: relative`. Réglages : `data-spacing`, `data-influence`, `data-radius`, `data-max-radius`. Couleurs : `--dg-rgb` et `--dg-accent-rgb` dans `css/dot-grid.css`.

## Personnaliser
- **Couleurs** : variables `--color-1` à `--color-7` dans `css/base.css`.
- **Photos du site** : images Unsplash (licence libre), à remplacer via l'attribut `src` des `<img>`.
- **Formulaires** : ils vérifient les champs mais n'envoient rien. Brancher Formspree ou Netlify Forms.
- Les quatre conseils de « Conseils & ressources » sont rédigés dans `index.html` (section `#journal`) ; ils se modifient ou se remplacent librement.

## Licences
Code basé sur un template MIT (voir LICENSE : la licence MIT impose de conserver cette mention). Photos : Unsplash License. Polices : Google Fonts (OFL).
