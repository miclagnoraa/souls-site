# Souls found Their way Home in DarknesS

Contexte pour Claude Code. L'autrice est étudiante en L3 Culture & Communication, elle débute en code (VS Code sur Mac, GitHub Desktop). Réponds-lui en français, explique simplement, une étape à la fois.

## Le projet
Site-recueil romantasy : chaque astre est une âme dont la Lune garde la légende. On regarde le ciel par une fenêtre, on touche la Lune, on entre dans un ciel en profondeur (« Atlas of the Souls »), on touche un astre et on entre dans sa légende (livre à pages).

**Règle absolue : ne jamais écrire ses histoires.** Les légendes sont les siennes. Dans le texte, uniquement des [placeholders entre crochets] ou de vrais faits astronomiques.

## Fichiers
- `index.html` : styles + toute la page dans `<template id="tpl">`. Les `{{trous}}` sont remplis par `js/app.js`.
  - `<sc-if value="{{x}}">` = affiché si x est vrai ; `<sc-for list="{{xs}}" as="item">` = répété.
- `js/app.js` : toute la logique (classe `Component`, `renderVals()` renvoie les valeurs des trous ; `setState` redessine).
  - `SOULS` (noms, numéros, sous-titres), `PMAP` / `ORDER` (position des astres et ordre de « Next soul »), `TRACKS` (musiques).
- `js/dc-lite.js` : mini moteur de template (pas de dépendance). À ne modifier que si nécessaire.
- `js/legends.js` : lit `legendes/<id>.md` et découpe en pages (`FIRST_PAGE`, `OTHER_PAGES` en caractères).
- `legendes/*.md` : ses légendes (albireo, algol, mira, vega, moon, sun, hole).
- `assets/music/*.mp4` (AAC, musiques générées), `assets/fonts/glimmer.otf` (police du titre, licence à vérifier avant mise en ligne publique).

La scène fait 1440 × 1000 px et est mise à l'échelle de la fenêtre (`window.STAGE_SCALE`). Les coordonnées souris dans `track` sont converties en coordonnées de scène.

## Choix validés (ne pas défaire sans qu'elle le demande)
- Titre « Souls / found their way home in / DarknesS » en Glimmer of Light ; ligne du milieu en minuscules.
- Fenêtre d'entrée avec voiles légers ; sortie de fenêtre floue directement dans le ciel en profondeur, le flou s'enlève.
- Ciel en profondeur : calques `.layer` (parallaxe, flou selon la profondeur), conteneur du ciel en `z-index:0; isolation:isolate` (sinon des astres passent devant la fenêtre et les légendes).
- Transition vers un astre : trois étoiles filantes fines (style de celles de l'accueil), parallèles et rapprochées, qui ne se croisent pas ; profondeur : la plus lointaine petite, pâle et reculée vers la Lune (`MOTIF = 'filantes'` dans js/app.js, `'fil'` = anciens filaments qui ondulent). Caméra qui suit, fondu blanc AVANT de voir le fond de la légende, arrivée par la gauche.
- Lune opaque ; au survol de MOON et en sous-titre de sa légende : « The stories she carved in darkness ».
- Pages de légende : plus de chiffres romains. En-tête page 1 = constellation (Moon : une étoile), pages suivantes = nom seul.
- Médaillon (ligne `image:` dans le .md) : pendentif doré qui se balance, relique réduite accrochée dessous par une chaîne ; ligne `credit:` = affichée à la place de « Here ends the legend… » (même style italique), sinon cette phrase reste.
- Marque-page (ligne `bookmark: <nom>` dans le .md) : page retenue en localStorage (clé `souls-bookmarks`, {pg, s}), carte RESUME / FROM THE START. Le dessin s'affiche seulement après RESUME et part dès qu'on tourne la page ; il se place dans le calque `.msMark` (hors de `.ms`, dont le clip-path couperait ce qui dépasse) via `<sc-if value="{{pb.mark.<nom>}}">`. Moon = `on` (pas de dessin).
- Marque-pages essayés puis retirés (en essayer un autre) : lys pressé (bord droit), fil de lune (fil de lumière dans la marge + étoile + phrase cliquable soulignée). Coins de l'encadré : garder les coins d'origine (version « céleste » avec étoile et arc de points refusée).
- Pages de légende avec voiles sur les côtés, lettrine, boutons ‹ › et flèches du clavier.
- Musique « Vastness » en premier.

## Refusé (ne pas reproposer)
Filaments sortant de derrière l'astre, zoom sur les filaments, battements de cœur, naissance d'étoile, brume, scintillement du nom, étoiles de vitesse, statue derrière le texte, rideaux en velours (elle veut des voiles), trou noir façon Saturne, étoile filante qui file et disparaît (seule, en décor), dentelle à la place des filaments, filaments qui s'entremêlent.

## À faire ensuite (avec elle)
1. Version mobile (écran vertical, tactile : drag au doigt, pas de survol).
2. Ajustements fins des transitions en regardant le résultat en direct.
3. Mise en ligne sur GitHub Pages.
4. Questions ouvertes : garder le Soleil ? formulation « a soul that found its way home » ? licence de la police Glimmer of Light.

## Mise en ligne : numéro de version
Les imports JS portent `?v=AAAA-MM-JJ` (index.html : dc-lite.js et app.js ; js/app.js : dc-lite.js et legends.js, même valeur partout). À chaque commit qui change un .js, changer ce numéro partout, sinon le cache de GitHub Pages (10 min) mélange ancien JS et nouveau .md (ex. « bookmark: on » affiché dans la légende).

## Tester
Ouvrir avec Live Server (les modules JS ne marchent pas en `file://`). Pas de build, pas de npm.
