# Coup de Bac

Prototype d'une application d'entraide entre voisins : un voisin sort et rentre les poubelles des personnes âgées ou à mobilité réduite.

## Contenu

- `index.html` : la landing page et le parcours cliquable, en un seul fichier sans dépendance (polices Google Fonts).
  - Inscription en 3 étapes (rôle et identifiants, coordonnées, compte créé), pré-remplie pour la démo.
  - Parcours « J'ai besoin d'aide » : accueil, choix du créneau (slider), envoi, attente, demande confirmée.
  - Parcours « Je veux aider » : demandes près de chez moi, acceptation, passage sur place.
  - Thème jour / nuit, accessible au clavier et aux lecteurs d'écran.
- `wireframe/` : le wireframe d'origine de l'inscription et des deux parcours.

## Lancer

Ouvrir `index.html` dans un navigateur. Les écrans de l'app sont des ancres : `#inscription`, `#infos`, `#compte`, `#accueil`, `#creneau`, `#envoi`, `#attente`, `#confirmee`, `#demandes`.

## Suivi des événements

Renseigner la constante `ENDPOINT` en haut du script pour recevoir les événements (visite, clic, inscription, demande…) en POST JSON. Le mot de passe n'est jamais envoyé.
