# Coup de Bac

Salut les relous. Oui, vous. Ceux qui ont dit « une appli pour sortir les poubelles ? Sérieux ? » à la machine à café.

Eh bien sérieux. La voici, et elle marche mieux que vos excuses du lundi matin.

## C'est quoi, au juste ?

Une appli d'entraide entre voisins. Un voisin sort et rentre les poubelles des personnes âgées ou à mobilité réduite. Simple, utile, gratuit. Rien à voir avec votre dernier projet « disruptif » que personne n'a compris.

## Ce qu'il y a dans le dépôt

- `index.html` : la landing page et tout le parcours cliquable, dans un seul fichier. Pas de framework, pas de build, pas de `npm install` de 40 minutes. Je sais, ça vous change.
- `wireframe/` : le wireframe d'origine. Pour ceux qui aiment savoir d'où viennent les choses (donc personne, mais bon).

## Comment l'ouvrir

Double-cliquez sur `index.html`. Voilà. C'est tout. Même vous, vous y arriverez.

## Ce que vous pouvez tester

- **L'inscription en 3 étapes.** Elle est pré-remplie, parce que je vous connais : vous n'auriez pas rempli le formulaire. Deux clics sur « Continuer » et c'est fait.
- **« J'ai besoin d'aide »** : on choisit un créneau avec le slider, on envoie, et un voisin accepte tout seul au bout de quelques secondes. Oui, c'est simulé. Non, ce n'est pas vous le voisin, vous seriez encore en retard.
- **« Je veux aider »** : la liste des demandes près de chez soi, on accepte, on passe sur place, on valide. Une expérience que certains d'entre vous découvriront avec émotion : rendre service.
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
