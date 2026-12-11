# Travailler sur Coup de Bac

Ces conventions s’appliquent à l’ensemble du dépôt. Coup de Bac est une démo d’entraide entre voisins. Les deux parcours, demander de l’aide et en proposer, doivent rester accessibles en ouvrant directement `index.html`.

## Développer avec Bun

- Utiliser la version de Bun indiquée dans `package.json`. Installer les dépendances avec `bun install --frozen-lockfile` et lancer le serveur avec `bun run dev`.
- Pour ajouter une dépendance, utiliser `bun add` ou `bun add -d` et versionner `bun.lock` avec `package.json`.
- Modifier les sources dans `src/`. Après une modification de ces sources, lancer `bun run build` et inclure les changements générés dans `assets/app.js` et `assets/app.css`.

## Faire évoluer les parcours

- Garder le balisage de la page d’accueil dans `index.html`. Pour ajouter un écran interactif, créer sa vue dans `src/views/` et enregistrer son ancre dans `src/router.js`. Le routeur assure la navigation et le placement du focus. Une vue qui crée des minuteries ou des écouteurs globaux renvoie leur fonction de nettoyage depuis `after`.
- Avant de dupliquer un morceau d’interface, consulter `src/components/`. Pour une évolution visuelle, consulter `design-system/README.md` et la fiche du composant concerné. Les styles de l’application se trouvent dans `src/styles/`.
- Faire évoluer les données de session dans `src/model/session.js` en préservant la lecture des sessions existantes. Garder le mot de passe en mémoire uniquement et l’exclure des événements de suivi.
- Préserver les libellés français, la navigation au clavier, le focus visible et les annonces des erreurs de formulaire. Pour les animations, respecter la préférence de réduction des mouvements.

## Tester un changement de comportement

1. Écrire d’abord un scénario Playwright dans `tests/`. Son nom explicite « Étant donné …, quand …, alors … ». Vérifier un résultat observable, comme le message affiché, le focus après une erreur ou le créneau conservé après rechargement.
2. Exécuter le scénario sur la version initiale et vérifier que l’échec correspond au comportement visé. Appliquer le correctif, relancer le scénario, puis simplifier le code en gardant le test au vert.
3. Installer Chromium au premier lancement avec `bunx playwright install chromium`. Exécuter la suite avec `bun run test`, qui recompile la démo avant de tester les formats ordinateur et mobile. Pour une modification tactile ou visuelle, vérifier aussi le geste ou le rendu concerné.
4. Dans la PR, indiquer les commandes réellement exécutées, leur résultat et les vérifications encore ouvertes.
