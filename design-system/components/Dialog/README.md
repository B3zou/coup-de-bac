# Dialog

Fenêtre modale pour une action courte (inscription, confirmation), sur un `<dialog>` natif.

## Règles

- Utiliser `<dialog class="cdb-dialog" aria-labelledby aria-describedby>` ouvert avec `showModal()` : focus piégé, Échap, fond inerte fournis par le navigateur.
- À l'ouverture, le focus va sur le premier champ ; à la fermeture, il revient sur le bouton d'origine.
- Après un envoi réussi, remplacer le contenu par la confirmation et y placer le focus (titre en `tabindex="-1"`).
- Deux boutons en bas : retrait (`ghost`) à gauche, action (`primary`) à droite.
- Clic sur le fond = fermer. Pas de croix seule sans libellé.
- Dans un test fake door, la fenêtre dit clairement que le service n'existe pas encore (badge « Bientôt disponible »).
- L'aperçu montre la fenêtre posée dans la page (`cdb-dialog--inline`) ; en production, n'utilisez pas cette classe.
