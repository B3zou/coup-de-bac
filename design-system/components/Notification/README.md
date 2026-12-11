# Notification

Carte flottante qui montre le produit en action : le bac a été sorti ou rentré, par qui, à quelle heure.

## Règles

- Titre au participe passé (« Bac sorti », « Bac rentré »), puis le prénom du voisin et l'heure.
- Sur une illustration, elle est décorative : `aria-hidden="true"` et son contenu repris dans la description de l'image.
- Sur mobile, elle se place au-dessus des personnages, jamais sur leur visage.
- Dans l'app, le même composant sert de vraie notification ; il devient alors une zone `role="status"`.
