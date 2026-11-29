# soulsyncro.ci

Page de présentation de SoulSyncro, servie par GitHub Pages sur le domaine soulsyncro.ci,
en français (`/`) et en anglais (`/en/`). Les textes légaux vivent dans le dépôt soulsyncro-legal.

## Modifier la page

`index.html` et `en/index.html` sont **engendrés** : on ne les modifie jamais à la main.

1. On change `source/page.html` (la mise en page, et le français à sa place :
   `{{cle|texte français}}`) et `source/anglais.mjs` (la même clé, en anglais).
   Les profils fictifs de la découverte sont dans `source/profils.mjs`.
2. `node source/construire.mjs` refait les deux pages. Il refuse d'écrire si une clé
   manque d'un côté.
3. On regarde le résultat, puis on publie (commit et push).

Le français est la langue de référence. L'anglais est britannique, comme l'application.

## Les visuels du diaporama

- En français : `images/*.webp`, tirés des posts des lots 2 à 4
  (`soulsyncro/facebook/sources/posts-lot-*.html`).
- En anglais : `images/en/*.webp`, dessinés par `source/visuels/visuels-en.html` et
  photographiés par `node source/visuels/rendre.mjs` (puppeteer-core, installé dans
  `E:\APP DE REMCONTRE\outils\puppeteer`).

## Les autres fichiers à la racine

- `404.html` : la page « introuvable », servie par GitHub Pages pour toute adresse qui n'existe
  pas. Écrite à la main, dans les deux langues à la fois, avec des chemins qui partent de la
  racine (`/polices/…`) puisqu'elle peut s'afficher à n'importe quelle profondeur.
- `sitemap.xml` et `robots.txt` : le plan du site pour les moteurs de recherche (les deux pages
  et leurs traductions). Cloudflare ajoute ses propres commentaires en tête du `robots.txt`.

## L'aperçu de partage et les icônes

- L'image qui s'affiche quand on partage le lien (WhatsApp, Facebook) : `images/apercu-fr.jpg`
  et `images/apercu-en.jpg`, dessinées par `source/visuels/apercu.html` et photographiées par
  le même `rendre.mjs`. Ni date ni « Bientôt » : elles restent justes après le lancement.
- Les icônes (`favicon.ico`, `apple-touch-icon.png`, `images/icone-192.png`) sont tirées de
  l'icône de l'application, `soulsyncro/assets/icon.png`.

⚠️ Le visuel « gratuit » porte « Bientôt sur Google Play » (`images/gratuit.webp`) et
« Coming soon to Google Play » (`images/en/gratuit.webp`) dans l'image : à refaire le
jour du lancement, sur le signal de l'exploitant.

## Le commutateur de langue

FR / EN dans l'en-tête. Le choix est gardé dans le navigateur (`localStorage`,
`soulsyncro.langue`) : la page s'ouvre ensuite dans cette langue. Sans choix, la page
s'ouvre en français : aucune redirection d'après la langue du navigateur, pour que les
moteurs de recherche voient bien les deux pages.
