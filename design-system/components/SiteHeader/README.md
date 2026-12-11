# SiteHeader

En-tête collant : logo à gauche, trois liens d'ancre et un bouton compact à droite, précédé du lien d'évitement « Aller au contenu ».

## Règles

- Toujours précédé de `<a class="cdb-skip" href="#contenu">Aller au contenu</a>`, premier élément du `<body>`, qui pointe vers `<main id="contenu" tabindex="-1">`.
- Le logo est un lien vers l'accueil avec `aria-label="Coup de Bac, accueil"` ; l'image du symbole a un `alt` vide.
- `<nav aria-label="Navigation principale">`, trois liens maximum, libellés courts.
- Un seul bouton, compact (`cdb-btn--sm`), pour l'action principale de la page.
- Sous 820px, les liens disparaissent : seul le bouton reste. Les sections doivent donc rester accessibles en faisant défiler.
- Fond translucide flouté au défilement ; prévoir `scroll-padding-top: 72px` sur `html` pour que les ancres ne passent pas sous l'en-tête.
