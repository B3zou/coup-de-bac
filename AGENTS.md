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

## TDD obligatoire pour toute évolution du code

Pour chaque fonctionnalité ou correction, suivre le cycle suivant, un comportement à la fois.

1. **Rouge.** Avant de modifier le code de production, écrire ou adapter un test automatisé qui décrit le résultat attendu. Pour un parcours utilisateur, écrire un scénario Playwright dans `tests/` intitulé « Étant donné …, quand …, alors … ». Exécuter le test sur le code actuel et constater que l’assertion échoue pour la raison attendue. Si le test passe déjà, vérifier si le comportement existe ou si l’assertion doit être précisée. Si l’environnement empêche le test de démarrer, le remettre en état et relancer ce premier contrôle.
2. **Vert.** Une fois l’échec observé, écrire le minimum de code pour satisfaire le test. Relancer le même test et constater sa réussite.
3. **Refactorisation.** Avec le test au vert, simplifier le code si nécessaire et relancer les tests concernés. Pour une refactorisation à comportement constant, commencer par vérifier que le comportement existant est couvert et que ses tests passent. Ajouter un test de caractérisation si cette couverture manque.
4. Recommencer au rouge pour le comportement suivant. Dans la PR, indiquer le test exécuté, l’échec observé avant le correctif et le résultat obtenu après. Réserver la mention « TDD » aux cycles effectivement exécutés dans cet ordre.

Installer Chromium au premier lancement avec `bunx playwright install chromium`. Avant de proposer les changements de code, exécuter `bun run test`, qui recompile la démo et vérifie les formats ordinateur et mobile. Pour une modification tactile ou visuelle, contrôler aussi le geste ou le rendu concerné. Signaler les vérifications encore ouvertes.
