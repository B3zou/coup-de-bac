# Coup de Bac

## C'est quoi, au juste ?

Une appli d'entraide entre voisins. Un voisin sort et rentre les poubelles des personnes âgées ou à mobilité réduite. Simple, utile, gratuit. Rien à voir avec votre dernier projet « disruptif » que personne n'a compris.

## Ce qu'il y a dans le dépôt

| Dossier | Ce que c'est | Quoi ouvrir |
| --- | --- | --- |
| `/` | Page d’accueil et point d’entrée de la démo. | `index.html` |
| `src/` | Sources de l’application et composants. | `main.js` |
| `design-system/` | Le design system : couleurs, typo, composants `cdb-` en HTML/CSS pur, logos et illustrations. La base pour toutes les prochaines features, donc pas touche sans lire le guide. | `index.html` pour la galerie, `README.md` pour les règles |
| `slider/` | Le slider de choix du créneau dans sa version d'origine, avec son switch jour/nuit et son lutin. | `index.html` |
| `fiche/` | La fiche d'inscription papier pour les personnes sans téléphone (à imprimer, avec son QR code), et une fiche d'exemple remplie par Jacqueline. | `fiche-vierge.pdf` |
| `vendor/` | Tesseract.js (lecture de l'écriture) et jsQR (lecture du QR code), embarqués pour marcher sans serveur. On n'y touche pas, c'est pas à nous. Licences à côté. | rien |
| `wireframe/` | Le wireframe d'origine. Pour ceux qui aiment savoir d'où viennent les choses (donc personne, mais bon). | le fichier `.html` |

### Lancer et modifier la démo

Ouvrez `index.html` directement pour tester la version du dépôt. Pour développer, lancez `bun install --frozen-lockfile` puis `bun run dev` et ouvrez http://127.0.0.1:8000. Après une modification des sources, `bun run build` régénère les fichiers à versionner dans `assets/`.

### Lancer les tests

Après `bun install --frozen-lockfile`, installez Chromium avec `bunx playwright install chromium`, puis lancez `bun run test`. La commande recompile le site et ouvre son véritable point d’entrée dans Chromium, en format ordinateur et en émulation tactile Pixel 7. Sous Linux, `bunx playwright install --with-deps chromium` installe aussi les bibliothèques système requises.

Les scénarios dans `tests/` explicitent la situation initiale, l’action et le résultat attendu (« Étant donné / Quand / Alors »). Le test tactile enregistre une capture du sélecteur dans `test-results/`.

### Architecture

Le parcours suit le patron **contrôleur frontal**. À chaque changement d’ancre, `src/router.js` choisit la vue, applique sa redirection éventuelle, affiche son contenu et place le focus. Une vue peut renvoyer une fonction de nettoyage pour arrêter ses minuteries et ses écouteurs à la sortie de l’écran.

- `src/views/` regroupe les écrans par parcours (inscription, créneau, demande d’aide, voisin, inscription par fiche papier).
- `src/components/` contient notamment les champs avec leurs erreurs accessibles, l’indicateur d’étape et la confirmation d’annulation partagée entre les demandes en attente et confirmées.
- `src/model/session.js` conserve le profil et les demandes pendant la session. `src/services/evenements.js` gère les événements de la démo.
- `src/styles/` regroupe les feuilles de style par usage. Le balisage de la page d’accueil reste dans `index.html`.

### Pour réutiliser le design system

Dans une nouvelle page, chargez les polices, puis `design-system/tokens.css`, puis `design-system/components/bundle.css` :

```html
<link href="https://fonts.googleapis.com/css2?family=Atkinson+Hyperlegible:wght@400;700&family=Plus+Jakarta+Sans:wght@700;800&display=swap" rel="stylesheet">
<link rel="stylesheet" href="design-system/tokens.css">
<link rel="stylesheet" href="design-system/components/bundle.css">
<button class="cdb-btn cdb-btn--primary">J'ai besoin d'aide</button>
```

Chaque composant a sa fiche dans `design-system/components/<Nom>/README.md`. Les valeurs de référence sont dans `tokens.json` ; `tokens.css` en est la version CSS.

## Ce que vous pouvez tester

- **L'inscription en 3 étapes.** Elle est pré-remplie, parce que je vous connais : vous n'auriez pas rempli le formulaire. Deux clics sur « Continuer » et c'est fait.
- **« J'ai besoin d'aide »** : on choisit un créneau avec le slider, on envoie, et un voisin accepte tout seul au bout de quelques secondes. Oui, c'est simulé. Non, ce n'est pas vous le voisin, vous seriez encore en retard.
- **« Je veux aider »** : la liste des demandes près de chez soi, on accepte, on passe sur place, on valide. Une expérience que certains d'entre vous découvriront avec émotion : rendre service.
- **Inscrire un voisin sans téléphone** (côté « Je veux aider », bouton sous la liste des demandes). Jacqueline remplit sa fiche papier à la mairie, l'employé la prend en photo, l'appli lit le QR code puis l'écriture, et le formulaire arrive déjà rempli. On vérifie, on valide, son compte est créé et le voisin devient son référent. Pas de photo sous la main ? « Essayer avec une fiche d'exemple ». Tout se passe dans le navigateur, aucune photo ne part nulle part. Écrire en majuscules aide beaucoup : la lecture d'écriture manuscrite, c'est comme vous le lundi, ça fait ce que ça peut.
- **Le switch jour/nuit** en haut à droite. Pour ceux qui codent la nuit et prétendent ensuite que c'était « une journée chargée ».
- **Le bac dans le slider.** Tapez trois fois dessus, vite. Je ne dis rien de plus. Ne venez pas me demander.

Avec `bun run dev`, la lecture utilise le moteur et le modèle français de `vendor/`. En ouvrant directement `index.html`, le navigateur récupère les ressources OCR depuis le CDN. Le QR code est lu localement et le formulaire permet aussi la saisie manuelle.

## Accessibilité

Tout marche au clavier et aux lecteurs d'écran, la police est faite pour les gens qui voient mal, et les boutons sont assez gros pour être visés sans lunettes. Pensé pour des personnes de 80 ans. Donc normalement, pour vous aussi, ça devrait aller.

## Pour les curieux (il y en a peut-être un)

Les écrans de l'appli sont des ancres : `#inscription`, `#infos`, `#compte`, `#accueil`, `#creneau`, `#envoi`, `#attente`, `#confirmee`, `#demandes`, `#sans-tel`, `#lecture`, `#fiche`, `#inscrit`.

Pour récupérer les événements (visites, clics, inscriptions, demandes), mettez une URL dans la constante `ENDPOINT` dans `src/services/evenements.js`, puis lancez `bun run build`. Ils partent en POST JSON. Le mot de passe n'est jamais envoyé, contrairement à vos mots de passe collés sur des post-it.

## Les retours

Bienvenus. Constructifs, de préférence. « C'est moche » n'est pas un retour, c'est un état d'âme.

Bisous quand même.
