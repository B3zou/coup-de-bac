# Scene

Cadre d'illustration : fond `sky` arrondi `radius-xl` qui accueille une scène Open Peeps, avec en option une Notification flottante.

## Règles

- Utiliser `<figure class="cdb-scene">` avec une illustration de l'asset group Illustrations.
- La description (`alt`) raconte la scène et reprend le texte de la notification, qui est elle-même `aria-hidden="true"`.
- Une seule notification par scène, en haut à droite ; sous 600px elle passe au-dessus des personnages.
- Jamais de texte utile posé sur l'illustration, jamais de bouton dedans.
- Sur mobile, la scène se place sous le texte du hero, pas au-dessus.
- Fourni par le consommateur : l'illustration, sa description, le texte de la notification.
