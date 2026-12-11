# ChoiceCard

Carte d'entrée qui oriente vers un des deux parcours : personne aidée ou voisin aidant.

## Règles

- Toujours par deux, empilées. La carte côté personne aidée passe en premier, en `cdb-choice--main` (bordure `primary`) avec un bouton `primary` ; la carte aidant a un bouton `accent`.
- Le titre décrit la situation de la personne, pas le service.
- Une phrase de contexte maximum, puis un seul bouton.
- Dans un test fake door, chaque bouton est suivi séparément pour mesurer la demande de chaque côté.
