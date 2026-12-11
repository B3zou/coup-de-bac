# Field

Champ de formulaire : label visible au-dessus, champ de 56px, message d'erreur dessous.

## Règles

- Le label est toujours visible ; le placeholder n'est qu'un exemple.
- Champ obligatoire : astérisque `cdb-req` (masqué aux lecteurs d'écran) + `required` + une phrase « Les champs marqués * sont obligatoires » en tête de formulaire.
- Erreur : `aria-invalid="true"` sur le champ, message en `cdb-error` avec `role="alert"`, relié par `aria-describedby`. Le message dit quoi faire, pas seulement ce qui ne va pas.
- Taille de police 16px minimum dans le champ (évite le zoom automatique sur iPhone).
- Le moins de champs possible : contact, ville, profil.
