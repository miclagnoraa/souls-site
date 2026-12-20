# Souls found Their way Home in DarknesS : mode d'emploi

Ce dossier, c'est ton vrai site. Il ressemble trait pour trait à la maquette « ciel en profondeur ».

## 1. Ouvrir le site (5 minutes, une seule fois)
1. Dézippe le dossier et range-le où tu veux (par exemple dans `Documents/`).
2. Ouvre **VS Code** → *File → Open Folder…* → choisis le dossier `souls-site`.
3. VS Code te propose d'installer l'extension recommandée **Live Server** : clique *Install*.
   (Sinon : icône des extensions à gauche, cherche « Live Server » de Ritwick Dey.)
4. Clic droit sur `index.html` → **Open with Live Server**. Le site s'ouvre dans ton navigateur.
   Dès que tu enregistres un fichier (Cmd + S), la page se recharge toute seule.

Si tu double-cliques sur `index.html` sans Live Server, un message te demande d'utiliser Live Server : c'est normal.

## 2. Écrire une légende
Chaque astre a son fichier dans le dossier `legendes/` :

| fichier | astre |
|---|---|
| `albireo.md` | Albireo (Cygnus) |
| `algol.md` | Algol (Perseus) |
| `mira.md` | Mira (Cetus) |
| `vega.md` | Vega (Lyra) |
| `moon.md` | la Lune |
| `sun.md` | le Soleil |
| `hole.md` | Cygnus X-1 (trou noir) |

Dans un fichier :
- `# Nom` en haut : le nom affiché sur la page.
- `> une phrase` : le sous-titre de l'astre (sinon celui de la maquette reste).
- Une **ligne vide** = un nouveau paragraphe.
- `_entre tirets bas_` = une réplique ou un souvenir (italique, avec la barre dorée).
- `---` seul sur une ligne = forcer une nouvelle page.
- `<!-- ... -->` = une note pour toi, invisible sur le site.

Les pages se coupent toutes seules selon la longueur du texte. La première lettre devient une lettrine.
Enregistre (Cmd + S) et regarde le résultat dans le navigateur.

### Ajouter une illustration (le médaillon)
Tout en haut du fichier, sous `# Nom`, tu peux ajouter deux lignes :

```
image: assets/illustrations/moon.jpg
credit: Illustration by …
```

- `image:` affiche le médaillon doré (le pendentif qui se balance) avec cette illustration, à la place de la relique, qui devient plus petite et passe dessous.
  Range l'image dans le dossier `assets/illustrations/` et écris son nom exact (avec `.jpg` ou `.png`).
  Sans cette ligne, pas de médaillon : la relique reste comme avant.
- `credit:` affiche ce texte tout en bas de la dernière page, à la place de « Here ends the legend… » (même police, même taille).
  Sans cette ligne, c'est « Here ends the legend… » qui reste.

Chaque ligne doit être seule sur sa ligne et commencer par `image:` ou `credit:`. Elles n'apparaissent jamais dans le texte de la légende.
Le portrait est découpé en ovale. Le cadrage est réglé sur le visage de l'illustration de la Lune : si, sur une autre image, le visage est coupé, demande à Claude de régler le cadrage.

Chaque légende peut avoir son propre médaillon (décorations sur les côtés et pendentif en bas) avec une ligne de plus :

```
medal: odile
```

- `odile` : le médaillon validé d'Odile (larmes de cristal, cœur creux d'où coule une larme), avec son illustration `assets/odile.png` déjà dedans. Pas de relique dessous.
- Sans cette ligne (ou avec un nom inconnu), c'est le médaillon de la Lune : feuillages sur les côtés et étoile en bas.
Pour un nouveau médaillon, demande à Claude de le dessiner : il aura son nom à mettre après `medal:`.

### Le marque-page
Toujours en haut du fichier, une troisième ligne possible :

```
bookmark: on
```

- Avec cette ligne, la légende **retient la page** où le visiteur s'est arrêté (c'est son navigateur qui s'en souvient, rien n'est envoyé nulle part).
  Quand il rouvre la légende, une petite carte lui propose *RESUME* (reprendre) ou *FROM THE START* (recommencer).
- Arrivé à la dernière page, ou revenu à la page 1, le marque-page s'efface.
- Sans cette ligne, la légende ne retient rien.
- Pas encore de dessin de marque-page : `on` veut dire « retenir la page, sans dessin ». Quand un dessin sera prêt, il aura son nom (par exemple `bookmark: ruban`).

Pour tester la carte toi-même : lis une légende jusqu'à la page 3, clique *Return to the sky*, puis rouvre-la.

## 3. Sauvegarder sur GitHub (GitHub Desktop)
1. Ouvre **GitHub Desktop** → *File → Add Local Repository…* → choisis le dossier `souls-site`.
   Il dit que ce n'est pas encore un dépôt : clique **create a repository**, puis *Create Repository*.
2. Clique **Publish repository** (en haut). Laisse *Keep this code private* coché si tu veux qu'il reste privé.
3. Ensuite, à chaque séance d'écriture :
   - en bas à gauche, écris un petit résumé (ex. « légende de Vega, pages 1 à 3 »),
   - clique **Commit to main**,
   - puis **Push origin** en haut.
   Chaque commit est une sauvegarde : tu peux toujours revenir en arrière.

## 4. Quand passer à Claude Code
Le dossier contient un fichier `CLAUDE.md` : Claude Code le lit tout seul et connaît le projet (tes choix, ce que tu as refusé, la règle « ne jamais écrire tes histoires »).

Passe à Claude Code (dans VS Code, panneau Claude Code, dossier `souls-site` ouvert) dès que le site s'affiche bien avec Live Server. C'est là qu'il est le plus utile pour :
- **la version mobile** (prochaine grande étape),
- **les réglages fins** : « la transition vers Vega est un peu trop rapide », « la Lune un peu plus à gauche ». Il modifie, tu regardes en direct dans le navigateur,
- **la mise en ligne** sur GitHub Pages,
- **les erreurs** : copie-lui le message, il corrige.

Pour écrire tes légendes, tu n'as besoin de personne : juste les fichiers `.md`.

## 5. Mettre en ligne (plus tard)
Sur github.com, dans ton dépôt : *Settings → Pages → Branch : main → Save*. Ton site sera à l'adresse `https://<ton-pseudo>.github.io/souls-site/`.
Attention : avec un compte gratuit, GitHub Pages rend le site public. Vérifie avant la licence de la police Glimmer of Light.

## Ce qu'il y a dans le dossier
- `index.html` : la page (le décor et les styles).
- `js/app.js` : les mouvements, la caméra, les transitions.
- `js/legends.js` : lit tes légendes et fait les pages (`FIRST_PAGE` / `OTHER_PAGES` = combien de texte par page).
- `js/dc-lite.js` : le petit moteur qui fait tourner tout ça (pas besoin d'y toucher).
- `assets/` : les musiques et la police du titre.
