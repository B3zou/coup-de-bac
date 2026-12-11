# Coup de Bac

## C'est quoi, au juste ?

Une appli d'entraide entre voisins. Un voisin sort et rentre les poubelles des personnes âgées ou à mobilité réduite. Simple, utile, gratuit. Rien à voir avec votre dernier projet « disruptif » que personne n'a compris.

## Ce qu'il y a dans le dépôt

| Dossier | Ce que c'est | Quoi ouvrir |
| --- | --- | --- |
| `/` | La landing page et tout le parcours cliquable, dans un seul fichier. Pas de framework, pas de build, pas de `npm install` de 40 minutes. Je sais, ça vous change. | `index.html` |
| `design-system/` | Le design system : couleurs, typo, composants `cdb-` en HTML/CSS pur, logos et illustrations. La base pour toutes les prochaines features, donc pas touche sans lire le guide. | `index.html` pour la galerie, `README.md` pour les règles |
| `slider/` | Le slider de choix du créneau dans sa version d'origine, avec son switch jour/nuit et son lutin. | `index.html` |
| `fiche/` | Une vraie fiche d'inscription papier remplie et prise en photo au téléphone (Jacques Roberto, fiche CDB-4821), pour tester la lecture. | `exemple-fiche.jpg` |
| `vendor/` | Tesseract.js (lecture de l'écriture) et jsQR (lecture du QR code), embarqués pour marcher sans serveur. On n'y touche pas, c'est pas à nous. Licences à côté. | rien |
| `wireframe/` | Le wireframe d'origine. Pour ceux qui aiment savoir d'où viennent les choses (donc personne, mais bon). | le fichier `.html` |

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
- **Inscrire un voisin sans téléphone** (côté « Je veux aider », bouton sous la liste des demandes). La personne remplit sa fiche papier à la mairie, l'employé la prend en photo, l'appli lit le QR code puis l'écriture en se repérant sur les libellés imprimés, coche les cases (ascenseur, jours des poubelles, accord), et le formulaire arrive déjà rempli. On vérifie, on valide, son compte est créé et le voisin devient son référent. Le bouton « Scanner la fiche » ouvre la caméra en direct (webcam sur ordi, caméra arrière sur téléphone) et la photo se prend toute seule dès que le QR code est lu. Il faut une page servie en https ou en local (`localhost`, ou le fichier ouvert dans Chrome) : là où le navigateur bloque la caméra en direct, comme dans l'aperçu claude.ai, le téléphone ouvre son appareil photo et l'ordi propose de choisir une image. Pas de photo sous la main ? « Essayer avec une fiche d'exemple ». Tout se passe dans le navigateur, aucune photo ne part nulle part. Écrire en majuscules aide beaucoup : la lecture d'écriture manuscrite, c'est comme vous le lundi, ça fait ce que ça peut.
- **Le switch jour/nuit** en haut à droite. Pour ceux qui codent la nuit et prétendent ensuite que c'était « une journée chargée ».
- **Le bac dans le slider.** Tapez trois fois dessus, vite. Je ne dis rien de plus. Ne venez pas me demander.

## Accessibilité

Tout marche au clavier et aux lecteurs d'écran, la police est faite pour les gens qui voient mal, et les boutons sont assez gros pour être visés sans lunettes. Pensé pour des personnes de 80 ans. Donc normalement, pour vous aussi, ça devrait aller.

## Pour les curieux (il y en a peut-être un)

Les écrans de l'appli sont des ancres : `#inscription`, `#infos`, `#compte`, `#accueil`, `#creneau`, `#envoi`, `#attente`, `#confirmee`, `#demandes`.

Pour récupérer les événements (visites, clics, inscriptions, demandes), mettez une URL dans la constante `ENDPOINT` en haut du script. Ils partent en POST JSON. Le mot de passe n'est jamais envoyé, contrairement à vos mots de passe collés sur des post-it.

## Les retours

Bienvenus. Constructifs, de préférence. « C'est moche » n'est pas un retour, c'est un état d'âme.

Bisous quand même.
