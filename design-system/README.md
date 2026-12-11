# Coup de Bac

Coup de Bac met en relation des personnes âgées ou à mobilité réduite avec des voisins qui sortent et rentrent leurs poubelles. Ce système vient de la landing page de test (fake door) et sert de base à toutes les autres features : app, back-office, e-mails, supports de présentation.

Le principe qui guide tout : **une personne de 80 ans qui voit mal doit pouvoir tout lire et tout faire, sans aide.** Quand un choix de design hésite entre joli et lisible, lisible gagne.

## Public

- **Les personnes aidées** : seniors, personnes en fauteuil ou en convalescence. Vue et motricité fine parfois réduites, peu à l'aise avec le numérique.
- **Les proches** qui font la demande pour un parent.
- **Les voisins aidants** : tous âges, souvent pressés, sur mobile.

## Ton et rédaction

- Phrases courtes. Une idée par phrase. Si une phrase dépasse une ligne sur mobile, on la coupe.
- On vouvoie toujours.
- Mots du quotidien : « bac », « poubelle », « voisin », « collecte ». Jamais « utilisateur », « matching », « onboarding ».
- Le texte rassure avant de vendre : gratuit, vérifié, prévenu.
- Titres qui disent le bénéfice, pas la fonction : « Vos poubelles sorties par un voisin. » plutôt que « Plateforme d'entraide ».
- Les boutons commencent par ce que la personne veut ou fait : « J'ai besoin d'aide », « Je veux aider un voisin », « Me prévenir ».
- Pas d'emoji, pas de points d'exclamation à répétition (un seul toléré dans une confirmation : « Merci, c'est noté ! »).
- Pas de tiret cadratin dans les textes.
- On ne promet jamais ce qui n'existe pas encore : un test fake door dit clairement « Bientôt disponible ».

Exemples tirés de la landing :

| Faire | Éviter |
| --- | --- |
| Un voisin de confiance sort votre bac et le rentre après la collecte. | Notre solution innovante connecte les seniors à une communauté d'aidants. |
| Vous êtes prévenu par message. | Notifications push en temps réel. |
| Gratuit | 100 % gratuit sans engagement !!! |

## Couleurs

Trois couleurs portent la marque, le reste est neutre.

- `navy` (#14213d) : le bleu nuit, couleur de confiance. Texte (`ink` en thème clair), logo, traits des illustrations, bloc d'appel final.
- `yellow` (#f7c948) : le jaune du bac de tri. C'est l'accent : bouton jaune, tuiles d'icône, soulignement du titre, bac dans les illustrations. **Jamais de texte jaune sur fond clair** : sur jaune, on écrit en `on-yellow`.
- `sky` (#e8effb) : bleu ciel très doux, réservé à la scène derrière les illustrations et aux pastilles.

Neutres : `bg` pour la page, `card` pour les cartes et bandes alternées, `line` pour les bordures fines. États : `success` (pastille de validation verte, toujours avec une coche blanche), `danger` (erreurs), `focus` (anneau clavier).

Le bouton principal utilise `primary` / `on-primary` : bleu nuit sur blanc en thème clair, jaune sur bleu nuit en thème sombre. Ne codez pas la couleur en dur.

Contraste : tout texte respecte 4,5:1 sur son fond dans les deux thèmes. `ink-soft` est le gris le plus clair autorisé pour du texte.

## Typographie

Deux familles Google Fonts, chargées en ligne (pas de fichier à embarquer) :

- **Plus Jakarta Sans** 700 / 800 pour les titres (`display`, `title`, `subtitle`), interlettrage resserré à -0,02em.
- **Atkinson Hyperlegible** 400 / 700 pour tout le reste. Elle a été dessinée pour les personnes malvoyantes : lettres faciles à distinguer (I, l, 1 ; O, 0). C'est un choix d'accessibilité, ne la remplacez pas.

```html
<link href="https://fonts.googleapis.com/css2?family=Atkinson+Hyperlegible:wght@400;700&family=Plus+Jakarta+Sans:wght@700;800&display=swap" rel="stylesheet">
```

Règles :

- Texte courant à 18px (`body`), jamais moins de 16px pour un paragraphe ; 14px (`caption`) uniquement pour des métadonnées.
- Lignes de 70 caractères maximum, `text-wrap: balance` sur les titres.
- Pour mettre un mot en avant dans un titre : un **soulignement jaune fin** sous les lettres (`text-decoration-color: var(--yellow)`, épaisseur 0.09em, décalage 0.16em, `text-decoration-skip-ink: auto`). Jamais un surlignage qui passe sur les lettres : il gêne la lecture des seniors.

## Mise en page

- Contenu centré, `content-max` (1180px) maximum.
- Bandes pleine largeur, padding vertical de `space-7` (mobile) à `space-9` (desktop), padding latéral `max(5vw, 16px)`.
- Une colonne sous 820px : texte d'abord, illustration ensuite, boutons pleine largeur.
- Sections dans cet ordre type : promesse, comment ça marche, pour qui (avec les deux portes d'entrée), questions, appel final.
- Coins arrondis généreux : cartes `radius-lg`, scènes et blocs `radius-xl`, boutons `radius-pill`. Pas d'angles vifs.
- Ombres rares : boutons, notification flottante, fenêtre. Les cartes sont à plat sur `card`.

## Illustrations

Personnages **Open Peeps** (Pablo Stanley, licence CC0, libres pour tout usage), tracés au trait `navy` avec un remplissage blanc. On les pose sur une scène `sky` arrondie (`radius-xl`), avec :

- un disque `yellow` à 50 % d'opacité derrière les personnages ;
- une ombre portée en ellipse `navy` à 12 % sous chaque personnage ;
- le **bac jaune** (asset `bac-jaune.svg`) comme objet récurrent de la marque.

On montre toujours une relation entre une personne aidée et un voisin (regard, échange), avec des personnes variées en âge et en apparence. Pas de photos de banque d'images, pas de 3D, pas de dégradés. Aucun texte important ne se superpose à une illustration ; une notification flottante est décorative et doublée dans la description de l'image.

Pour composer une nouvelle scène, les personnages viennent du paquet npm `react-peeps` (rendu en SVG statique) : poses `WheelChair`, `RestingBW`, `WalkingWB`, `PointingFingerWB`, visages `Calm` ou `Smile`, coiffures grises (`GrayBun`, `GrayShort`) pour les seniors.

## Icônes

Icônes au trait, 24px de grille, trait de 2px, extrémités arrondies, couleur `on-yellow` posées dans une tuile `yellow` de 56px (`radius-tile`). Style Lucide / Feather : vous pouvez reprendre la bibliothèque Lucide pour toute nouvelle icône. La pastille de validation est un disque `success` avec une coche blanche.

## Accessibilité (obligatoire)

- Zones cliquables d'au moins `touch-target` (44px) ; boutons et champs à `control-height` (56px).
- Focus clavier toujours visible : `outline: 3px solid var(--focus); outline-offset: 3px`.
- Un lien « Aller au contenu » en tête de page, des zones nommées (`header`, `nav` avec `aria-label`, `main`, `footer`), chaque section liée à son titre par `aria-labelledby`.
- Les illustrations ont une description complète ; les icônes décoratives sont `aria-hidden="true"`.
- Fenêtres modales en `<dialog>` natif ouvert avec `showModal()` : le focus y reste, Échap ferme, le focus revient sur le bouton d'origine. Les boutons qui l'ouvrent portent `aria-haspopup="dialog"`.
- Formulaires : label visible au-dessus de chaque champ (le placeholder n'est qu'un exemple), champ obligatoire signalé, erreur en `role="alert"` liée au champ par `aria-describedby`, `aria-invalid="true"` sur le champ fautif.
- Une seule animation discrète (apparition de 10px vers le haut), coupée sous `prefers-reduced-motion`.
- Tester avec VoiceOver (iPhone) et TalkBack (Android) avant chaque mise en ligne.

## Composants

Les composants sont en HTML et CSS purs, préfixés `cdb-`, dans `components/bundle.css` (aucune dépendance JavaScript). Chaque composant a sa fiche et son aperçu :

- Structure de page : SiteHeader (avec le lien « Aller au contenu »), Scene, CtaBanner, SiteFooter.
- Actions : Button, ChoiceCard.
- Contenu : CheckItem, Badge, Notification, StepCard, Accordion.
- Formulaires : Field, Dialog.

Pour s'en servir dans une nouvelle page : charger les deux polices, les variables de `tokens.css`, puis `components/bundle.css`.
